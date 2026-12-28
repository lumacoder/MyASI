# 网页设计能力增强：10 仓融合取舍（2026-12-28）

来源帖：https://x.com/wuyi_ai/status/2137057890007663060  
调研摘要已随任务提供；本文件记录并入 `mano-design` 时的取舍。

## 收下什么
- **三层去 AI 味**（视觉 / 结构 / 概念）+ 过度纠正型 + 修复顺序概念→结构→视觉；生成前五轴简报；审计允许「不是 slop」与杠杆最大改动（design-anti-slop 方法论，无 LICENSE → 只借思路、原创重写）。
- **布局节奏**：表面层级阶梯、区块留白、空洞检查、`overflow-x: clip`、`minmax(0,1fr)`（no-slop-design / taste-skill / hallmark）。
- **分场景**：落地页按访客任务解剖与首屏三秒（hallmark / taste-skill）；运营仪表盘默认值与禁用模式（no-slop-ui）；品牌事实协议与 R1–R4 / 锚点（hallmark / no-slop-design）；AI 产品组件放置（affectui，不绑定安装）。
- **交互**：blur 校验、提交不预禁用、改对清错、100ms 反馈、返回/撤销、轮播控制（ui-ux-pro-max）。
- **动效**：频率门禁、scale(0)、transform-origin、可中断、hover 门控、编排角色、错峰 30–80ms 合计 <300ms（emilkowalski/skills）；产品 UI 以 transform/opacity 为主。
- **自我审查**：双评估隔离、截图有效性 recapture、四词结论、核对轮、认知负荷、人格走查（impeccable / hallmark）。
- **机检**：lint `st.scale-from-zero`、`st.hover-no-fine-pointer`、`ly.overflow-x-hidden`、`st.paste-blocked`；rubric 结构/概念/表单/动效放置规则 + fixtures / rubric_cases。

## 不收 / 改写
- design-anti-slop：无 LICENSE 文件 → 不复制原文，只借判断。
- 点击区保持桌面 ≥24 / 移动 ≥44（不改 44/48）。
- 不吸收常驻 ambient 装饰循环；不吸收 no-slop-ui 紫粉调色板；Operate「禁用 transform」仅作倾向。
- 不照搬 hallmark 发牌/戳记工程、taste-skill gate 脚本、affectui 组件安装步骤。
- 区块数量 6–9 / ≥8 作参考区间，硬门槛仍是「每区块回答新问题」。
- 首屏分屏：默认反对；简报需要且图片够强时可成立并写进规格。
- 动效时长沿用既有 150–300ms 区间；加载指示沿用既有 150ms 阈值。
- 运营界面可用系统字体或单一无衬线，展示型页面选 Inter 需写理由；衬线字体需有理由。
- 多角色走查改用角色描述，不沿用外部人格名。

## 落到哪些文件
`references/{anti-slop-layers,layout-rhythm,landing-anatomy,dashboard-operate,brand-site,ai-product-components,motion-craft}.md`；`capabilities/{visual-design,ui-review,motion-and-3d}.md`；`rules/{interaction.md,rules.json}`；`scripts/ui_lint.py`、`scripts/visual_capture.py`；`rsi/rubric.md`；`visual/design-spec.template.md`；`cases/`；`tests/`；入口 `SKILL.md` / README / CHANGELOG。
