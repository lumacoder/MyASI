// Independent observations of a submitted instance, outside its selfCheck.
import * as THREE from 'three';
import { checkRequiredUse, checkUseEvidence } from './use-evidence.js';

function inspect(root, visit) {
  root.traverse(object => {
    const materials = [object.material].flat().filter(Boolean);
    const maps = new Set(materials.flatMap(mat => Object.values(mat).filter(value => value?.isTexture)));
    visit(object, materials, maps);
  });
}

function counts(root) {
  let draws = 0;
  let triangles = 0;
  const contributors = [];
  root.traverseVisible(object => {
    const g = object.geometry;
    const copies = object.isInstancedMesh ? object.count : 1;
    if (!(object.isMesh || object.isLine || object.isPoints) || copies === 0) return;
    const end = g.index?.count ?? g.attributes.position.count;
    const rangeEnd = g.drawRange.start + g.drawRange.count;
    const batches = Array.isArray(object.material)
      ? g.groups.map(group => ({ ...group, material: object.material[group.materialIndex] }))
      : [{ start: 0, count: end, material: object.material }];
    const item = { part: partPath(object), draws: 0, triangles: 0 };
    for (const batch of batches) {
      if (!batch.material?.visible) continue;
      const elements = Math.min(end, rangeEnd, batch.start + batch.count) - Math.max(batch.start, g.drawRange.start);
      if (elements <= 0) continue;
      item.draws++;
      if (object.isMesh) item.triangles += Math.floor(elements / 3) * copies;
    }
    if (item.draws) contributors.push(item);
    draws += item.draws;
    triangles += item.triangles;
  });
  return { draws, triangles, contributors };
}

function partPath(object) {
  const path = [];
  for (let node = object; node?.parent; node = node.parent)
    path.unshift(node.name || node.type + '[' + node.parent.children.indexOf(node) + ']');
  return path.join('/') || object.name || object.type;
}

function mountResources(root) {
  const resources = new Map();
  inspect(root, (object, materials, maps) => {
    for (const resource of [object.isInstancedMesh && object, object.geometry, ...materials, ...maps])
      if (resource && !resources.has(resource)) resources.set(resource, partPath(object));
  });
  return resources;
}

function sampleState(root, pixels) {
  root.updateMatrixWorld(true);
  const values = [];
  const images = new Map();
  inspect(root, (object, materials, maps) => {
    const name = partPath(object);
    const numbers = (key, array, periods = []) => values.push({ key: name + '/' + key, array, periods });
    numbers('matrix', object.matrixWorld.toArray());
    numbers('visible', [Number(object.visible)]);
    if (object.isInstancedMesh) {
      numbers('instances', [object.count]);
      numbers('instanceMatrix', object.instanceMatrix.array.slice(0, object.count * 16));
      if (object.instanceColor) numbers('instanceColor', object.instanceColor.array.slice(0, object.count * 3));
    }
    if (object.isLight) numbers('light', [object.intensity, ...object.color.toArray()]);
    for (const mat of materials) {
      numbers('material', [mat.opacity, mat.emissiveIntensity ?? 0, ...(mat.color?.toArray() ?? []),
        ...(mat.emissive?.toArray() ?? [])]);
    }
    for (const tex of maps) {
      numbers('uv', [tex.offset.x, tex.offset.y, tex.repeat.x, tex.repeat.y, tex.rotation, tex.center.x, tex.center.y], [
        tex.wrapS === THREE.RepeatWrapping ? 1 : 0, tex.wrapT === THREE.RepeatWrapping ? 1 : 0, 0, 0, 2 * Math.PI,
      ]);
      if (!tex.matrixAutoUpdate) numbers('uvMatrix', tex.matrix.toArray());
      if (tex.image && !images.has(tex)) {
        const data = tex.image.data ?? pixels?.(tex.image);
        if (data) images.set(tex, { field: name + '/texture pixels', data: data.slice() });
      }
    }
  });
  return { values, images: [...images.values()] };
}

function difference(a, b) {
  let numeric = { delta: 0, field: null };
  let pixels = 0;
  let textureField = null;
  if (a.values.length !== b.values.length) numeric = { delta: 1e9, field: 'node count' };
  else for (let i = 0; i < a.values.length; i++) {
    const { key, array, periods } = a.values[i];
    const right = b.values[i];
    let delta = key === right.key && array.length === right.array.length ? 0 : 1e9;
    for (let j = 0; j < array.length && delta < 1e9; j++) {
      const raw = array[j] - right.array[j];
      const period = periods[j] === right.periods[j] && periods[j];
      const change = period ? raw - period * Math.round(raw / period) : raw;
      delta = Math.max(delta, Number.isFinite(change) ? Math.abs(change) : 1e9);
    }
    if (delta > numeric.delta) numeric = { delta, field: key };
  }
  if (a.images.length !== b.images.length) pixels = 1;
  else for (let i = 0; i < a.images.length; i++) {
    const { field, data: x } = a.images[i];
    const { data: y } = b.images[i];
    if (x.length !== y.length) { pixels = 1; textureField = field; break; }
    let changed = 0;
    for (let j = 0; j < x.length; j++) if (Math.abs(x[j] - y[j]) > 16) changed++;
    if (changed / x.length > pixels) {
      pixels = changed / x.length;
      textureField = field;
    }
  }
  return { ...numeric, textureChannelFraction: pixels, textureField, sampledTextures: a.images.length };
}

// Both faces count, including see-through doors. This is a thin line probe.
function withMeshRays(root, sample) {
  root.updateMatrixWorld(true);
  const material = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide });
  const meshes = [];
  const sources = new Map();
  const bounds = new Map();
  root.traverseVisible(object => {
    if (!object.isMesh || ![object.material].flat().some(mat => mat?.visible)) return;
    const clone = object.clone(false);
    clone.name = partPath(object);
    clone.material = Array.isArray(object.material)
      ? object.material.map(() => material) : material;
    sources.set(clone, object);
    clone.matrixWorld.copy(object.matrixWorld);
    if (clone.isInstancedMesh) clone.computeBoundingBox();
    else if (!clone.geometry.boundingBox) clone.geometry.computeBoundingBox();
    const box = clone.isInstancedMesh ? clone.boundingBox : clone.geometry.boundingBox;
    bounds.set(clone, box.clone().applyMatrix4(clone.matrixWorld));
    meshes.push(clone);
  });
  const ray = new THREE.Raycaster();
  ray.near = 1e-6;
  function cast(start, end, accepts = () => true) {
    const direction = end.clone().sub(start);
    ray.far = direction.length();
    if (ray.far <= ray.near) return null;
    ray.set(start, direction.normalize());
    const first = ray.intersectObjects(meshes.filter(mesh => accepts(mesh.name) && ray.ray.intersectsBox(bounds.get(mesh))), false).find(hit => {
      const original = sources.get(hit.object).material;
      return !Array.isArray(original) || original[hit.face.materialIndex]?.visible;
    });
    return first ? { at: first.point.toArray(), part: first.object.name } : null;
  }
  try {
    const partBounds = accepts => {
      const combined = new THREE.Box3();
      for (const [mesh, box] of bounds)
        if (accepts(mesh.name)) combined.union(box);
      return combined.isEmpty() ? null : { min: combined.min.toArray(), max: combined.max.toArray() };
    };
    return sample(cast, partBounds);
  } finally {
    for (const mesh of meshes) if (mesh.isInstancedMesh) mesh.dispose();
    material.dispose();
  }
}

function routeProbes(root, probes) {
  return withMeshRays(root, cast => probes.map(({ id, from, to, expect = 'clear' }) => {
    const point = p => Array.isArray(p) && p.length === 3 && p.every(Number.isFinite);
    if (typeof id !== 'string' || !point(from) || !point(to) || !['clear', 'surface'].includes(expect))
      throw Error('Invalid probe. Provide id, from/to XYZ and expect clear or surface.');
    const start = new THREE.Vector3(...from), end = new THREE.Vector3(...to);
    if (start.equals(end)) throw Error('Probe endpoints must be distinct: ' + id);
    const hit = cast(start, end);
    return { id, from, to, expect, hit, matches: expect === 'clear' ? !hit : Boolean(hit) };
  }));
}

export function checkModel(module, { pixels, probes = [], use, required, expect, renderPair } = {}) {
  const { META, AITOWN, createModel, liveModels, selfCheck } = module;
  const report = { hard: [], review: [], work: [], measurements: {} };
  const { hard, review, work, measurements } = report;
  const missing = ['AITOWN', 'META', 'createModel', 'selfCheck', 'liveModels'].filter(key => !(key in module));
  if (missing.length) return { ...report, hard: ['Missing exports: ' + missing.join(', ')] };
  if (AITOWN.spec !== 'aitown-model/1') hard.push('AITOWN.spec must be aitown-model/1');
  const host = new THREE.Group();
  let a, b, reopened;
  let phase = 'factory';
  try {
    const initial = liveModels();
    a = createModel();
    b = createModel();
    if (a === b || a.object === b.object || liveModels() !== initial + 2) hard.push('Factory did not create two independent live roots');
    if (!a.object.isGroup || a.object.name !== META.id) hard.push('Root must be a Group named META.id');
    const T = a.cycleSeconds;
    if (!(Number.isFinite(T) && T > 0)) throw Error('Invalid cycleSeconds');
    if (a.referenceSeconds !== META.referenceSeconds || a.time !== a.referenceSeconds || a.sequence?.duration !== T)
      hard.push('referenceSeconds, initial time or sequence.duration does not match model metadata');
    phase = 'selfCheck';
    const self = selfCheck(a);
    measurements.selfCheck = self;
    if (!self?.ok || self.issues?.length) hard.push('Submitted selfCheck reports failure');
    host.add(a.object, b.object);
    phase = 'budget observation';
    const peak = { draws: 0, triangles: 0 };
    const peakAt = {};
    for (const night of [0, 1]) {
      a.setNight(night);
      for (const t of [a.referenceSeconds, ...Array.from({ length: 33 }, (_, index) => T * index / 32)]) {
        a.seek(t);
        const observed = counts(a.object);
        for (const metric of ['draws', 'triangles']) {
          if (peakAt[metric] && observed[metric] <= peak[metric]) continue;
          peak[metric] = observed[metric];
          const contributors = [...observed.contributors].sort((a, b) => b[metric] - a[metric]).slice(0, 5);
          peakAt[metric] = { t, night, contributors };
        }
      }
    }
    measurements.sampledBudget = { peak, peakAt, declared: META.budgetEstimate, phases: 'reference + 33 phases, day and night' };
    for (const metric of ['draws', 'triangles']) {
      const declared = META.budgetEstimate?.[metric];
      if (!Number.isSafeInteger(declared) || declared <= 0 || declared < peak[metric])
        hard.push('META.budgetEstimate.' + metric + '=' + declared + ' does not cover sampled ' + peak[metric]
          + ' at t=' + peakAt[metric].t + 's, night=' + peakAt[metric].night);
    }

    phase = 'time and isolation';
    a.setNight(0);
    const at = t => { a.seek(t); return sampleState(a.object, pixels); };
    const dt = Math.min(0.001, T / 1000);
    const nearEnd = at(T - dt), zero = at(0), next = at(dt), previous = at(T - 2 * dt);
    const closure = difference(zero, at(T));
    const seam = difference(nearEnd, zero);
    const before = difference(previous, nearEnd), after = difference(zero, next);
    measurements.cycle = { dtSeconds: dt, seamSeconds: [T - dt, 0], closure, seam, before, after };
    if (closure.delta > 1e-3 || closure.textureChannelFraction > 0) {
      review.push('Sampled seek(0) and seek(T) states differ. Inspect whether the rendered loop closes.');
      work.push({ id: 'loop-closure', status: 'check-model',
        detail: '0s versus ' + T + 's: ' + (closure.textureField || closure.field) +
          '. Normalize the phase for every animated layer, redraw, and compare both rendered frames.' });
    }
    if (seam.delta > Math.max(0.01, 8 * before.delta, 8 * after.delta)
      || seam.textureChannelFraction > Math.max(0.01, 8 * before.textureChannelFraction, 8 * after.textureChannelFraction))
      review.push('Possible loop jump at ' + (T - dt) + 's → 0s ('
        + (seam.field || seam.textureField || 'sampled state') + '). Inspect the same camera around the seam.');
    const baseline = at(T * 0.37);
    at(T * 0.91);
    at(T * 0.05);
    const replay = difference(baseline, at(T * 0.37));
    measurements.replay = replay;
    if (replay.delta > 1e-6 || replay.textureChannelFraction > 0) hard.push('Different sampled state after replaying same absolute time');
    measurements.sampledMotion = [0.19, 0.43, 0.71].map(phase => difference(zero, at(T * phase)));
    if (expect === 'animated' && !measurements.sampledMotion.some(d => d.delta > 1e-6 || d.textureChannelFraction > 0))
      review.push('Brief calls for animation. Sampled transforms, materials and textures show no change.');

    const aSeconds = T * 0.71, bSeconds = T * 0.19;
    b.setNight(0);
    b.seek(bSeconds);
    const bBefore = sampleState(b.object, pixels), bTime = b.time;
    a.seek(aSeconds);
    const bAfterSeek = sampleState(b.object, pixels), timeAfterSeek = b.time;
    const seekIsolation = difference(bBefore, bAfterSeek);
    a.setNight(1);
    const nightIsolation = difference(bAfterSeek, sampleState(b.object, pixels));
    measurements.instanceIsolation = { aSeconds, bSeconds, seekIsolation, nightIsolation };
    const changed = d => d.delta > 1e-6 || d.textureChannelFraction > 0;
    if (timeAfterSeek !== bTime || changed(seekIsolation))
      hard.push('A.seek(' + aSeconds + ') changed B at ' + bSeconds + 's: ' + (seekIsolation.field || seekIsolation.textureField || 'time or texture count'));
    if (b.time !== timeAfterSeek || changed(nightIsolation))
      hard.push('A.setNight(1) changed B at ' + bSeconds + 's: ' + (nightIsolation.field || nightIsolation.textureField || 'time or texture count'));

    phase = 'mounted disposal';
    renderPair?.(host);
    const aResources = mountResources(a.object), bResources = mountResources(b.object);
    const counters = new Map();
    for (const resource of new Set([...aResources.keys(), ...bResources.keys()])) {
      counters.set(resource, 0);
      resource.addEventListener('dispose', () => counters.set(resource, counters.get(resource) + 1));
    }
    a.dispose();
    a.dispose();
    if (a.object.parent || b.object.parent !== host || liveModels() !== initial + 1) hard.push('Unmount A did not leave only B attached and live');
    const early = [...bResources.keys()].filter(resource => counters.get(resource) > 0);
    if (early.length) hard.push('Resources released while B was live: ' + [...new Set(early.map(resource => bResources.get(resource)))].join(', '));
    renderPair?.(host);
    b.dispose();
    b.dispose();
    const unique = [...counters.keys()];
    const missingInstancePaths = [];
    for (const [instance, resources] of [['A', aResources], ['B', bResources]])
      for (const [resource, part] of resources)
        if (resource.isInstancedMesh && !counters.get(resource)) missingInstancePaths.push(instance + '/' + part);
    const missingOtherEvents = unique.filter(resource => !resource.isInstancedMesh && !counters.get(resource)).length;
    const exclusiveGeometryMissing = { A: [], B: [] };
    for (const [instance, resources, other] of [['A', aResources, bResources], ['B', bResources, aResources]])
      for (const [resource, part] of resources)
        if (resource.isBufferGeometry && !other.has(resource) && !counters.get(resource))
          exclusiveGeometryMissing[instance].push(part);
    const duplicateSharedGeometry = [...aResources.keys()]
      .filter(resource => resource.isBufferGeometry && bResources.has(resource) && counters.get(resource) > 1)
      .map(resource => ({ part: aResources.get(resource), events: counters.get(resource) }));
    measurements.geometryOwnership = { exclusiveGeometryMissing, duplicateSharedGeometry };
    const missingGeometry = exclusiveGeometryMissing.A.length + exclusiveGeometryMissing.B.length;
    if (missingGeometry || duplicateSharedGeometry.length)
      work.push({ id: 'geometry-ownership', status: 'check-model', detail: {
        ...measurements.geometryOwnership,
        fix: 'Register every privately constructed geometry, including line and merged meshes, with its instance owner. Shared geometry releases once after the last owner.',
      } });
    measurements.disposal = { observedResources: unique.length, early: early.length,
      missingInstances: missingInstancePaths.length, missingInstancePaths, missingOtherEvents };
    if (missingInstancePaths.length)
      hard.push(missingInstancePaths.length + ' InstancedMesh objects emitted no dispose event: ' + missingInstancePaths.join(', '));
    if (missingOtherEvents) review.push(missingOtherEvents + ' reachable geometries, materials or textures emitted no dispose event; identify owner/cache policy');
    if (b.object.parent || liveModels() !== initial) hard.push('Unmount B did not restore attachment/live count');
    phase = 'reopen and route probes';
    reopened = createModel();
    if (reopened.object === a.object || reopened.object === b.object) hard.push('Reopened model reused a disposed root');
    if (probes.length) {
      reopened.seek(reopened.referenceSeconds);
      measurements.route = routeProbes(reopened.object, probes);
      for (const result of measurements.route.filter(result => !result.matches))
        review.push('Route ' + result.id + (result.hit
          ? ': hit ' + result.hit.part + ' at ' + result.hit.at.map(value => value.toFixed(3)).join(', ')
          : ': expected a surface between ' + JSON.stringify(result.from) + ' and ' + JSON.stringify(result.to)));
    }
    if (probes.length && !use)
      review.push('Single rays only establish their declared hits. No complete use or contact evidence was supplied.');
    phase = 'declared use and contacts';
    const evidence = checkUseEvidence(reopened, use, withMeshRays, META.entrances);
    measurements.useEvidence = evidence.observations;
    work.push(...evidence.feedback);
    phase = 'required route coverage';
    measurements.requiredUse = checkRequiredUse(required, evidence.observations.routes, reopened.cycleSeconds, evidence.feetByRoute);
    for (const item of measurements.requiredUse) {
      if (item.status === 'unknown' || item.status === 'check-model')
        work.push({ id: 'required:' + item.id, status: item.status, detail: item.reason ??
          ('Measured route ' + item.selected + ' covers the required checkpoints but has geometry findings. See useEvidence.routes.') });
    }
    reopened.dispose();
    if (liveModels() !== initial) hard.push('Reopen/unmount did not restore live count');
  } catch (error) {
    hard.push(phase + ': ' + error);
  } finally {
    for (const instance of [reopened, b, a]) if (instance) {
      try { instance.dispose(); } catch (error) { hard.push('Cleanup: ' + error); }
    }
  }
  return report;
}
