# 动效编排 · 单时钟 · 可 seek 渲染

> 配套 `capabilities/interactive-ui.md` §5–6。
> **产品 UI 微交互**仍用 `rules/interaction.md`（约 150–300ms）与 `capabilities/motion-and-3d.md` §5。
> 本文件覆盖：**演示节拍、物件展开、光标引导、确定性导出、清晰度与透明、合集网格安全区**。

## 1 演示 / Showcase 编排时长（起点）

一拍一个主运动；辅动只解释方向、接触、层级或完成；结果落定再开下一拍。

| 运动 | 起点时长 | 行为 |
|---|---:|---|
| 按下响应 | 90–150 ms | 局部小压缩，锚在接触点 |
| 图标 / 色反馈 | 160–240 ms | 连续插值，无闪一下 |
| 标签替换（滚字） | 240–280 ms | 旧标上移，新标自下进入 |
| Hover 高亮 | 200–320 ms | 从当前位置平滑改目标 |
| Tab / 面板切换 | 350–550 ms | 共享锚点，行程克制 |
| 物件展开 / 重组 | 480–780 ms | 保住物理连接与边对齐 |
| 光标行程 | 350–800 ms | 随距离与目的缩放 |
| 阅读停顿 | 0.8–2.5 s | 决策、长文、呼吸周期可加长 |

缓动起点：自信落定 `cubic-bezier(.22,.8,.2,1)`；局部替换 `cubic-bezier(.4,0,.2,1)`；光标行程加减速平滑。过冲少用——橡皮感先删过冲；嫌慢先砍空档，再提播放速度。

## 2 局部滚字

量两侧字符串；裁到标签盒（含上下延）；预留稳定宽；**一个** progress 驱动两条基线；按钮、邻接图标、卡片、屏幕保持静止。多行则每行自有遮罩。

```js
function rollLabel(ctx, box, oldText, newText, progress) {
  const { x, y, width, height } = box;
  const t = Math.max(0, Math.min(1, progress));
  const p = t * t * (3 - 2 * t);
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, width, height);
  ctx.clip();
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const base = y + height / 2;
  ctx.fillText(oldText, x + width / 2, base - p * height);
  ctx.fillText(newText, x + width / 2, base + (1 - p) * height);
  ctx.restore();
}
```

只改数值时不要滚所有辅助标签。改数字时保住分隔符与单位。长标题先量最宽本地化串再定字号。

## 3 脚本光标（自动演示）

1. 从上一动作附近出发；布局与字体落定后瞄准真实可点边界。
2. 视口坐标转场景坐标只做一次。轴对齐 canvas：`(clientX - rect.left) * logicalW / rect.width`（Y 同理）。旋转 / 嵌套变换用逆合成矩阵。
3. 浅弧线；近目标弧更浅；减速入靶，接触前短停。
4. 锚在指针 tip：平移到接触点，局部缩放 / 旋转，相对热点绘制。对整段平移做 scale 会造成跳变。
5. 接触帧触发状态变化。拖拽时指针与物件采同一路径；唱片 / 拨盘跨 ±π 解包角差。
6. 点击后移开重要文字；长停顿藏脚本光标；网格内演示错峰，避免六支光标同时抢注意。
7. 真实输入立刻停相关脚本演示，其他控件不动。演示**禁止**自动提交真表单、发邀请或下单。

## 4 单时钟与 renderAt 合同

内容、几何、交互状态、运动、绘制分开。表面稳定 ID；布局逻辑单位；动画用**秒**求值。网格与单体共用场景函数。

- 活 App：语义 HTML / SVG。确定性导出：单可见 canvas 直绘；勿 iframe 嵌控件；勿录屏、多时钟、seek 不到的纯 CSS 过渡。
- `renderAt(seconds, target?)` 在就绪后**同步**画完；不得要求渲染器再等一帧才看到该时间戳。
- 预览可用墙钟；渲染路径禁止 `performance.now` / `Date.now` / `requestAnimationFrame` / `setTimeout` / 未种子随机 / 依赖上一帧。
- 弹簧解析求值或自已知初态预计算定步样本；粒子按稳定物件 ID 播种；回seek 必须同帧同像素。
- 无缝循环：先规划回程；终姿与初姿、方向、速度对齐；仅靠时间戳取模不够。
- DOM 原型要导出时：录几何 / 遮罩 / 路径 / 文字 / 变换，再重建为绘制指令；保真字体度量与原素材；勿每帧存整屏截图。
- 未实测的第三方编码器不要声称已测；写明验证覆盖浏览器播放、渲染接口，还是实际编码文件。

### 脚手架（按简报改宽高 / 时长；全局名可自定）

```js
const width = 1440, height = 1080, fps = 60, duration = 30;
const count = Math.round(duration * fps);
const canvas = document.querySelector("#scene");
let exporting = false, origin = null, assets;

function paint(frame, target) {
  const g = target.getContext("2d");
  g.save();
  try {
    g.resetTransform();
    g.clearRect(0, 0, target.width, target.height);
    const s = Math.min(target.width / width, target.height / height);
    g.setTransform(s, 0, 0, s,
      (target.width - width * s) / 2,
      (target.height - height * s) / 2);
    drawScene(g, frame / fps, assets);
  } finally {
    g.restore();
  }
}

function preview(now) {
  if (exporting) return;
  if (origin === null) origin = now;
  const frame = Math.floor((now - origin) * fps / 1000) % count;
  paint(frame, canvas);
  requestAnimationFrame(preview);
}

function renderAt(seconds, target = canvas) {
  exporting = true;
  target = target || canvas;
  if (target === canvas) {
    if (canvas.width !== width) canvas.width = width;
    if (canvas.height !== height) canvas.height = height;
  }
  const frame = Math.round(Math.max(0, seconds) * fps) % count;
  paint(frame, target);
  return target;
}

const ready = (async () => {
  assets = await loadAssets();
  await document.fonts.ready;
  requestAnimationFrame(preview);
})();

window.__manoMotion = { width, height, duration, fps, ready, renderAt };
```

- 预览 CSS 尺寸跟可用视口、保比例；backing store = 圆整 CSS 界 × `devicePixelRatio`；resize / zoom / 换屏再算；**禁止**每帧改 canvas 尺寸。
- 导出前 `await …ready`；显式加载每个字重并 decode 每张图；缺素材要报；能回退则回退。
- 离线第 `n` 帧：`renderAt(n / fps, target)`。30s@60fps 用帧 0…1799，勿编码重复端点；编码器输入帧率对齐时间线。

## 5 锐利边缘与透明

**在目标分辨率绘制。** 1440 包装救不回 480 源丢掉的细节。矢量路径与活文字保留到最终绘制；放大截图再锐化找不回细节。

1. 已加载字体在目标变换下画字；基线、量宽、数字间距、行裁一致。
2. 路径直接缩放；必须栅格时按最大投影尺寸（含动画缩放与设备倍率）decode；100% 查图标细节与肖像边。
3. 避免双重缩放、已栅格 canvas 上的分数 CSS 变换、卡片祖先上的 filter blur。静止发丝线对齐设备像素；运动物件可连续走。
4. 阴影、偏移、描边与缩放一致；每次 clip / 局部变换成对 save/restore；清屏前复位单位变换。
5. 透明：去掉页底、包装底、canvas 底色、硬编码圆角遮罩与不透明上下文；卡片实体面可实。票根齿孔用真挖空。
6. 在白底、深灰、棋盘上查 alpha；查角、缝、移动阴影、扩张边。仅白标签页不能证明透明。
7. 常规 H.264 MP4 无 alpha：HTML 保持透明；透明视频另约定带 alpha 编码或 PNG 序列；标准 MP4 说明垫色。

## 6 合集布局与裁切

按请求尺寸。六控件合集的常见默认：六张 1440×1440 单体 + 一张 1440×1080 三列两行网格；60fps、30s 循环（简报可改）。新项目按时长服务故事。

- 对所有可见态求并集：开菜单、抽屉行程、通话格、tooltip、过冲、阴影、光标 tip；采样动画中段而不只端点。
- 外安全区与一致 gutter：单体可从短边 5–8% 起，再按光学重量微调。矮横卡旁高大菜单仍要可读。
- 用 `min(availW / boundsW, availH / boundsH)` 一次拟合最大包络；按真实最小坐标居中；交互全程锁该缩放，勿面板一开就整场缩小。
- 拟合后文案不可读 → 改组件布局（局部 sheet / 内滚代替探出下拉）。
- 网格内保留各控件内部节拍，共享时钟合成；勿裁合图来「造」单体。
- 用户指定画布比时，预览透明 letterbox；勿让视口包装悄悄改导出构图。
