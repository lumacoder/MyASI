# CHANGELOG — gen-aitown-model

## 2.2.0 — 2026-11-30

- v2.2：从文字、单图或尺寸板起步，按真实结构和浏览器画面逐阶段验证。更新实例私有夜景与静态场景的检查口径，保留 `aitown-model/1` 接口和旧事件兼容；附独立试载样件（`wind-court-sample.js`、`package.json`、`smoke.mjs`、`preview.html`）。
- v2.1：收紧 `click-motion` 判定，只登记专门响应点击才开始或续播的动作；新模型默认 `null`；`launch-sequence` 仅作专属点击动作示例，`play-animation` 仅用于明确专供点击且可由整段 `seek` 驱动的动作；修正 `null` 注释。
- v2：新增模型点击事件 `click-motion`，写入 `META.events`、`TownModel.actions`、`selfCheck` 校验与交付检查；统一 action-id，兼容 `null` 与遗漏；外部适配器必须转发 `actions`。

## 0.1.0 — 2026-11-27

- 首版：AITown 模型模块生成 skill（SKILL.md 461 行）。
- 内容：§A 规范参数（`AITOWN` 常量）、§B 导出接口（`AITOWN` / `META` / `createModel` / `selfCheck` / `liveModels`）、§C 内联工具、§D 自检、建模要求与输出顺序。
- 规格来源：与 2026-11-27 卫星发射中心（`satellite-launch-center`）实测同一套约定，并沉淀了那次构建的三条硬规则：`userData.moving` 只标最顶层运动祖先（§建模要求 8）、动态材质不得用共享 `toyMat`（规则 9）、`budgetEstimate` 往高估 20%（规则 10）。
- 与 `town-model-gen`（静态模型 JSON）互补，不重复；与 `mano-3dmodel-gen`（通用 Web 3D 工作流）分工：本 skill 只负责符合 AITown 宿主约定的模型模块。
