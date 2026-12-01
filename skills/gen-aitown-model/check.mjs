// node check.mjs <model.js> [--use use.json] [--required routes.json] [--browser]
import { createServer } from 'node:http';
import { createHash } from 'node:crypto';
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { dirname, extname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';
import { checkModel } from './checks.js';

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: { probes: { type: 'string' }, use: { type: 'string' }, required: { type: 'string' },
    before: { type: 'string' }, 'expect-motion': { type: 'boolean' },
    camera: { type: 'string' }, browser: { type: 'boolean' }, output: { type: 'string' } },
});
if (positionals.length !== 1) throw Error('Usage: node check.mjs <model.js> [--use use.json] [--required routes.json] [--before first.json] [--probes probes.json] [--expect-motion] [--browser] [--camera camera.json] [--output dir]');
const here = fileURLToPath(new URL('./', import.meta.url));
const source = resolve(positionals[0]);
const probes = values.probes ? JSON.parse(await readFile(values.probes, 'utf8')) : [];
if (!Array.isArray(probes)) throw Error('Probe file must contain an array');
const camera = values.camera ? JSON.parse(await readFile(values.camera, 'utf8')) : undefined;
const use = values.use ? JSON.parse(await readFile(values.use, 'utf8')) : undefined;
const requiredSource = values.required ? await readFile(values.required, 'utf8') : undefined;
const required = requiredSource === undefined ? undefined : JSON.parse(requiredSource);
const options = { probes, use, required, camera, expect: values['expect-motion'] ? 'animated' : undefined };
const hash = data => createHash('sha256').update(data).digest('hex');
const result = { model: positionals[0], modelSha256: hash(await readFile(source)), nodeVersion: process.version,
  requiredSha256: requiredSource === undefined ? undefined : hash(requiredSource),
  evidenceScope: hash(JSON.stringify({ ...options, browser: !!values.browser })), next: [], recheck: undefined };
try {
  result.node = checkModel(await import(pathToFileURL(source)), options);
} catch (error) {
  result.node = { hard: ['ESM import/check entry: ' + error] };
}

async function checkBrowser() {
  const playwright = process.env.PLAYWRIGHT_MODULE
    ? await import(pathToFileURL(resolve(process.env.PLAYWRIGHT_MODULE))) : await import('playwright');
  const threePackage = fileURLToPath(import.meta.resolve('three'));
  // Locate the same Three package used by the checker in repository and frozen kit.
  let threeRoot = dirname(threePackage);
  while (!existsSync(join(threeRoot, 'build', 'three.module.js'))) {
    const parent = dirname(threeRoot);
    if (parent === threeRoot) throw Error('Could not locate Three.js browser build');
    threeRoot = parent;
  }
  const local = new Set(['preview.html', 'checks.js', 'use-evidence.js']);
  const server = createServer(async (request, response) => {
    const path = new URL(request.url, 'http://127.0.0.1').pathname.slice(1);
    let file = path === 'submission.js' ? source : local.has(path) ? join(here, path) : null;
    if (/^node_modules\/three\/(?:build|examples\/jsm)\/(?:[\w.-]+\/)*[\w.-]+\.js$/.test(path)
        && !path.split('/').includes('..')) file = join(threeRoot, path.slice('node_modules/three/'.length));
    try {
      if (!file) throw Error('Unknown path');
      const body = await readFile(file);
      response.writeHead(200, { 'Content-Type': extname(file) === '.html' ? 'text/html' : 'text/javascript' });
      response.end(body);
    } catch {
      response.writeHead(404).end();
    }
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  let browser;
  try {
    browser = await playwright.chromium.launch({ executablePath: process.env.CHROME_PATH || undefined });
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1, serviceWorkers: 'block' });
    const origin = 'http://127.0.0.1:' + server.address().port;
    const blocked = [];
    const errors = [];
    await page.route('**/*', route => {
      if (route.request().url().startsWith(origin + '/')) return route.continue();
      blocked.push(route.request().url());
      return route.abort();
    });
    page.on('pageerror', error => errors.push(String(error)));
    await page.goto(origin + '/preview.html?model=./submission.js');
    await page.waitForFunction(() => window.modelPreview || window.previewError, null, { timeout: 15000 });
    const browserResult = await page.evaluate(opts => {
      if (window.previewError) return { hard: [window.previewError] };
      const report = window.modelPreview.check(opts);
      report.preview = window.modelPreview.draw();
      return report;
    }, options);
    browserResult.browserVersion = browser.version();
    browserResult.hard.push(...errors, ...blocked.map(url => 'Non-loopback request: ' + url));

    if (values.output) {
      try {
        const shots = await page.evaluate(settings => window.modelPreview?.capture(settings), camera);
        if (!shots) throw Error('Preview was not available');
        await mkdir(values.output, { recursive: true });
        await writeFile(join(values.output, 'views.json'), JSON.stringify(shots.settings, null, 2) + '\n');
        for (const [name, url] of Object.entries(shots.images))
          await writeFile(join(values.output, name + '.webp'), Buffer.from(url.split(',')[1], 'base64'));
      } catch (error) {
        browserResult.captureError = String(error);
      }
    }
    return browserResult;
  } finally {
    await browser?.close();
    await new Promise(resolve => server.close(resolve));
  }
}

if (values.browser) {
  try {
    result.browser = await checkBrowser();
  } catch (error) {
    result.browser = { unavailable: String(error) };
  }
} else {
  result.browser = { unavailable: 'Not run. Use --browser or the preview page check button.' };
}

for (const runtime of ['node', 'browser']) {
  const entry = result[runtime];
  for (const detail of entry.hard ?? []) result.next.push({ runtime, status: 'hard', detail });
  for (const { id, status } of entry.work ?? []) result.next.push({ runtime, id, status });
  if (entry.unavailable || entry.captureError)
    result.next.push({ runtime, status: 'unknown', detail: entry.unavailable ?? entry.captureError });
}
const priority = { hard: 0, 'check-model': 1, unknown: 2 };
result.next.sort((a, b) => priority[a.status] - priority[b.status]);

if (values.before) {
  const before = JSON.parse(await readFile(values.before, 'utf8'));
  const cameraOf = report => report.browser?.measurements?.renderedCycle?.camera;
  const frame = camera => camera && [camera.camera, camera.width, camera.height, camera.night];
  result.recheck = { beforeSha256: before.modelSha256,
    sameEvidence: before.evidenceScope === result.evidenceScope &&
      JSON.stringify(frame(cameraOf(before))) === JSON.stringify(frame(cameraOf(result))) };
  for (const runtime of ['node', 'browser']) {
    const summarize = entry => entry?.measurements ? {
      hard: entry.hard,
      fix: (entry.work ?? []).filter(item => item.status === 'check-model').map(item => item.id),
      unknown: (entry.work ?? []).filter(item => item.status === 'unknown').map(item => item.id),
    } : { unavailable: entry?.unavailable || entry?.hard || 'Missing result' };
    result.recheck[runtime] = { first: summarize(before[runtime]), current: summarize(result[runtime]) };
  }
}

console.log(JSON.stringify(result, null, 2));
if (result.node.hard.length || result.browser.hard?.length || values.browser && result.browser.unavailable) process.exitCode = 1;
