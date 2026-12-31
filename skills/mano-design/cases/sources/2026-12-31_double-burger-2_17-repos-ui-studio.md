# 来源：double_burger_2 的 17 仓 UI 工作室清单

- 帖子：https://x.com/double_burger_2/status/2127367679514394754
- 快照：2026-12-31（Asia/Shanghai）
- 核实范围：仅 GitHub API 仓库元数据（stars / license / pushed_at）与 README / LICENSE；未安装运行，功能未实测。

## 已有（7，不重复添加）

| 仓库 | 说明 |
| --- | --- |
| nextlevelbuilder/ui-ux-pro-max-skill | 已在目录；风格/配色/字体候选 |
| Leonxlnx/taste-skill | 已在目录；浏览器终检与方向 |
| pbakaus/impeccable | 已在目录；反 AI 味检测 |
| emilkowalski/skills | 已在目录；动效参数与编排 |
| shadcn-ui/ui | 已在目录；正确组件来源 |
| radix-ui/primitives | 已在目录；无障碍原语 |
| microsoft/playwright | 已在目录；渲染验证 |

## 新增（10）

| 仓库 | cases id | 借什么 | pick |
| --- | --- | --- | --- |
| tailwindlabs/tailwindcss | mano-tailwindlabs-tailwindcss | 工具类样式与 token 落地 | true |
| lucide-icons/lucide | mano-lucide-icons-lucide | 功能图标（反 emoji 当图标）；license 标 ISC + Feather MIT 部分 | true |
| motiondivision/motion | mano-motiondivision-motion | Web 弹簧物理与布局过渡 | true |
| magicuidesign/magicui | mano-magicuidesign-magicui | 展示动效组件；警惕光束/发光/跑马灯堆砌 | false |
| floating-ui/floating-ui | mano-floating-ui-floating-ui | 浮层防溢出 flip/shift | true |
| emilkowalski/sonner | mano-emilkowalski-sonner | 堆叠式轻提示 Toast | true |
| clauderic/dnd-kit | mano-clauderic-dnd-kit | 可键盘拖拽排序 | true |
| recharts/recharts | mano-recharts-recharts | 后台交互图表 | true |
| storybookjs/storybook | mano-storybookjs-storybook | 组件多状态隔离验收思路 | true |
| penpot/penpot | mano-penpot-penpot | reference：开源原型与 Design Tokens 导出（MPL-2.0，不嵌入源码） | false |

## 落地位置（方法论只原创改写）

- 组件多状态隔离验收、浮层防溢出与轻提示克制 → `capabilities/interactive-ui.md` §7 + `references/interactive-verify.md`
- **不**新增 capability 文件、**不**新增静态 lint、**不**改 `theme.py` / 0b 五轴 / `SKILL.md` description
