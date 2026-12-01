---
name: gen-aitown-model
description: 写一个自包含的 ES Module：调用 createModel() 返回 AITown 可用的动画园区模型；只依赖 three@0.186，原样复制 AITOWN、内联工具与 selfCheck；seek 为纯函数并过 selfCheck 门禁。含 v2 click-motion（专门响应点击才开始或续播，默认 null），以及 v2.2 从文字、单图或尺寸板按真实结构与浏览器画面逐阶段验证，并检查实例私有夜景与静态场景；v2.3–v2.5 提供最小骨架（model-starter.js）、离线 Node/WebGL 检查（check.mjs），以及可选的维护者确认路线要求与作者实测核对。
version: "2.5"
---
# gen-aitown-model

写一个自包含的 ES Module，调用 `createModel()` 返回 AITown 可用的模型。
ZIP 交付从 `model-starter.js` 复制一份并改场景段。只有本文时，内联 §A、§C、§D。交付 JS 只依赖 three@0.186。
文件必须完整可运行，不能出现 `...`、`// 省略`、`TODO`。
默认风格见 §A.1。场景的布局、构造、图案和叙事由输入决定。

## 版本说明

- v2.5（2026-11-30）：可传入由题面或维护者确认的路线要求，逐项核对作者实测是否覆盖。

- v2.4（2026-11-30）：按实际使用状态复跑路线与承托，补真实像素首尾、几何归属和独立首交后的自纠对照。

- v2.3（2026-11-30）：提供最小骨架、离线运行时、可换模型的 Node/WebGL 检查与原图对照预览。保留 `aitown-model/1`。

- v2.2（2026-11-30）：从文字、单图或尺寸板起步，按真实结构和浏览器画面逐阶段验证。更新实例私有夜景与静态场景的检查口径，保留 `aitown-model/1` 接口和旧事件兼容；附独立试载样件。
- v2.1（2026-11-28）：收紧 `click-motion` 判定：只登记专门响应点击才开始或续播的动作；新模型默认 `null`；`launch-sequence` 仅作专属点击动作示例，`play-animation` 仅用于明确专供点击且可由整段 `seek` 驱动的动作；修正 `null` 注释。
- v2（2026-11-28）：新增模型点击事件 `click-motion`：`META.events`、`TownModel.actions`、`selfCheck` 校验与交付检查；统一 action-id、null/遗漏兼容；外部适配器必须转发 `actions`。
- v1：初始生成技能。

---

## 运行环境

模型返回局部米制的 `THREE.Group` 与状态接口。宿主管理渲染器、场景、相机、全局灯、环境反射、阴影、曝光与时钟，向实例提供绝对时间和昼夜状态。§A 的 `host` 是独立预览参考值；镇内以实际宿主 profile 为准。模型可放附属于构件的局部点光或聚光，受 §A 夜景预算约束。
**你不能**：创建 renderer/scene/camera/方向光/环境光/雾；改曝光或色调映射；使用 `requestAnimationFrame`、`setTimeout`、`Math.random`；`fetch` 或加载任何 URL；import 下列以外的模块：

```js
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
```

坐标：米，原点在地块中心地坪（`+y` 向上，`+z` 为南，`+x` 为东，入口朝南）。

## 从输入开始

1. **读输入，写识别清单。** 有图先实际打开，写下在主视能指认的轮廓、配色、图案或部件以及它们的相对位置、大小、遮挡。每项写成能核对的句子，并给可重复定位的地标。区分实际所见、尺寸板给定和背面推定。纯文字以用途、场界、米制尺度和简短的功能路径起步。
2. **锁机位，先验证体块。** 用地块角点和主体地标对齐原图与正交预览，记方位、俯角、视幅、目标、画幅，再看入口、承托、通路和场界。真实开口用有缺口的网格，透明门扇仍是实体。有连桥或通路时先连起两端的走面，沿入口和两端发水平射线查阻挡，向下查地面，向上查净空。需要尺寸或接触证据就留坐标。
3. **做表面，按差距修模型。** 影响轮廓、接触或通行的部分走真实几何；附着在表面的图案可以走程序纹理。先在原图旁打开等宽、等比例的真实 WebGL 主视，逐项指认第 1 步特征，写下具体可见差距（位置、尺寸、剪影、遮挡、对比度或 UV），修改相应几何、材质或纹理，再用原机位和同一秒复验。可临时用无光照材质诊断纹理坐标。保留侧背与同秒昼夜证据。静态参考提供一个可见状态，动画按需求设计。

---

## §A 规范参数（原样复制到文件顶部）

```js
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
```

## §A.1 默认色材

`AITOWN.palette` 的 HEX 是 sRGB 基色。默认浅色哑光大面用 `ground`、`panel`、`white`；品牌漆取 `blue` 或同一角色的新色；深蓝用在阴面、框架和小件。铺面、植物、土、玻璃、木材按用途区分。用 §C 的 `toyMat` 搭配 `AITOWN.material.finish`，材质表保留原参数。题面有外观要求时用 `SCENE_COLORS` 记录用途和理由。环境照明与曝光归宿主。

先用入口和承托建立尺度，再按用途选择主角剪影、功能附件和近景细节。缩略图以剪影和相邻色面分辨，近景以几何接触、材质与真实开口分辨。程序贴花视需要关闭投影并用 `polygonOffset`。

---

## §B 导出接口

文件必须导出这五个名字（不能改名）：

| 导出 | 类型 |
|---|---|
| `AITOWN` | §A 常量 |
| `META` | 资产登记（见下） |
| `createModel(options?)` | 返回 `TownModel`，每次调用返回独立实例 |
| `selfCheck(model, opts?)` | §D 原文 |
| `liveModels()` | 返回当前存活实例数 |

### META（按场景填写）

```js
export const META = Object.freeze({
  id: 'morning-market',          // kebab-case，全局唯一，同时作为 model.object.name
  name: '巷口早市',
  type: 'scene',
  version: 1,
  brand: 'DAWNLANE',             // 虚构品牌
  lot: { size: [44, 32], footprint: [11, 8], groundY: 0 },  // footprint = size 逐轴除以 4 后向上取整
  needsRoad: true,
  entrances: [{ id: 'gate', at: [0, 0, 16], facing: 'south', clearWidth: 4.8 }],
  heroes: ['market-tricycle', 'market-awning-stall'],
  parts: ['market-lot', 'market-fence', 'market-gate'],
  referenceSeconds: 20,
  budgetEstimate: { estimate: true, triangles: 18000, draws: 60 }, // 示例值，交付时按实测填写正整数
  events: { 'click-motion': null },              // 默认：没有专门点击动作；null 不代表静态
  // events: { 'click-motion': 'launch-sequence' }, // 仅当模型有专门响应点击的动作，并在实例 actions 提供同名插件
  // events: { 'click-motion': 'play-animation' },  // 仅当整段动作专供点击且可由 seek 驱动
  residentBehavior: { enterable: false },
  // 允许居民进入时：
  // residentBehavior: {
  //   enterable: true, entranceAnchor: 'entrance',
  //   waypoints: [{ id: 'bench_1', cx: 3, cz: 4, pause: 15 }],
  //   interactions: [{ id: 'bench_sit', cx: 3, cz: 4, animation: 'read_bench', loopable: true }],
  // }
  // animation 只能取 AITOWN.residentAnimations 中的值；cx/cz 为整数格坐标
});
```

### TownModel（createModel 返回值）

```ts
{
  object: THREE.Group;            // name = META.id；子节点 name 用 META.parts 中的部件 ID
  cycleSeconds: number;           // 在 AITOWN.motion.cycleSeconds 范围内
  referenceSeconds: number;       // 商品图取这一帧，= META.referenceSeconds
  sequence: { duration: number; stages: { id: string; label: string; start: number; end: number; focusActor?: string }[] };
  focus: Record<string, [number, number, number]>;  // 部件 ID → 本地米制镜头焦点
  anchors: Record<string, THREE.Vector3>;           // 至少包含 entrance
  seek(t: number): void;          // 绝对秒；有限值夹到 [0, cycleSeconds]
  setNight(k: number | boolean): void;  // 0/false=白天，1/true=夜晚
  readonly time: number;
  readonly actions?: Readonly<Record<string, ModelMotionPlugin>>; // 自定义点击动作；可省略
  dispose(): void;                // 幂等
}
```

节点约定：会运动的节点设 `userData.moving = true`（标在最外层运动节点上）；贴花/透明件/发光灯泡设 `castShadow = false`；其他实体件 `castShadow = receiveShadow = true`。

- `sequence.duration` 等于 `cycleSeconds`；阶段使用本地秒数，`focus` 按部件 ID 记录本地米制坐标。`anchors.entrance` 对应主入口，额外锚点按需求提供。正南主入口留真实开口；`META.entrances` 供维护者映射接路，点位可在试装时与地图格线、地表高差一起核实。
- `residentBehavior` 描述宿主居民的行为意图，默认 `{ enterable: false }`。`entranceAnchor` 指向实例内命名锚点；`waypoints`、`interactions` 使用地块局部整数格坐标，互动可带 `facing` 与 `loopable`。宿主居民由维护者接线验证，现有 `scene` 资产登记没有直接转发 `META.residentBehavior` 的字段。交付时保留意图和待核项。

### 模型点击事件（`click-motion`）

数据层只声明事件，不执行代码。只登记**专门响应玩家点击才开始或续播**的动作；默认循环、静态、只受入住等条件驱动的动作没有专门点击动作时写 `null`。事件键固定为 `click-motion`，action-id 必须匹配 `^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$`。写进 §B 的 `META` 字面量（在 `Object.freeze` 之前）；不要给已冻结的 `META` 赋值：

```js
export const META = Object.freeze({
  // ... 其余字段
  // 三选一，直接写在这个字面量里；Object.freeze 之后不能再给 META.events 赋值。
  // 默认写 null：没有专门响应点击的动作；省略 events 等同旧注册，运行时归一为 null。
  events: { 'click-motion': null },
  // events: { 'click-motion': 'launch-sequence' }, // 仅当有专门点击动作：在实例 actions 里提供同名插件
  // events: { 'click-motion': 'play-animation' },  // 仅当整段动作专供点击且可由 seek 驱动
});
```

`ModelMotionPlugin` 的形状：

```ts
type ModelEventMessage = {
  type: 'click-motion';
  phase: 'click' | 'pause';
  instanceId: string;
  assetId: string;
};
type ModelMotionPlugin = {
  click(event: ModelEventMessage): void;
  pause(event: ModelEventMessage): void;
  tick?(deltaSeconds: number): void;
};
```

规则：

- `play-animation` 是内建动作，不需要写 `actions`；仅用于明确专供点击、且整段动作可由实例的 `seek` / `cycleSeconds` 驱动的模型。默认环境循环不要登记成点击动作。
- 自定义动作（例如 `launch-sequence`）仅适用于专属点击动作，必须在 `createModel()` 返回的**同一实例**上声明 `actions`；宿主按 `META.events['click-motion']` 查 `actions[ID]`，查不到即 `null`。一个模型同时有独立动作和环境循环时，只登记专门的点击动作，不把默认循环包装成点击动作。
- 插件不必只驱动时间线：`click(event)` / `pause(event)` 可以直接调用本实例的业务方法（例如 `instance.openDoor()`）；只有复用既有时间线时才闭包到本实例的 `seek`，都不能驱动另一个实例或全局时钟。首次 `click` 从 0 开始，之后续播；`pause` 保持帧；`tick(dt)` 可选，由 host 驱动，按 `cycleSeconds` 回绕。
- 省略 `events`、`events: null`、`events: {}`、`events['click-motion'] = null` 都合法：运行时注册 `null`，点击仍通知小镇，但不驱动动画；`null` 不代表静态，默认循环、静态或入住驱动都可能为 `null`。`tick`/`cycleSeconds` 只说明时间线推进，不说明触发条件。对自定义 action-id，省略 `actions`、`actions: {}` 或查不到同名插件同样只是缺失，注册 `null`，不报 issue。显式 `play-animation` 只看实例的 `seek` / `cycleSeconds` 是否有效，与 `actions` 字段无关；**不要用 `seek` 是否存在来猜测事件**。
- **只报告显式非法**：`selfCheck` 对上面这些可选缺失不产生 issue，也不加 warnings；只有真正非法的形状和动作值才报错——`events` 不是对象或含 `click-motion` 以外的键、绑定值破坏 kebab-case 形状（大小写、下划线、非字符串等）、`actions` 不是对象、插件缺 `click` / `pause` 或 `tick` 不是函数。合法 kebab-case 的绑定即使拼写有误、查不到同名插件，也只算上面的缺失，不是非法 `actions[id]`。
- 一个实例只绑定一个点击插件；不要依赖插件处理器与订阅监听器的相对调用顺序。

```js
// createModel() 内：仅当 launch-sequence 专门响应点击时声明 actions，并闭包到同一实例。
function createModel() {
  let instance;
  const actions = {
    'launch-sequence': seekMotion((t) => instance.seek(t), cycleSeconds),
  };
  instance = { object, cycleSeconds, /* ... */ seek, actions };
  return instance;
}
```

---

## §C 内联工具（原样复制，可在后面追加自己的函数）

```js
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
function instanceCanvas(w, h, { repeat = false, fallback = [255, 255, 255, 255] } = {}) {
  const canvas = typeof document === 'undefined' ? null : document.createElement('canvas');
  if (canvas) { canvas.width = w; canvas.height = h; }
  const context = canvas?.getContext('2d');
  const texture = context ? new THREE.CanvasTexture(canvas)
    : new THREE.DataTexture(new Uint8Array(fallback), 1, 1);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  if (repeat) texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.needsUpdate = true;
  return {
    texture,
    redraw(draw) {
      if (!context) return;
      context.clearRect(0, 0, w, h);
      draw(context, w, h);
      texture.needsUpdate = true;
    },
  };
}
function canvasTex(key, w, h, draw, options = {}) {
  let texture = SHARED.tex.get(key);
  if (!texture) {
    const surface = instanceCanvas(w, h, options);
    surface.redraw(draw);
    texture = surface.texture;
    SHARED.tex.set(key, texture);
  }
  return texture;
}

// Call once per instance. Register only instance-owned resources with own().
function modelLifetime(root) {
  const owned = new Set();
  let disposed = false;
  LIVE++;
  return {
    own(resource) { owned.add(resource); return resource; },
    mergeStatic(group) {
      const geometries = mergeStatic(group);
      geometries.forEach(geometry => owned.add(geometry));
      return geometries;
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      root.removeFromParent();
      root.traverse(node => {
        if (node.isInstancedMesh || node.isLight && typeof node.dispose === 'function') owned.add(node);
      });
      root.clear();
      owned.forEach(resource => resource.dispose());
      owned.clear();
      if (--LIVE === 0) releaseShared();
    },
  };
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
```

---

## §D selfCheck（原样复制）

```js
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
```

---

## 建模与运行约束

- 主角靠轮廓、体块层次、结构与识别特征成立。用车床、挤出、圆角体、放样等适合的程序几何。小图仍能辨认用途，近看能读得出支撑、连接和功能。活动件有用途时写节拍与交接点，绝对秒重算姿态，连续运动可用 `rampTravel`，联动可用 `rodBetween`。静态场景仍保留完整实例接口，`seek` 更新 `time`，姿态固定，扫掠结果可为 `null`。
- 地块整体在 XZ 场界内，地坪为 0 m；活动件至少退界 0.4 m，并给南侧主入口留净宽 ≥3.6 m。需要接路的入口落在南边线。园区大小按 4 m/格逐轴向上取整，长边 ≤20 格、短边 ≤14 格、面积 ≤260 格。零自带人物，不嵌角色几何、贴片、骨骼和动作。
- 用 §A.1 的默认色材角色，题面需要额外颜色时以有来由的 `SCENE_COLORS` 记录。颜色与分层服务于剪影、材质和用途；贴花、灯型和近景小件按可读性和题面选择。先实例化重复件，再在永久静止且无需单独选取/命名的子组内 `mergeStatic`。预算报告三角形和绘制数，元数据中以正整数保守估计，可按实测上浮约 20%，仍须符合宿主限制。
- 只共享不可变几何、材质与贴图，缓存键覆盖构造参数。每个 `createModel` 持有自己的节点、时钟、动作闭包、局部灯和需改变的材质或纹理。使用 §C 的 `canvasTex` 或 `instanceCanvas` 使浏览器维持程序贴图、裸 Node 用明确的 RGBA 降级创建同一套网格。动态像素或 UV 使用实例私有纹理，`const surface = instanceCanvas(w, h)` 后用 `life.own(surface.texture)` 和 `surface.redraw(draw)`。变昼夜的材质同样由 `life.own` 管理，缓存材质保持共享且不可变。点光和聚光合计至多 8 盏，白天强度为 0。若夜间状态参与动画，`setNight` 后按当前 `time` 重算。
- `seek(t)` 按秒夹到 `[0, cycleSeconds]`；同样的 t 与昼夜状态得到同样的画面，首尾闭合。只在最外层运动节点上标 `userData.moving`。检查器按步长采样到终点；小于采样间隔的动作或净空变化要加密验证。
- `dispose()` 可重复调用。首次释放从父节点摘下根组，释放自有几何（含 `mergeStatic` 返回值）、材质、贴图、局部灯阴影资源和实例缓冲（`InstancedMesh.dispose()`）；`LIVE` 加减配对，存活数为 0 时 `releaseShared()`。卸载一个实例后验证另一个仍能渲染与切换。

## 交付与验证

- **作者自检**交 Brief（事实、推定、冲突与取舍）、完整 `<META.id>.js`、动作 ID 或 `null` 及触发依据、§D 结果、实渲染及相机/视口/时间/昼夜状态。将 `selfCheck` 用在未放置的米制实例上，它会停在白天参考帧；另查真实开口、支撑、同一时刻画面与双实例生命周期。没有执行条件时写明未运行的检查。外观提交可见证据与待修差距，由独立评审判定。
- **独立外观评审**用原始输入和可重播版本，按 Brief 判断缩略图识别、主次比例、真实构造、功能可读性和材质表现。参考图并排要保存原图与截图的尺寸、比例、裁窗和同名点；无图时按 Brief 的功能、轮廓、识别条件评审。保留可观察差异和复验结果。
- **维护者试装**在隔离游戏环境用实际 Three.js、当前地图与宿主 profile。预检格数、接路、旋转、占用与高度，核对 ID 唯一、草稿登记字段和入口映射。以薄适配器接入真实加载分发，保留实例 API、原样转发 `actions`，登记归一化 `events`。环境循环要试跑越过一个周期。若宿主传入累计秒数，由适配层按周期换算为相位，模型仍按 `[0, cycleSeconds]` 采样。验证镇内装配、昼夜/动作、退出和再进入。商品图、管理员审核和发布由维护者按游戏流程单独处理。预览若使用 `createScene` 等包装入口、全局光和渲染器，它们只留在预览外壳。

## 离线复跑

1. 解压到工作目录。Node 22+，包内有 Three.js 0.186.1 的所需模块。从 `model-starter.js` 另存 `my-model.js`，改 META、几何和状态。若 kit 单独设为只读，作者工作根目录需要三依赖，例如 `ln -s kit/node_modules node_modules`。给 JS 保留 ESM 上下文。
2. 运行 `node check.mjs ./my-model.js`。它实跑裸 Node 创建与 `selfCheck`，独立测登记预算、采样状态和双实例卸载。看 JSON 的 `hard` 与 `review`。预算按整件模型可见主通道提交估算，覆盖参考与离散采样的昼夜峰值。宿主剔除、阴影及透明额外通道另计。画面是否过关由实渲染判定。
3. 在包目录执行 `python3 -m http.server 8000 --bind 127.0.0.1`，访问 `http://127.0.0.1:8000/preview.html?model=./my-model.js`。在预览设置选原始参考图，修改主视机位 JSON，锁定后保存关键帧。运行浏览器检查，再从多角度读图。有 Playwright 和 Chrome 时可执行 `CHROME_PATH=/path/to/chrome node check.mjs ./my-model.js --browser --camera camera.json --output views`。`--camera` 可省，`PLAYWRIGHT_MODULE` 可指向预装的 Playwright ESM 入口。只需普通本地浏览器时用网页按钮。独立预览使用包内成像，镇内 profile 与装配由维护者复验。
4. 用 `--use use.json` 查用途与承托。从 `use.example.json` 改自己的 XYZ、实际用途和状态。路线点是脚底高度。把地块边入口、门后开放区、桥或坡的接续落点连起来，侧转按真实走线写 waypoint。需要接路的那一段填 `entranceId`，从登记点或向内最多 0.05 m 起测。填实际需求的连续宽、高、可接受台阶、`seconds` 与 `night`。未知的接续或未测状态写 `status: "unknown"` 和原因。装饰、静态或无通路任务按题面注明 `not-applicable`。明确关闭的门只在确实开放的状态下测跨门路径，或把路径终点选在可使用的门前区域并据实说明。透明表面参与探针。
5. 承托证据选择穿过上下两个命名实体的垂直剖线。填 `above`、`below` 部件名或检查器输出的路径、`at`、上下搜索距离和容许缝隙，复查两个命中点与剖面同一位置。记录未找到的表面。老 `--probes` 可定位任意单线，只能说明那条线的结果。用途检查每约 0.15 m 采样脚底、宽度带和头顶，报告命中、未覆盖的脚点和测试状态。净宽与净高是该路径的样本结果，连续人体扫掠、地图接路和结构承载另验。
6. 有动作按需加 `--expect-motion`，把所有循环绘制通道按 `time % cycleSeconds` 统一求相位，浏览器真实像素与 Canvas 源分别读回。查看锁机位的 `cycle-end`、`seam-before`、`seam-after`，同时核对中段确有变化。程序新建的几何（包括线框）用 `life.own()` 管理；静态合批优先用 `life.mergeStatic(group)` 自动登记生成的几何。缓存几何归共享，最后一份实例释放时处理。报告未采到的纹理状态或未运行的浏览器。

### 核对题面要求的路线

题面或维护者先确认必要起点、关键过渡和可使用的目的地。将它们按实际经过顺序写入 `required.json`，与作者的 `use.json` 一起运行。用 `required.example.json` 看格式。每个 `checkpoint` 给脚底 XYZ 和可选 `radius`（默认 0.25 m），路线给所需 `width`、`height`，面向动态开闭时给 `seconds` 或 `night`。若许可从侧面落地，可将侧转与落点作为要求的一部分。若允许一条路线止于门前，将门前作为目的地。用途待澄清写 `status: "unknown"` 与原因。无公共通路时由题面或维护者确认 `not-applicable`。

```sh
node check.mjs ./my-model.js --use use.json --required required.json --browser
```

在 `measurements.requiredUse` 复查同一条实测路线的有序点、脚底范围、宽高和状态。缺文件、缺终点、证据太窄或开闭状态不同都留作待核。作者若声明门关闭，门前段的局部测量仍可留存，跨门要求仍按原题面核对。覆盖完整时继续查看几何结果和命中点。该检查先匹配声明的脚底折线，再用同一顺序的实际地面命中确认高度和位置；完整通行和实际地图接路由维护者复验。

### 首交后自主复验

独立首交保存 JS、锁定相机、用途声明、检查 JSON 和主视图。返工开始先跑一遍同样的命令，浏览器检查输出保存整份，定位优先顺序：

1. `hard` 先修，再处理 `work` 里与承诺用途或关键画面直接相关的 `check-model`。点击/注册状态、门与接续、实体接触、循环和资源先于花色与装饰。修对应模型构件或声明的可用状态。用相同用途探针与相机复跑；明确未知和缺证据。
2. 从锁机位并排里选最影响识别的一处具体差距，记实际部位与原因。回到几何、UV、纹理或材质做修正，再拍同一帧；保留前后两张图与结论。关键问题仍存在时留作交付事项。
3. 用同一条命令加 `--before submission-1/check.json` 输出首交/当前的模型摘要以及硬项、待修项和未证实项。核对 `sameEvidence`。如果覆盖条件改变，先按现有证据重跑首交再比较。旧报告只保留历史。交付说明记读到了哪条反馈、改了哪个部件、用哪个新报告和同机位帧证实。

**← 在这一行后面写你的场景需求**
