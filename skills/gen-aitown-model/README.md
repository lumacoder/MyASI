# gen-aitown-model

v2.5。写一个自包含的 ES Module，调用 `createModel()` 返回 AITown 可用的模型。交付从 `model-starter.js` 复制一份并改场景段；只有正文时，把 §A、§C、§D 内联进生成文件。交付 JS 只依赖 `three@0.186`。文件必须完整可运行。默认风格见 §A.1。场景的布局、构造、图案和叙事由输入决定。

规格保持 `aitown-model/1`。`seek(t)` 在同一绝对秒和同一昼夜状态下得到同一画面。`click-motion` 只登记专门响应点击才开始或续播的动作，新模型默认 `null`。

主入口见 [SKILL.md](SKILL.md)。作者自检、独立外观评审和维护者试装见「交付与验证」；本目录的命令对应「离线复跑」。

## 何时使用

- 要一个可接入 AITown 宿主的园区模型模块，导出 `AITOWN`、`META`、`createModel`、`selfCheck`、`liveModels`。
- 输入可以是文字、单图或尺寸板。先写识别清单，锁机位验证体块，再按真实画面修改表面。
- 要用最小骨架、离线 Node/WebGL 检查，或用维护者确认的路线要求核对作者实测。

## 随包试用

本目录提供 `model-starter.js`、`check.mjs`（以及 `checks.js`、`use-evidence.js`）、`preview.html`、`use.example.json` 和 `required.example.json`。正式作品从骨架另存后按自己的 Brief 修改。

需要 Node 22 或更新版本。仓库不提交 `node_modules` 或 Three.js 构建。在本目录执行 `npm install` 安装 `three@0.186.1`：

```sh
npm install --no-audit --no-fund
npm test
python3 -m http.server 8000 --bind 127.0.0.1
```

`npm test` 运行：

```sh
node check.mjs ./model-starter.js --use use.example.json --required required.example.json
```

这是 Node 路径，不加 `--browser`。然后打开 `http://127.0.0.1:8000/preview.html`（默认加载 `./model-starter.js`；自有文件用 `?model=./my-model.js`）。在预览设置中选择原始参考图、修改主视机位 JSON，锁定后保存关键帧，并用「运行浏览器检查」。import map 指向安装后的 `node_modules/three`。独立预览的灯与相机记在外壳里；镇内试装另做。

自有模型按「离线复跑」从 `model-starter.js` 另存，例如 `my-model.js`，再执行 `node check.mjs ./my-model.js`。用途与承托按 `use.example.json` 改成自己的 XYZ、实际用途和状态，保存为 `use.json` 后加上 `--use use.json`。路线点是脚底高度。题面或维护者确认的必要起点、关键过渡和目的地按 `required.example.json` 写成 `required.json`，与作者实测一起核对：

```sh
node check.mjs ./my-model.js --use use.json --required required.json
```

在 `measurements.requiredUse` 复查同一条实测路线的有序点、脚底范围、宽高和状态。缺文件、缺终点、证据太窄或开闭状态不同都留作待核。需要真实像素时再加 `--browser`（本机 Chrome）；`npm test` 不要求显示器。

## 版本

`2.5.0`（2026-11-30）。版本说明见 [SKILL.md](SKILL.md) 的「版本说明」和 [CHANGELOG.md](CHANGELOG.md)。
