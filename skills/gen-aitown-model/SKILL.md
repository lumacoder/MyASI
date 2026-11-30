---
name: gen-aitown-model
description: 写一个自包含的 ES Module：调用 createModel() 返回 AITown 可用的动画园区模型；只依赖 three@0.186，原样复制 AITOWN、内联工具与 selfCheck；seek 为纯函数并过 selfCheck 门禁。含 v2 click-motion（专门响应点击才开始或续播，默认 null），以及 v2.2 从文字、单图或尺寸板按真实结构与浏览器画面逐阶段验证，并检查实例私有夜景与静态场景。
version: "2.2"
---
# gen-aitown-model

写一个自包含的 ES Module，调用 `createModel()` 返回 AITown 可用的动画园区模型。
只依赖 three@0.186；§A 的 `AITOWN` 常量和 §C 的工具函数**原样复制**进你的文件；代码中引用参数名，不另写魔法数字。
文件必须完整可运行，不能出现 `...`、`// 省略`、`TODO`。
默认风格见 §A.1。场景的布局、构造、图案和叙事由输入决定。

## 版本说明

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

1. **定范围。** 用几行 Brief 写主角、用途、场界、米制尺度和「入口 → 服务或作业位 → 离开」等功能关系。把确认条件、观察/推定、冲突分别列出。纯文字用用途、剪影和可指出的识别特征定义验收；单图标可见地标与遮挡，以门或构件等尺度线索估计背面与深度，记录可信范围；尺寸板把尺寸与对应视图和构件绑在一起，先核对单位、投影和净空。冲突时写保留的硬约束、让步和原因，未知项选择可逆假设。
2. **锁住主视，验证灰模。** 选能重复定位的同名地标（如台角、门槛、支脚、屋脊尖），先用全景锁相机类型、姿位、视野、画幅及裁窗。用顶视、侧背、剖切或隐藏遮挡层，按实际网格变换核对开口、支撑接触、连通地坪、通行净空与扫掠。必要时在已知高度面反投地标，记录与地块/净空同时可达的范围。
3. **按读图需要完成表面。** 灰模通过后，影响剪影、接触或通行的部分用真实几何；沿面识别的标记和图案用程序纹理或贴花；同角色的静态表面复用材质，动态发光、透明度或纹理变换独立持有。出现图案扭曲或遮挡歧义时，可在预览外壳临时用无光照色标隔离 UV、遮挡与照明，随后恢复正式材料。
4. **实渲染并回归。** 留灰模和着色关键帧。局部变更后，在原相机与原状态复查改动及已通过的地标、结构和画面。参考图以相同像素比例并排真实浏览器截图，局部用共同裁窗；量取有意义的同名点偏移、测量误差及约束残差。按当前 Brief 检查缩略图、侧背、同一绝对秒的昼夜；有动作时留关键连续帧或可重复播放的时间点，并测首尾、跳转和倒序。静态原图只提供可见状态，动作依据来自需求或另有时间信息的资料。

例｜风向庭从「路人能看懂风向并坐下等候」起步。主角取测风轮，入口、轮座、座沿作同名地标。顶视查入口到座区的净空，侧视查轮座贴地与叶片扫掠；叶片、支柱与座沿走几何，风向刻度走程序图案。缩略图应辨出测风轮，侧背能看见支柱与座沿，交付时写清哪些尺寸取自需求、哪些由作者设定。随包 `wind-court-sample.js` 示范小地块、程序图案与生命周期，可按题面换造型和表现手法。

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

## §A.1 默认主题｜浅薰衣草地坪与蓝白涂装

飞机物流园区提供冷色硬铺装、白色机身和蓝色涂装的基线。建筑工地提供暖沙、干湿混凝土和黄色机械的基线。默认以浅色哑光大面承托蓝白主体，再用材料本色区分用途。以下 HEX 均为源码中的 sRGB 基色。材质表采用参考实现的参数，模型属性采用制作与验收建议。

### 共用色板

| 角色 | sRGB | 用在什么地方 |
|---|---|---|
| `bg` / `ground` / `groundDeep` | `#DFE6FA` / `#D5DEF7` / `#C3CFF3` | 地块外背景 / 浅薰衣草地坪 / 边带与压深地块。背景由宿主负责 |
| `white` / `panel` / `shade` | `#F6F8FD` / `#E9EDF8` / `#C9D1EA` | 机身及白色壳面 / 浅板材 / 背板与底面 |
| `blue` / `roof` / `blueDeep` / `blueLight` | `#3166EA` / `#4A85F0` / `#2448C8` / `#8FB0F7` | 主品牌蓝 / 蓝色屋面 / 涂装阴面与框架 / 宽边和轮毂亮部 |
| `lane` / `bay`、`yellow` | `#FFFFFF` / `#F2B33A` | 白色车道线。黄色用于泊位线、安全边界和作业机械 |
| `orange` / `red` / `workLamp` | `#FF8A3D` / `#E5484D` / `#FBF1D4` | 少量路锥或提示 / 红色信号 / 暖白灯罩 |
| `navy` / `glass` / `tyre` / `chassis` | `#1A2440` / `#22304F` / `#1F2433` / `#2B3248` | 深蓝小件 / 驾驶窗 / 橡胶轮胎 / 底盘 |
| `green` / `greenDeep` / `trunk` | `#7FDAA0` / `#4FBF7D` / `#B08A6A` | 树冠亮面 / 树冠深部 / 树干。植物绿留给绿化 |

### 两个参考物的专用色

| 参考物 | 色彩角色 | sRGB | 用在什么地方 |
|---|---|---|---|
| 飞机物流园区 | `road` / `airsideServiceRoad` | `#E6EAF8` / `#CCD6F4` | 浅色机坪与装卸场 / 略深的服务车道 |
| 飞机物流园区 | `airsideWall` / `airsideWing` / `airsideSlat` | `#E8ECF7` / `#DCE2F3` / `#DFE4F2` | 微带蓝紫的货站墙 / 比机身暗一阶的机翼 / 卷帘与折板 |
| 飞机物流园区 | `airsideInterior` / `airsideInteriorDeep` / `airsideWindow` | `#D3D9EE` / `#BCC5E3` / `#9CB2EF` | 装卸门内壁 / 更深的内壁 / 机库和邻楼小窗 |
| 飞机物流园区 | `airsidePost` / `airsidePane` / `airsideSteel` | `#98A3C6` / `#EEF1FB` / `#C3CBE3` | 围栏立柱和横档 / 半透栏板 / 起落架杆件 |
| 飞机物流园区 | `teal` / `airsideTealLight` / `airsideTealDeep` | `#21B3A3` / `#8FDCD2` / `#178F83` | 可选 KESTREL 次涂装色。每区选主蓝或青色涂装，统一货站和设备的识别色 |
| 飞机物流园区 | `cardboard` / `airsidePallet` / `steel` | `#E3B07A` / `#C99A62` / `#A9B3CF` | 纸箱 / 托盘 / 地勤设备剪叉和液压杆 |
| 建筑工地 | `sand` / `sandCut` / `soil` / `sandLevel` / `soilDeep` | `#F2DFBA` / `#DBA06A` / `#E2B07C` / `#E8C096` / `#D39A62` | 未扰动地表 / 新挖切面 / 松土或坑底 / 压实面 / 深土块 |
| 建筑工地 | `concrete` / `concreteWet` / `siteBlock` | `#C6C1B8` / `#9A958D` / `#D8D3CA` | 干混凝土 / 湿混凝土 / 砌块 |
| 建筑工地 | `siteTimber` / `siteRebar` / `siteTrack` / `yellowDeep` | `#DCB27C` / `#3B4055` / `#2A2F40` / `#E0A02E` | 木垫块 / 钢筋 / 履带 / 铲斗与车斗内侧深黄 |

`wall`（`#7FA6F2`）可用来做浅蓝辅板。机场参考货站大墙用 `airsideWall`。工地围挡、值班房和模板沿用白板、蓝边与深色小件，土方和混凝土保留暖色材料本色。

### PBR 材质参数

`rough` 对应 Three.js `roughness`，`metal` 对应 `metalness`。普通实体使用 `MeshStandardMaterial`。标为漆面的角色使用 `MeshPhysicalMaterial`，`clearcoat = 0.35`，`clearcoatRoughness = 0.35`。表中未指定金属度的角色起始值为 `0`。

| 对象 | 参考值与默认用法 | 表面处理 |
|---|---|---|
| 机身、机翼、蓝色车身、黄色设备 | 机身 `rough 0.46`，机翼 `0.50`，蓝色车身 `0.48`，黄色设备 `0.50` | 漆面。白机身与略暗机翼分色，品牌漆集中在侧带、尾翼和设备外壳 |
| 货站外墙、蓝色屋顶、卷帘 | `rough 0.72 / 0.62 / 0.60` | 哑光。墙板用细筋和门洞做出结构节奏，屋面保持整块蓝色 |
| 机坪和服务路、土坡和松土 | 机坪与道面 `rough 0.95`，土坡与松土 `0.95–0.96` | 程序化色差跟随土层与坡面。标线为贴面，避免闪烁和投影 |
| 干、湿混凝土 | 干地板 `rough 0.90`，湿地板 `0.28`。设备内干料 `0.85`，湿料漆面 `0.30` | 湿料用深暖灰加窄高光，干后提亮且变哑。工地母版底板用湿度渐变，简版可用两个材质状态 |
| 装卸纸箱、木托盘和垫木、胶轮、履带 | `rough 0.82 / 0.85 / 0.82 / 0.80` | 都保留哑面。纸箱做折边，轮胎与轮毂分件 |
| 地勤液压杆、施工钢筋 | 液压杆 `rough 0.42, metal 0.25`。钢筋 `rough 0.55–0.60, metal 0.20` | 银灰杆件和暗钢网用受控反射。飞机起落架若用 `airsideSteel`，母版为 `rough 0.45, metal 0` |
| 机窗、车窗、建筑窗、半透栏板 | 机窗跟随机身漆面 `rough 0.46`，车窗漆面 `0.12–0.14`，货站深色采光窗 `0.16`，机库和邻楼浅色小窗 `0.40`，栏板 `0.30, opacity 0.55` | 机窗为机身涂装的一部分，车窗靠深色实体和反射。半透栏板关闭 `depthWrite` 和投影 |
| 地勤与施工设备的前灯、尾灯、警示灯 | 夜间发光强度 `0.22 / 0.35 / 0.90`。新模型白天默认 `0` | 暖白、红、琥珀分档。按夜间状态切换，白天保留灯罩基色 |

外部模型直接调用 `toyMat(AITOWN.palette.airsideWall, AITOWN.material.finish.airsideWall)`。工地湿浇筑面可用 `toyMat(AITOWN.palette.concreteWet, AITOWN.material.finish.slabWet)`。自定义材质只在部件需要独立变化时单独创建，例如浇筑过程中的湿度过渡。

### 模型属性与验收

- **色面**　建筑主视角按可见投影面积检查。浅色主体 ≥55%，品牌色 25–35%，深色 ≤10%，实际发光 ≤5%。每片建筑立面玻璃 ≤20%。这些是制作目标，场地土方、纸箱等保留材料本色。
- **比例与轮廓**　以 2.2 m 人行门建立尺度。关键道具可在真实尺寸基础上放大 1.3–1.5 倍，普通主体控制在 9 m 内，专用地标按单独 Brief 定高。新作业园区的设备圆角从最短边的 8–20% 取值，楼体从 1–4% 取值。主角做三层体块，拆成底盘或地脚、主壳体、功能附件。缩到 50 px 仍能辨认轮廓。
- **飞机物流**　用收分翼面、连续截面放样的机身、带轮毂起落架、货站开洞和卷帘给出结构。优先让镜头看清货舱、剪叉平台、挂斗或叉车与货站的交接。白色大面、黄色停位线和暖色货物各有用途。
- **建筑工地**　保留土面高差、深浅土层、钢筋网孔、白板蓝边模板和湿浇筑面。挖机或自卸车用圆角曲面壳、轮拱或多件履带、液压杆和带暗内面的铲斗，主件补格栅、踏板、把手与编号。让液压动作、料斗和物料落点在同一工序对上。
- **成像**　共用宿主的 `NeutralToneMapping`、PMREM 和接触阴影。以方位 38°、俯角 36°、垂直 FOV 28° 作为新模型初始验收机位。检查正午、夜间和交接近景。用几何、顶点色和 Canvas 贴花表述纹理，字标贴花关闭投影并用 `polygonOffset`。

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
- 只共享不可变几何、材质与贴图，缓存键覆盖构造参数。每个 `createModel` 持有自己的节点、时钟、动作闭包、局部灯和需改变的材质或纹理。新增的程序纹理按需在浏览器 DOM 中创建。使用独立贴图状态时须区分共享与自有的纹理副本。点光和聚光合计至多 8 盏，白天强度为 0。若夜间状态参与动画，`setNight` 后按当前 `time` 重算。
- `seek(t)` 按秒夹到 `[0, cycleSeconds]`；同样的 t 与昼夜状态得到同样的画面，首尾闭合。只在最外层运动节点上标 `userData.moving`。检查器按步长采样到终点；小于采样间隔的动作或净空变化要加密验证。
- `dispose()` 可重复调用。首次释放从父节点摘下根组，释放自有几何（含 `mergeStatic` 返回值）、材质、贴图、局部灯阴影资源和实例缓冲（`InstancedMesh.dispose()`）；`LIVE` 加减配对，存活数为 0 时 `releaseShared()`。卸载一个实例后验证另一个仍能渲染与切换。

## 交付与验证

- **作者自检**交 Brief（事实、推定、冲突与取舍）、完整 `<META.id>.js`、动作 ID 或 `null` 及触发依据、§D 结果、实渲染及相机/视口/时间/昼夜状态。将 `selfCheck` 用在未放置的米制实例上，它会停在白天参考帧；另查真实开口、支撑、同一时刻画面与双实例生命周期。没有执行条件时写明未运行的检查。外观提交可见证据与待修差距，由独立评审判定。
- **独立外观评审**用原始输入和可重播版本，按 Brief 判断缩略图识别、主次比例、真实构造、功能可读性和材质表现。参考图并排要保存原图与截图的尺寸、比例、裁窗和同名点；无图时按 Brief 的功能、轮廓、识别条件评审。保留可观察差异和复验结果。
- **维护者试装**在隔离游戏环境用实际 Three.js、当前地图与宿主 profile。预检格数、接路、旋转、占用与高度，核对 ID 唯一、草稿登记字段和入口映射。以薄适配器接入真实加载分发，保留实例 API、原样转发 `actions`，登记归一化 `events`。环境循环要试跑越过一个周期。若宿主传入累计秒数，由适配层按周期换算为相位，模型仍按 `[0, cycleSeconds]` 采样。验证镇内装配、昼夜/动作、退出和再进入。商品图、管理员审核和发布由维护者按游戏流程单独处理。预览若使用 `createScene` 等包装入口、全局光和渲染器，它们只留在预览外壳。

## 随包试用

完整公共包包含本正文、`wind-court-sample.js`、`package.json`、`smoke.mjs`、`preview.html`。可直接把正文交给生成者，给出需求及允许分享的附件。完整包便于无仓库环境跑样件。生成新模型时保留 §A、§C、§D，替换样件场景主体。样件用于验证接口和独立渲染，正式作品按自己的 Brief 交付。

把包内容解压到空目录。Node 22 或更新版，Three.js 0.186.1 由 npm 安装或从已有依赖复制到 `node_modules/three`。

```sh
npm install --no-audit --no-fund
npm test
python3 -m http.server 8000 --bind 127.0.0.1
```

打开 `http://127.0.0.1:8000/preview.html`，试切同一秒的昼夜，拖动时间到开头、末尾及已看过的时刻。浏览器 import map 指向包目录中的 Three.js（包括 `three.core.js` 和 addons）。独立预览的灯与相机记录在外壳，镇内另行试装。

---

**← 在这一行后面写你的场景需求**
