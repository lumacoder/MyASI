import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export const AITOWN = Object.freeze({
  spec: 'aitown-model/1',
  axes: { unit: 'metre', up: '+y', south: '+z', east: '+x', origin: 'lot-centre-ground' },
  grid: {
    cellMetres: 4, setbackMetres: 0.4,
    parkCap: { maxLong: 20, maxShort: 14, maxArea: 260 },
    recommended: [11, 8], entranceMinWidth: 3.6,
  },
  host: {
    toneMapping: 'Neutral', exposure: 0.93, environmentIntensity: 0.38,
    background: '#dfe6fa', ground: '#d5def7', fill: 1, sun: 2.2,
    sunDirection: [-0.78, 1, -0.36],
    shadow: { mapSize: 4096, bias: -0.0008, normalBias: 0.06, radius: 5 },
    camera: { azimuthDeg: 38, elevationDeg: 36, fovDeg: 28, viewport: [1440, 900] },
  },
  palette: {
    bg: '#dfe6fa', ground: '#d5def7', groundDeep: '#c3cff3', road: '#e6eaf8', lane: '#ffffff',
    bay: '#f2b33a', blue: '#3166ea', roof: '#4a85f0', blueDeep: '#2448c8', blueLight: '#8fb0f7',
    wall: '#7fa6f2', white: '#f6f8fd', panel: '#e9edf8', shade: '#c9d1ea', navy: '#1a2440',
    glass: '#22304f', yellow: '#f2b33a', yellowDeep: '#e0a02e', teal: '#21b3a3', orange: '#ff8a3d',
    green: '#7fdaa0', greenDeep: '#4fbf7d', trunk: '#b08a6a', red: '#e5484d', cardboard: '#e3b07a',
    soil: '#e2b07c', soilDeep: '#d39a62', concrete: '#c6c1b8', concreteWet: '#9a958d',
    tyre: '#1f2433', chassis: '#2b3248', steel: '#a9b3cf', workLamp: '#fbf1d4',
    airsideServiceRoad: '#ccd6f4', airsideWall: '#e8ecf7', airsideWing: '#dce2f3', airsideSlat: '#dfe4f2',
    airsideInterior: '#d3d9ee', airsideInteriorDeep: '#bcc5e3', airsideWindow: '#9cb2ef',
    airsidePost: '#98a3c6', airsidePane: '#eef1fb', airsideSteel: '#c3cbe3',
    airsideTealLight: '#8fdcd2', airsideTealDeep: '#178f83', airsidePallet: '#c99a62',
    sand: '#f2dfba', sandCut: '#dba06a', sandLevel: '#e8c096',
    siteBlock: '#d8d3ca', siteTimber: '#dcb27c', siteRebar: '#3b4055', siteTrack: '#2a2f40',
  },
  paletteNotes: {
    ground: '地坪浅薰衣草；路面浅色；标线白色与黄色；不铺大面积深色沥青',
    blue: '品牌主色', yellow: '仅作业机械与标线', orange: '少量点缀',
    green: '仅植物', navy: '轮胎/玻璃等深色件', red: '信号灯',
  },
  style: {
    lightShareMin: 0.55, brandShare: [0.25, 0.35], darkShareMax: 0.10, glowShareMax: 0.05,
    glassPerFacadeMax: 0.20, cornerRatio: [0.08, 0.20], buildingCornerRatio: [0.01, 0.04],
    exaggeration: [1.3, 1.5], bodyMaxM: 9, landmarkMaxM: 14, doorHeightM: 2.2, massLayers: 3,
  },
  material: {
    clearcoat: 0.35,
    clearcoatRoughness: 0.35,
    rough: { paint: 0.48, matte: 0.6, coarse: 0.88, wet: 0.2, metal: 0.4 },
    metalness: { metal: 0.2 },
    // Apply role presets as toyMat(AITOWN.palette.<color>, AITOWN.material.finish.<role>).
    finish: {
      fuselage: { rough: 0.46, paint: true }, wing: { rough: 0.50, paint: true },
      blueBody: { rough: 0.48, paint: true }, yellowMachine: { rough: 0.50, paint: true },
      airsideWall: { rough: 0.72 }, airsideRoof: { rough: 0.62 }, airsideSlat: { rough: 0.60 },
      pavement: { rough: 0.95 }, earth: { rough: 0.96 }, looseSoil: { rough: 0.95 },
      slabDry: { rough: 0.90 }, slabWet: { rough: 0.28 },
      concreteDry: { rough: 0.85 }, concreteWet: { rough: 0.30, paint: true },
      cardboard: { rough: 0.82 }, timber: { rough: 0.85 }, tyre: { rough: 0.82 }, track: { rough: 0.80 },
      hydraulicSteel: { rough: 0.42, metal: 0.25 }, gearSteel: { rough: 0.45, metal: 0 },
      rebar: { rough: 0.55, metal: 0.20 },
      cabGlass: { rough: 0.12, paint: true }, airsideDarkGlass: { rough: 0.16 },
      airsideWindow: { rough: 0.40 }, fencePane: { rough: 0.30, opacity: 0.55 },
    },
    glow: { low: 0.22, mid: 0.35, high: 0.9 },
    dayGlow: 0,
  },
  motion: { cycleSeconds: [20, 40], beatSeconds: [3, 6], anticipationRatio: 0.04, overshootMax: 0.03 },
  night: { maxPointLights: 8, minLightKinds: 3, color: '#ffd9a0' },
  budget: { heroTriangles: [8000, 15000], heroDraws: [30, 45], sceneTriangles: 130000, sceneDraws: 150 },
  people: 0,
  forbiddenNames: /(person|people|human|visitor|guest|staff|passenger|rider|figure|avatar|游客|人物|人形|店员|员工|乘客|行人)/i,
  residentAnimations: ['walk','sit','stand_idle','order_counter','browse_shelf','read_bench','play_equipment','queue_wait','delivery_pickup'],
});

// ── 取值与缓动 ────────────────────────────────────────────────────────────
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const sat   = (v) => clamp(v, 0, 1);
const lerp  = (a, b, t) => a + (b - a) * t;
const smooth = (v) => { const x = sat(v); return x * x * (3 - 2 * x); };
/** 大动作：先反向 a 预备，再越过终点 o 后回弹。 */
const anticipate = (v, a = 0.04, o = 0.02) => {
  const x = sat(v);
  if (x < 0.2) return -a * Math.sin((x / 0.2) * Math.PI);
  const y = smooth((x - 0.2) / 0.8);
  return y + o * Math.sin(y * Math.PI) * (1 - y) * 4;
};
/** 固定种子伪随机（禁止 Math.random）。 */
function rng(seed) {
  let s = seed | 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let x = Math.imul(s ^ (s >>> 15), 1 | s);
    x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
}

// ── 闭式速度剖面：缓起 → 匀速 → 缓停 ────────────────────────────────────
const smoothIntegral = (u) => u * u * u - 0.5 * u * u * u * u;
/** t 时刻的累计位移或转角（闭式积分，seek 可任意跳转）。 */
function rampTravel(t, { start = 0, rampUp, cruise, rampDown, speed }) {
  const x = t - start;
  if (x <= 0) return 0;
  if (x < rampUp) return speed * rampUp * smoothIntegral(x / rampUp);
  const up = speed * rampUp * 0.5;
  if (x < rampUp + cruise) return up + speed * (x - rampUp);
  const mid = up + speed * cruise;
  const y = x - rampUp - cruise;
  if (y < rampDown) { const u = y / rampDown; return mid + speed * rampDown * (u - smoothIntegral(u)); }
  return mid + speed * rampDown * 0.5;
}
/** 整数圈对齐速度：在 rampUp/2 + cruise + rampDown/2 秒内正好转 n 圈。 */
const loopSpeed = (n, { rampUp, cruise, rampDown }) =>
  (2 * Math.PI * n) / (rampUp / 2 + cruise + rampDown / 2);

// ── 点击动作（宿主驱动） ─────────────────────────────────────────────────
/**
 * 与 @aitown/town-core 的 createSeekMotion 同语义：首次点击从 0 开始，
 * 后续点击只续播、不重启；pause 保持帧；tick 由 host 调用，按 cycleSeconds 回绕。
 */
function seekMotion(seek, cycleSeconds, speed = 1) {
  if (typeof seek !== 'function') throw new TypeError('seekMotion requires a seek function');
  if (!Number.isFinite(cycleSeconds) || cycleSeconds <= 0) throw new RangeError('cycleSeconds must be positive');
  if (!Number.isFinite(speed) || speed <= 0) throw new RangeError('speed must be positive');
  let elapsed = 0, started = false, playing = false;
  const apply = () => seek(elapsed % cycleSeconds);
  return {
    click() {
      if (!started) { started = true; elapsed = 0; playing = true; apply(); return; }
      playing = true;
    },
    pause() { playing = false; },
    tick(dt) {
      if (!started || !playing || !Number.isFinite(dt) || dt <= 0) return;
      elapsed += dt * speed;
      apply();
    },
  };
}

// ── 资源缓存 ─────────────────────────────────────────────────────────────
const SHARED = { mats: new Map(), tex: new Map(), geo: new Map() };
let LIVE = 0;
function releaseShared() {
  SHARED.mats.forEach((m) => m.dispose()); SHARED.mats.clear();
  SHARED.tex.forEach((t) => t.dispose());  SHARED.tex.clear();
  SHARED.geo.forEach((g) => g.dispose());  SHARED.geo.clear();
}
const cg = (key, make) => { let g = SHARED.geo.get(key); if (!g) SHARED.geo.set(key, g = make()); return g; };

// ── 材质 ─────────────────────────────────────────────────────────────────
// toyMat 返回跨实例共享的不可变材质。emissive 选项仅作固定发光参数。
// 昼夜或动画要改的材质由 createModel 独立创建，并在实例 dispose 释放。
function toyMat(color, { rough = AITOWN.material.rough.matte, metal = 0, paint = false,
  emissive = null, glow = AITOWN.material.glow.low, opacity = 1 } = {}) {
  const key = [color, rough, metal, paint, emissive, glow, opacity].join('|');
  let m = SHARED.mats.get(key);
  if (!m) {
    const p = { color, roughness: rough, metalness: metal, transparent: opacity < 1, opacity, depthWrite: opacity >= 1 };
    if (emissive) Object.assign(p, { emissive, emissiveIntensity: glow * AITOWN.material.dayGlow });
    m = paint
      ? new THREE.MeshPhysicalMaterial({ ...p, clearcoat: AITOWN.material.clearcoat, clearcoatRoughness: AITOWN.material.clearcoatRoughness })
      : new THREE.MeshStandardMaterial(p);
    SHARED.mats.set(key, m);
  }
  return m;
}
// 动态材质（seek 内直接修改属性的材质，如尾焰、呼吸灯）不能用 toyMat，
// 因为 toyMat 返回共享实例，修改会影响所有使用该颜色的网格。
// 做法：new THREE.MeshStandardMaterial(...)，推进本地 dynamicMats[]，在 dispose() 里 m.dispose()。
/** 贴花：polygonOffset 防闪烁，带贴花的网格设 castShadow = false。 */
function decalMat(map, { rough = 0.6 } = {}) {
  const key = 'decal|' + map.uuid + '|' + rough;
  let m = SHARED.mats.get(key); if (m) return m;
  m = new THREE.MeshStandardMaterial({ map, roughness: rough, transparent: true,
    polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  SHARED.mats.set(key, m); return m;
}

// ── Canvas 纹理（品牌字标、编号、招牌） ───────────────────────────────────
const FONT = "'PingFang SC','Noto Sans SC','Microsoft YaHei',system-ui,sans-serif";
function canvasTex(key, w, h, draw, { repeat = false } = {}) {
  let t = SHARED.tex.get(key); if (t) return t;
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  SHARED.tex.set(key, t); return t;
}

// ── 几何 ─────────────────────────────────────────────────────────────────
const rbox = (w, h, d, r = Math.min(w, h, d) * 0.12, seg = 3) =>
  cg(`rbox|${w}|${h}|${d}|${r}|${seg}`, () => new RoundedBoxGeometry(w, h, d, seg, Math.max(0.001, r)));
function roundedRect(w, h, r) {
  const s = new THREE.Shape(), x = -w / 2, y = -h / 2;
  s.moveTo(x+r,y); s.lineTo(x+w-r,y); s.quadraticCurveTo(x+w,y,x+w,y+r);
  s.lineTo(x+w,y+h-r); s.quadraticCurveTo(x+w,y+h,x+w-r,y+h);
  s.lineTo(x+r,y+h); s.quadraticCurveTo(x,y+h,x,y+h-r);
  s.lineTo(x,y+r); s.quadraticCurveTo(x,y,x+r,y); return s;
}
const extrude = (key, makeShape, depth, bevel = 0.04, curveSegs = 8) =>
  cg('ext|' + key, () => {
    const g = new THREE.ExtrudeGeometry(makeShape(), { depth: Math.max(0.001, depth - 2*bevel),
      bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 2, curveSegments: curveSegs });
    g.translate(0, 0, -depth/2 + bevel); return g;
  });
const lathe = (key, pts, seg = 32) =>
  cg('lathe|' + key, () => new THREE.LatheGeometry(pts.map(([x,y]) => new THREE.Vector2(x,y)), seg));
const tube = (key, pts, r, seg = 48, radial = 10, closed = false) =>
  cg('tube|' + key, () => new THREE.TubeGeometry(
    new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)), closed), seg, r, radial, closed));
function catenary(a, b, sag, n = 16) {
  const out = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    out.push([lerp(a[0],b[0],t), lerp(a[1],b[1],t) - sag*4*t*(1-t), lerp(a[2],b[2],t)]);
  } return out;
}

// ── 装配 ─────────────────────────────────────────────────────────────────
function mesh(geo, mat, parent, x=0, y=0, z=0, { rx=0, ry=0, rz=0, name='', shadow=true } = {}) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x,y,z); m.rotation.set(rx,ry,rz);
  if (name) m.name = name; m.castShadow = shadow; m.receiveShadow = true;
  parent.add(m); return m;
}
/** 大量静止重复件（树、桩、灯柱）：一个 InstancedMesh 完成。 */
function instanced(geo, mat, transforms, parent, colors = null) {
  const im = new THREE.InstancedMesh(geo, mat, transforms.length);
  const o = new THREE.Object3D(), c = new THREE.Color();
  transforms.forEach(([x,y,z,ry=0,s=1], i) => {
    o.position.set(x,y,z); o.rotation.set(0,ry,0); o.scale.setScalar(s); o.updateMatrix();
    im.setMatrixAt(i, o.matrix);
    if (colors) im.setColorAt(i, c.set(colors[i % colors.length]));
  });
  im.castShadow = im.receiveShadow = true; parent.add(im); return im;
}
/** 两点之间的伸缩件（液压缸、拉杆、绳索）。 */
function rodBetween(parent, mat, r = 0.05) {
  const m = new THREE.Mesh(cg('rod|'+r, () => new THREE.CylinderGeometry(r,r,1,10).translate(0,0.5,0)), mat);
  m.castShadow = true; parent.add(m);
  const up = new THREE.Vector3(0,1,0), dir = new THREE.Vector3();
  return (a, b) => {
    dir.subVectors(b, a); const len = dir.length();
    m.position.copy(a); m.scale.set(1, Math.max(1e-4, len), 1);
    m.quaternion.setFromUnitVectors(up, dir.normalize());
  };
}
/** 按行驶距离转动车轮（轮轴沿本地 x 轴）。 */
const roller = (wheels, radius) => (d) => { for (const w of wheels) w.rotation.x = -d / radius; };
/** 合并 root 下全部永久静止网格（按材质分组），减少绘制次数。 */
function mergeStatic(root) {
  root.updateMatrixWorld(true);
  const inv = root.matrixWorld.clone().invert(), buckets = new Map(), done = [], made = [];
  root.traverse((o) => {
    if (!o.isMesh || o.isInstancedMesh || Array.isArray(o.material) || o.userData.moving) return;
    let g = (o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone());
    for (const k of Object.keys(g.attributes)) if (!['position','normal','uv'].includes(k)) g.deleteAttribute(k);
    if (!g.attributes.normal) g.computeVertexNormals();
    if (!g.attributes.uv) g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count*2), 2));
    g.applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv, o.matrixWorld));
    const key = o.material.uuid + '|' + o.castShadow;
    if (!buckets.has(key)) buckets.set(key, { mat: o.material, shadow: o.castShadow, list: [] });
    buckets.get(key).list.push(g); done.push(o);
  });
  for (const o of done) o.removeFromParent();
  for (const { mat, shadow, list } of buckets.values()) {
    const merged = mergeGeometries(list, false);
    list.forEach((g) => g.dispose());
    const m = new THREE.Mesh(merged, mat);
    m.castShadow = shadow; m.receiveShadow = true; root.add(m); made.push(merged);
  } return made;
}

// 场景主体。通过导出脚本拼入 §A、§C、§D 后使用。
export const META = Object.freeze({
  id: 'wind-court-sample',
  name: '风向庭样件',
  type: 'scene',
  version: 1,
  brand: 'WINDCOURT',
  lot: { size: [12, 12], footprint: [3, 3], groundY: 0 },
  needsRoad: true,
  entrances: [{ id: 'gate', at: [0, 0, 6], facing: 'south', clearWidth: 4 }],
  heroes: ['wind-rotor'],
  parts: ['court-floor', 'court-fence', 'entry-path', 'wind-foot', 'wind-mast',
    'wind-rotor', 'wind-hub', 'wind-blade', 'rest-ledge', 'wind-marker', 'marker-lamp'],
  referenceSeconds: 6,
  budgetEstimate: { estimate: true, triangles: 6600, draws: 24 },
  events: { 'click-motion': null },
  residentBehavior: { enterable: false },
});

export function createModel() {
  const object = new THREE.Group();
  object.name = META.id;
  const colors = AITOWN.palette;
  const finishes = AITOWN.material.finish;
  const cycleSeconds = 24;
  const referenceSeconds = META.referenceSeconds;
  const sequence = { duration: cycleSeconds, stages: [
    { id: 'turn', label: '测风轮转动', start: 0, end: 24, focusActor: 'wind-rotor' },
  ] };
  const focus = { 'wind-rotor': [-1.75, 3.1, -1.2] };
  const anchors = { entrance: new THREE.Vector3(...META.entrances[0].at) };

  function box(name, w, h, d, r, material, x, y, z) {
    return mesh(rbox(w, h, d, r, 2), material, object, x, y, z, { name });
  }
  const panel = toyMat(colors.panel, finishes.airsideWall);
  const blue = toyMat(colors.blue, finishes.blueBody);
  const pavement = toyMat(colors.road, finishes.pavement);
  box('court-floor', 12, 0.12, 12, 0.025, toyMat(colors.ground, finishes.pavement), 0, 0.06, 0);
  box('entry-path', 3.8, 0.04, 7.8, 0.014, pavement, 0, 0.14, 2.1);
  for (const x of [-5.78, 5.78]) box('court-fence', 0.18, 0.64, 11.55, 0.06, panel, x, 0.44, 0);
  box('court-fence', 11.55, 0.64, 0.18, 0.06, panel, 0, 0.44, -5.78);
  for (const x of [-3.9, 3.9]) box('court-fence', 3.8, 0.64, 0.18, 0.06, panel, x, 0.44, 5.78);
  for (const x of [2.5, 4.35]) box('rest-ledge', 0.3, 0.38, 0.62, 0.05, panel, x, 0.31, -2.9);
  box('rest-ledge', 2.4, 0.16, 0.72, 0.06, blue, 3.42, 0.56, -2.9);
  const marker = typeof document === 'undefined' ? panel : decalMat(canvasTex('wind-marker', 256, 128, (ctx, w, h) => {
    ctx.fillStyle = colors.panel;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = colors.blueDeep;
    ctx.font = 'bold 46px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('WIND ↗', w / 2, 78);
    for (let x = 32; x < w; x += 32) ctx.fillRect(x, 98, 3, 17);
  }));
  box('wind-marker', 1.16, 0.58, 0.1, 0.025, marker, 2.8, 0.41, -1.8).castShadow = false;

  const mastX = -1.75, mastZ = -1.2;
  const mastProfile = [[0, 0], [0.19, 0], [0.13, 0.35], [0.09, 2.9], [0.17, 2.98], [0, 2.98]];
  mesh(lathe('wind-mast', mastProfile, 24), blue, object, mastX, 0.12, mastZ, { name: 'wind-mast' });
  box('wind-foot', 1.04, 0.19, 1.04, 0.06, panel, mastX, 0.215, mastZ);

  const rotor = new THREE.Group();
  rotor.name = 'wind-rotor';
  rotor.position.set(mastX, 3.12, mastZ);
  rotor.userData.moving = true;
  object.add(rotor);
  const hub = lathe('wind-hub', [[0, 0], [0.17, 0], [0.24, 0.13], [0.12, 0.31], [0, 0.36]], 24);
  mesh(hub, blue, rotor, 0, 0, 0, { name: 'wind-hub' });
  const blade = rbox(0.62, 0.17, 0.29, 0.07, 2);
  for (let i = 0; i < 3; i++) {
    const angle = i * Math.PI * 2 / 3;
    mesh(blade, panel, rotor, Math.cos(angle) * 0.41, 0.14, Math.sin(angle) * 0.41,
      { ry: -angle, name: 'wind-blade' });
  }

  // The lamp's geometry is shared. Its independently mutable material belongs to this instance.
  const lamp = new THREE.MeshStandardMaterial({
    color: colors.workLamp, roughness: 0.45, emissive: colors.workLamp, emissiveIntensity: 0,
  });
  mesh(rbox(0.30, 0.21, 0.30, 0.05, 2), lamp, rotor, 0, 0.43, 0,
    { name: 'marker-lamp', shadow: false });
  const light = new THREE.PointLight(colors.workLamp, 0, 5);
  light.position.set(0, 0.52, 0);
  rotor.add(light);

  let time = 0;
  let disposed = false;
  function seek(seconds) {
    if (!Number.isFinite(seconds)) return;
    time = clamp(seconds, 0, cycleSeconds);
    rotor.rotation.y = time === cycleSeconds ? 0 : Math.PI * 4 * time / cycleSeconds;
  }
  function setNight(value) {
    const night = typeof value === 'boolean' ? Number(value) : value;
    if (!Number.isFinite(night)) return;
    lamp.emissiveIntensity = AITOWN.material.glow.mid * sat(night);
    light.intensity = 12 * sat(night);
  }
  function dispose() {
    if (disposed) return;
    disposed = true;
    object.removeFromParent();
    object.clear();
    lamp.dispose();
    light.dispose();
    LIVE--;
    if (LIVE === 0) releaseShared();
  }

  seek(referenceSeconds);
  LIVE++;
  return { object, cycleSeconds, referenceSeconds, sequence, focus, anchors,
    seek, setNight, get time() { return time; }, dispose };
}

export function selfCheck(model, { step = 0.25 } = {}) {
  const issues = [];
  const [W, D] = META.lot.size, m = AITOWN.grid.setbackMetres, T = model.cycleSeconds;
  if (!Number.isFinite(step) || step <= 0 || !Number.isFinite(T) || T <= 0)
    throw new RangeError('step 和 cycleSeconds 必须是正的有限秒数');
  const root = model.object;
  const pose = (t) => { model.seek(t); root.updateMatrixWorld(true); };
  const refresh = (o) => o.traverse((c) => { if (c.isInstancedMesh) c.computeBoundingBox(); });
  const box = new THREE.Box3(), env = new THREE.Box3(), all = new THREE.Box3();
  const movers = [];
  root.traverse((o) => { if (o.userData.moving) movers.push(o); });
  const snap = () => { const a=[]; root.traverse((o) => { a.push(...o.matrixWorld.elements,o.visible?1:0); if(o.isInstancedMesh) a.push(...o.instanceMatrix.array); }); return a; };
  const diff = (a,b) => { if(a.length!==b.length) return Infinity; let d=0; for(let i=0;i<a.length;i++) d=Math.max(d,Math.abs(a[i]-b[i])); return d; };
  pose(0);
  const staticPose = movers.length ? null : snap();
  let unmarkedMotion = false;
  const samples = Math.ceil(T / step);

  for (let i = 0; i <= samples; i++) {
    pose(i === samples ? T : i * step);
    if (staticPose && !unmarkedMotion) unmarkedMotion = diff(staticPose, snap()) > 1e-6;
    for (const mo of movers) { refresh(mo); env.union(box.setFromObject(mo)); }
    refresh(root); all.union(box.setFromObject(root));
  }
  if (unmarkedMotion) issues.push('有姿态变化但没有节点标记 userData.moving');
  const lim = { minX: -W/2+m, maxX: W/2-m, minZ: -D/2+m, maxZ: D/2-m };
  const r2 = (v) => Math.round(v*100)/100;
  const envelope = movers.length ? { minX:r2(env.min.x), maxX:r2(env.max.x), minZ:r2(env.min.z), maxZ:r2(env.max.z) } : null;
  if (envelope && (env.min.x<lim.minX||env.max.x>lim.maxX||env.min.z<lim.minZ||env.max.z>lim.maxZ))
    issues.push(`活动件扫掠越过退界线：${JSON.stringify(envelope)}，允许 ${JSON.stringify(lim)}`);
  if (all.min.x<-W/2-1e-3||all.max.x>W/2+1e-3||all.min.z<-D/2-1e-3||all.max.z>D/2+1e-3) issues.push('模型超出地块');
  if (all.min.y < -0.02) issues.push(`有部件低于地坪：minY=${r2(all.min.y)}`);

  const fp = [Math.ceil(W/AITOWN.grid.cellMetres), Math.ceil(D/AITOWN.grid.cellMetres)];
  if (fp[0]!==META.lot.footprint[0]||fp[1]!==META.lot.footprint[1]) issues.push(`footprint 应为 ${fp}`);
  const cap = AITOWN.grid.parkCap;
  if (Math.max(...fp)>cap.maxLong||Math.min(...fp)>cap.maxShort||fp[0]*fp[1]>cap.maxArea) issues.push('超出园区格数上限');
  for (const e of META.entrances) {
    if (Math.abs(e.at[2]-D/2)>0.5) issues.push(`入口 ${e.id} 不在南边线上`);
    if (e.clearWidth<AITOWN.grid.entranceMinWidth) issues.push(`入口 ${e.id} 净宽不足`);
    if (envelope&&env.max.z>D/2-2&&env.min.x<e.at[0]+e.clearWidth/2&&env.max.x>e.at[0]-e.clearWidth/2)
      issues.push(`活动件进入入口 ${e.id} 通道`);
  }

  const actionId = /^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/;
  const events = META.events;
  if (events !== undefined && events !== null) {
    if (!events || typeof events !== 'object' || Array.isArray(events)) {
      issues.push('META.events 必须是对象');
    } else {
      for (const key of Object.keys(events)) if (key !== 'click-motion') issues.push(`META.events 含非法键：${key}`);
      const bound = events['click-motion'];
      if (bound !== undefined && bound !== null && (typeof bound !== 'string' || !actionId.test(bound)))
        issues.push(`META.events['click-motion'] 不是合法 action-id：${String(bound)}`);
    }
  }
  const actions = model.actions;
  if (actions !== undefined && actions !== null) {
    if (typeof actions !== 'object' || Array.isArray(actions)) {
      issues.push('actions 必须是对象');
    } else {
      for (const [id, plugin] of Object.entries(actions)) {
        if (!actionId.test(id)) issues.push(`动作 ID 不是 kebab-case：${id}`);
        if (!plugin || typeof plugin.click !== 'function' || typeof plugin.pause !== 'function')
          issues.push(`动作 ${id} 缺少 click/pause`);
        if (plugin && plugin.tick !== undefined && typeof plugin.tick !== 'function')
          issues.push(`动作 ${id} 的 tick 必须是函数`);
      }
    }
  }

  pose(T*0.37); const s1=snap(); pose(T*0.91); pose(T*0.05); pose(T*0.37);
  if (diff(s1,snap())>1e-6) issues.push('seek 不是纯函数：跳转后同一时刻姿态不一致');
  pose(0); const a0=snap(); pose(T);
  if (diff(a0,snap())>1e-3) issues.push('seek(0) 与 seek(cycleSeconds) 姿态不一致，循环会跳变');

  const ref = model.referenceSeconds ?? T/2; pose(ref);
  let triangles=0, draws=0, points=0;
  root.traverse((o) => {
    if (AITOWN.forbiddenNames.test(o.name)) issues.push(`疑似人物部件：${o.name}`);
    if (o.isLight) { if (o.isPointLight||o.isSpotLight) points++; else issues.push(`不允许 ${o.type}`); }
    if (!(o.isMesh||o.isLine||o.isPoints)||!o.visible) return;
    const g=o.geometry, n=g.index?g.index.count:g.attributes.position.count;
    if (o.isMesh) triangles += (n/3)*(o.isInstancedMesh?o.count:1);
    draws += Array.isArray(o.material)?Math.max(1,g.groups.length):1;
  });
  if (triangles>AITOWN.budget.sceneTriangles) issues.push(`三角形 ${triangles} 超限`);
  if (draws>AITOWN.budget.sceneDraws) issues.push(`绘制次数 ${draws} 超限`);
  if (points>AITOWN.night.maxPointLights) issues.push(`点光源 ${points} 盏超限`);
  model.setNight(0); pose(ref);
  root.traverse((o) => { if ((o.isPointLight||o.isSpotLight)&&o.visible&&o.intensity>1e-6) issues.push(`白天点光源未关闭：${o.name||o.uuid}`); });

  const before = liveModels();
  const probe = createModel();
  const host = new THREE.Group(); host.add(probe.object);
  probe.dispose(); probe.dispose();
  if (liveModels()!==before) issues.push('dispose 后实例计数没有回落');
  if (probe.object.parent) issues.push('dispose 后模型仍挂在父节点');

  return { ok: issues.length===0, footprint: fp, envelope, triangles: Math.round(triangles), draws, pointLights: points, issues };
}
export const liveModels = () => LIVE;
