# gen-aitown-model

v2.2。写一个自包含的 ES Module，调用 `createModel()` 返回 AITown 可用的动画园区模型。只依赖 `three@0.186`。§A 的 `AITOWN`、§C 的内联工具和 §D 的 `selfCheck` 原样复制进生成的文件；代码引用参数名，不另写魔法数字。文件必须完整可运行。默认风格见 §A.1。场景的布局、构造、图案和叙事由输入决定。

规格保持 `aitown-model/1`。`seek(t)` 在同一绝对秒和同一昼夜状态下得到同一画面。`click-motion` 只登记专门响应点击才开始或续播的动作，新模型默认 `null`。夜景与静态场景按实例私有口径检查。

主入口见 [SKILL.md](SKILL.md)。

## 何时使用

- 要一个可接入 AITown 宿主的园区模型模块，导出 `AITOWN`、`META`、`createModel`、`selfCheck`、`liveModels`。
- 输入可以是文字、单图或尺寸板。先写 Brief，再按真实结构和浏览器画面逐阶段验证。

## 随包试用

本目录带有风向庭样件，用来验证接口和独立渲染。正式作品按自己的 Brief 交付。生成新模型时保留 §A、§C、§D，替换样件里的场景主体。

需要 Node 22 或更新版本。Three.js 0.186.1 由 npm 安装，或从已有依赖复制到 `node_modules/three`。在本目录执行：

```sh
npm install --no-audit --no-fund
npm test
python3 -m http.server 8000 --bind 127.0.0.1
```

`npm test` 运行 `smoke.mjs`。然后打开 `http://127.0.0.1:8000/preview.html`，试切同一秒的昼夜，并把时间拖到开头、末尾以及已经看过的时刻。浏览器 import map 指向本目录里的 Three.js（包括 `three.core.js` 和 addons）。独立预览的灯与相机记在外壳里；镇内试装另做。

## 版本

`2.2.0`（2026-11-30）。版本说明见 [SKILL.md](SKILL.md) 的「版本说明」和 [CHANGELOG.md](CHANGELOG.md)。
