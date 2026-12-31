# 开源方案组合（Glue Code，不从零造）
快照 2026-11-15，网页设计补充项为 2026-12-28 / 设计工作室补充为 2026-12-31（Asia/Shanghai），GitHub API 核实元数据；未安装实测的标注为 reference/pattern。查询：`python3 scripts/query.py --pick --limit 0`。

## 推荐组合（18 个核心）
| 环节 | 方案 | 怎么接 | 许可 |
|---|---|---|---|
| 正确组件 | shadcn-ui/ui + radix-ui/primitives | 选型规则的「正确组件」直接映射到 Switch/Tabs/ToggleGroup/AlertDialog/Combobox | MIT |
| 配色 | adobe/leonardo | 按目标对比度生成色阶，修 co.low-contrast | Apache-2.0 |
| 风格起点 | nextlevelbuilder/ui-ux-pro-max-skill | 无设计系统时检索风格/配色/字体候选，再过本 skill 规则；表单与导航规范已并入 `rules/interaction.md` | MIT |
| 交互规范 | vercel-labs/web-interface-guidelines | 状态、表单、焦点、动效规则来源 | MIT |
| 反 AI 味检测 | pbakaus/impeccable | `npx impeccable detect --json` 作为第二检测器，结果按 rule 合并 | Apache-2.0 |
| 门禁分层 | Nutlope/hallmark | Floor/Reflex/Finish → critical/major/minor | MIT |
| 浏览器终检 | Leonxlnx/taste-skill | 「先定方向、浏览器验收」流程；区块节奏参考 | MIT |
| 三层去 AI 味 | prathameshagrawal/design-anti-slop | 概念→结构→视觉与五轴简报，已改写入 `references/anti-slop-layers.md` | 无 license，仅借思路 |
| 表达强度与层级 | agshinrajabov/no-slop-design | R1–R4、视觉锚点、表面层级阶梯、过度纠正 | MIT |
| 运营仪表盘 | LeoStehlik/no-slop-ui | 克制默认值与禁用模式 → `references/dashboard-operate.md` | MIT |
| AI 产品组件 | flohoeller/affectui | 等待态、审批、一区一动效 → `references/ai-product-components.md`，不安装组件库 | MIT |
| 动效打磨 | emilkowalski/skills | 频率门禁、缓动曲线、编排角色 → `references/motion-craft.md` | MIT |
| 被动质量门 | MengTo/Skills（no-ai-design-slop） | 「可原样贴到无关产品=可疑」写进 rubric | MIT |
| 渲染验证 | microsoft/playwright + dequelabs/axe-core | `scripts/browser_check.py`（可选依赖） | Apache-2.0 / MPL-2.0 |
| agent 浏览 | ChromeDevTools/chrome-devtools-mcp | 宿主 agent 查看真实渲染、性能 | Apache-2.0 |
| 评审维度 | Jackwwj619/UXBench | 7 个 UX 维度 + 「修复后 Δ」作为 RSI 接受标准的思路 | 无 license，仅借思路 |

## 其余参考
vercel-labs/agent-skills（web-design-guidelines）、anthropics/skills（frontend-design）、GoogleChrome/lighthouse、microsoft/playwright-mcp、style-dictionary、IIGROUP/WebRISE（交互契约图）、memi-design/memi（设计 CI）、EliaAlberti/ux-audit-skill（Nielsen 0—4）、nexu-io/open-design、alchaincyf/huashu-design（中文、偏好沉淀）、google-labs-code/stitch-skills、LottieFiles/motion-design-skill、guanmo-ai/design-style（中文风格库，无 license）、dominikmartn/nothing-design-skill。

审美 Wiki 补充（2026-12-31，详见 `cases/sources/2026-12-31_leviwoyun_stringers-and-mose.md`）：Stringers（8 骨架 × Visual-DNA，索引先行；过滤 ASO/付费墙/10 选 1）；Mose（交互 Web Components；Shadow DOM 桥接 + NOTICES 媒体约束）。宪章见 `aesthetic-system.md`。

UI 工程栈补充（2026-12-31，详见 `cases/sources/2026-12-31_double-burger-2_17-repos-ui-studio.md`）：Tailwind、Lucide（功能图标）、Motion（弹簧/布局过渡）、Floating UI + Sonner（浮层防裁切与轻提示）、dnd-kit、Recharts、Storybook（多状态隔离验收思路）、Penpot（MPL，仅 reference / tokens）。Magic UI 仅签名展示且警惕光束/发光/跑马灯堆砌。

设计工作室补充（2026-12-31，详见 `cases/sources/2026-12-31_diko6677_20-repos-design-studio.md`）：
- **组件 / 动效**：UI Layouts、SmoothUI（选型后过本 skill 规则）；Morphicons（须 `reducedMotion="user"`）；ThreeUI（远程 CDN 须本地化）；canvas-ui（MIT + Commons Clause，只作参考不复制）。
- **方法论**：scroll-craft → 滚动叙事；motion-skills / animate → 动效语言与反幻灯片；3dviz-pro-max → 3D 检查点。
- **字体候选（OFL，不分发二进制）**：Mona Sans（可变无衬线，展示页替代 Inter）；Maple Mono（代码/文档等宽）；Departure Mono（像素点缀，字号取 11px 整数倍）。
- **色板**：Flexoki（暖纸墨水色，仅阅读/写作型，不作通用默认）；Spectral.js（颜料混色防中间发灰，构建期算色；不放宽紫蓝渐变禁令）。
- **窄场景**：Fluent Emoji（插画主体，不作 UI 图标）；pattern-craft（低透明度纹理参考）；app-store-screenshots（商店图）。排除 Superdesign / CozyClay / FigmaToCode。

## 灵感站点（非开源，不作依赖）
scrolltide.co、snapblocks.site、scrollshaders.com、navbar.gallery、footer.design、cta.gallery、styles.refero.design（真实网站 DESIGN.md）。来源帖见 `cases/sources/`。

## 许可提醒
无 LICENSE / NOASSERTION 的仓库只借思路，不复制代码或素材；MPL-2.0（axe-core）作为独立脚本注入使用。Commons Clause（如 canvas-ui）不可转售/再分发组件本体；OFL 字体仅链接或自托管并保留声明，不打包进本 skill。
