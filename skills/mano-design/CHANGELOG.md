# 更新记录

## 0.3.9 — 2026-12-31
- AI Wiki + 意图索引 + 统一审美收敛：`SKILL.md` 瘦身为 Step0 四分流 + 7 类意图路由（约 11.5 KB → ~4.2 KB）；新增 `capabilities/aesthetic-system.md`（五大支柱、Generate-First、R1–R4×模式权限、循环三分法、材质路由器）与 `references/mobile-style-dna.md`（8 骨架 × 5 维 DNA）。
- 消解 C1–C7：默认直出简报；动效循环三分法；材质按模式权限；动效参数 SSOT；明暗双模按模式；移动骨架补齐；`mechanism-sources.md` 标冷归档并移出热路径。
- 目录 +2：`komako-workshop/stringers`、`hemoouren/Mose`（59 → 61）；来源 `cases/sources/2026-12-31_leviwoyun_stringers-and-mose.md`。保留 unslop CC BY 4.0 署名。不改 lint/eval 数据结构。
- 合并前收敛：审美宪章补 §6 通用对标/截图/评审/`visual_score`≥8（SaaS 与移动路由必走）；`dashboard-operate` / `mobile-style-dna` 顶部呼应；压缩 `visual-design.md` 重复段为 SSOT 索引，收紧落地页默认路由体积。

## 0.3.8 — 2026-12-31
- 吸收 [double_burger_2 的 17 仓清单](https://x.com/double_burger_2/status/2127367679514394754)：目录新增 10 条（Tailwind、Lucide、Motion、Magic UI、Floating UI、Sonner、dnd-kit、Recharts、Storybook、Penpot）；已有 7 仓不重复。
- 验收底线（原创精炼）：组件多状态隔离矩阵；浮层视口翻转/位移 + 非阻塞 Toast 克制 → `interactive-ui` §7 / `interactive-verify`。不新增 lint / capability；不动 `theme.py` 与 0b 五轴。
- 来源：`cases/sources/2026-12-31_double-burger-2_17-repos-ui-studio.md`。

## 0.3.7 — 2026-12-31
- 吸收 [Diko6677 20 仓设计工作室清单](https://x.com/Diko6677/status/2138208001563529237)：目录新增 17 条方案（UI Layouts / SmoothUI / canvas-ui 仅参考 / motion-skills / scroll-craft / animate / 字体候选 / Flexoki / Spectral.js / Morphicons / ThreeUI / 3dviz-pro-max 等）；排除 Superdesign、CozyClay、FigmaToCode。
- 方法论扩展（原创改写）：滚动叙事 §5b（`interactive-ui` + `showcase`）、单项目动效语言（`motion-craft` §9）、3D 检查点与「幻灯片/生成味」处方（`motion-and-3d`）、字体与 Flexoki/Spectral 候选提示（`catalog` + design-spec lite）。不新增 capability / lint；不动 0b 五轴与 `theme.py`；不引入 AGPL/GPL/Commons Clause 代码、不分发字体。
- 来源：`cases/sources/2026-12-31_diko6677_20-repos-design-studio.md`；`mechanism-sources` / `catalog` 同步。

## 0.3.6 — 2026-12-28
- 网页设计能力增强（参考帖 10 仓精华，原创重写）：三层去 AI 味（概念→结构→视觉）+ 过度纠正型；生成前五轴简报；布局节奏与 `overflow-x: clip`；落地页任务解剖、运营仪表盘默认值、品牌事实协议、AI 产品组件放置；表单校验时机与 100ms 反馈；动效频率门禁 / scale(0) / hover 门控 / Lead·Support 编排；评审双评估隔离、截图有效性、核对轮、认知负荷与人格走查。
- 新参考：`references/{anti-slop-layers,layout-rhythm,landing-anatomy,dashboard-operate,brand-site,ai-product-components,motion-craft}.md`；同步 `visual-design` / `ui-review` / `interaction` / `design-spec` / `motion-and-3d`。
- 规则：lint `st.scale-from-zero`、`st.hover-no-fine-pointer`、`ly.overflow-x-hidden`、`st.paste-blocked` + 10 条 rubric；14 个 fixtures（含 6 holdout）与 10 个 rubric_cases；`rsi/rubric.md` 与 `visual_capture.py` 的评审提示同步。目录补录 affectui、design-anti-slop（无 LICENSE 只借思路）、no-slop-ui、no-slop-design、emilkowalski/skills。取舍见 `cases/sources/2026-12-28_wuyi_ai_10-repos-web-craft.md`。
- 保持点击区 24/44、无常驻装饰循环、不引入紫粉 AI 味配色。
- eval：124/124，score 100.0，holdout 100.0。先写后测的 holdout `h-paste-blocked-jsx` 首轮漏报（JSX 转换会去掉箭头函数的 `>`），已通用修复。

## 0.3.5 — 2026-12-27
- 并入交互 UI 优化与 Showcase 动效实践（有机融合，非原文粘贴）：概念简报与 Swap/Freeze/Set、静止界面起点、完整状态故事、演示编排与单时钟 `renderAt`、Showcase 首帧与跨场景连接、离线浏览器与抽帧验收。
- 新入口 `capabilities/interactive-ui.md`；稠密表进 `references/{resting-tokens,interaction-stories,motion-render,showcase,interactive-verify}.md`。与既有 150–300ms 微交互、24/44 点击区、主题系统对齐；不强制外部展示名。
- `SKILL.md` description / 路由 / 工作流、`visual-design.md`、`motion-and-3d.md`、`mechanism-sources.md`、README 同步；取舍记在 `cases/sources/2026-12-27_interactive-ui-motion-fusion.md`。

## 0.3.4 — 2026-12-05
- 从 @67bruh67 的 11 项谷歌设计与动效清单里收下判断，不拷技能全文。内容页不先放营销横幅；首屏不对半加指标；正文最多 3 档字号，首屏不小于 13px。
- 改已有产品时先抽出 DESIGN.md 的 token。同页状态用视图过渡，跟滚动走的用 scroll-driven animations，组件用 container query。点击区仍是 24/44，量的是可点区域。
- 不收 enhance-prompt 的扩写、Veo 与 Nano Banana 的提示公式、Atmospheric Glass 的色值，也不把点击区改成 48。取舍记在 `cases/sources/2026-12-05_67bruh67_google-design.md`。

## 0.3.3 — 2026-12-04
- 从 @Breajklo 的 10 张液态玻璃卡抽出单色五阶。从左到右是雾面、薄纱、透光、染色、色核。浅的三阶是玻璃，染色和色核才当控件。
- `visual/liquid-glass.json` 记下原色；`theme.py --glass` 保住五阶原色，正文和按钮调到实测 AA。系统界面用这一套，不和传统色、深时、深潜叠在同一页。

## 0.3.2 — 2026-12-04
- 从 @yasirahmadnoori 的 10 张海洋渐变卡抽出深潜模板。每套角度 180°，停在 0% / 33% / 67% / 100%：FROM 在上，两个 VIA 在中段，TO 在下，也是名字所在的底色。
- `visual/ocean-palettes.json` 记下深度、温度、气压、光和原色；`theme.py --ocean` 保住渐变原色，正文和按钮调到实测 AA。潜水页用这一套，不和传统色的面积比、深时的地球时刻叠在同一页。

## 0.3.1 — 2026-12-04
- 从 @Breajklo 的 10 张深时效果卡抽出四色模板。每套角度 180°：FROM 在上，两个 VIA 在中段，TO 在下，也是名字所在的底色。
- `visual/deeptime-palettes.json` 记下时刻和原色；`theme.py --deeptime` 保住渐变原色，正文和按钮调到实测 AA。叙事页用这一套，不和传统色的面积比叠在同一页。

## 0.3.0 — 2026-12-04
- 从 @keva7in 的 16 张中国传统色效果卡抽出配色模板：同一面积比（背景 42 / 文本 16 / 主色 20 / 强调 13 / 辅助 9），色名与 HEX 与 colors.app.stdrc.cc 色谱一致。
- `visual/chinese-palettes.json` 记下 16 套的气质、用法和原色；`theme.py --palette` 保留原色在 `--swatch-*`，正文和按钮调到实测 AA（春融、秋实的正文落到淡松烟，藤黄只铺面）。`--check` 覆盖 8 个主题 + 16 套模板。
- 传统材质（茶、瓷、园林、节气、文博、国潮、纸媒）走这套面积比，不再从通用主题里凑一个暖纸。

## 0.2.2 — 2026-11-16
- RSI 第 4 轮（案例 v2 商户治理首轮验证暴露的工具缺陷）：① ty.font-family-sprawl 把打包产物里库样式的 var() 回退栈、系统字体栈、等宽栈里的 Monaco 当成设计字体 → 识别系统字体栈与等宽栈；ty.heavy-weight 不再把 preflight 的 bolder 当重字重（holdout us-lib-font-stacks-ok 先写后测，首轮 REJECT 96.57）；② cs.destructive-no-confirm 把「清空搜索」当危险操作 → 只改视图状态的清空/清除搜索/筛选/输入不算（holdout clear-search-not-destructive，首轮 REJECT 97.62）；两条都配了仍应报的反例。另：visual_capture --views 步骤按书写顺序执行（先 wait 等回放再 click），多原型基准轮流取（次原型的 React Flow 基准不再被挤掉）；workflow-graph-replay 增加 pitfalls（React Flow 不可选节点吞点击等）
- eval：110/110，score 100.0，holdout 100.0

## 0.2.1 — 2026-11-16
- RSI 第 3 轮（借鉴 heydamir/unslop，CC BY 4.0 署名）：新增 type 类别与 9 条视觉卫生 lint 规则——co.glow-shadow、co.gradient-text、co.near-duplicate-colors（只看文字色）、ty.font-family-sprawl、ty.size-sprawl、ty.heavy-weight、ty.uppercase-tracked、ly.off-scale-spacing（含 Tailwind 任意值）、cp.shouty-copy；18 个用例（4 个 holdout 先写后测：首轮 3/4，us-tw-glow-class 暴露了阴影模糊半径解析缺陷——未带单位的 0 偏移被跳过——通用修复后全对）；browser_check --visual-stats 渲染后统计调色板/字体/字号/奇数间距；流程加入方向五行、改多少分级、九遍顺序；unslop 自带的 3 个 vibecoded 示例被新规则全部命中
- eval：106/106，score 100.0，holdout 100.0

## 0.2.0 — 2026-11-16
用户反馈 v0.1 只会挑错、视觉 4.5/10、缺创意 → 新增「视觉与创意」层，面向任何页面类型，机制逐条源自用户给的 3 条帖子（`capabilities/mechanism-sources.md`）。
- 新流程 `capabilities/visual-design.md`：理解 → 原型 → 逐区块基准 → DESIGN.md-lite → 主题 → 领域创意 pass → 反默认自审 → 主流组件实现 → 检查 → 联系表苛刻评审（先修 3 个）→ 视觉评分 ≥8 门禁。
- `visual/archetypes.json` 17 类原型（含 impeccable 四种模式）；`visual/benchmarks.json` 65 条基准/画廊（GitHub API 与站点核实，2026-11-16 快照，含许可与 capture_url）；`capabilities/benchmark-discovery.md` 现找现核实流程。
- `visual/creative-patterns.json` 51 个领域签名可视化/交互；`visual/themes.json` 8 套主题（明暗、shadcn 命名、全部 AA 实测）+ `scripts/theme.py`（--pick/--css/--check）。
- `visual/rubric.md` 8 维 × 锚点 × 模式权重；`scripts/visual_score.py` 门禁（证据、与基准一致性、单维下限、阻断级问题封顶、自评 −0.5）；`scripts/archetype.py` 原型识别；`scripts/visual_capture.py` 截图联系表 + 基准对照 + 评审提示。
- `browser_check.py`：多路由 `--routes`、等待真实内容 `--wait-for/--wait-ms`、`--color-scheme dark`、`--shots`、`--axe-path`、页面脚本报错计入。
- 自测：原型识别 17/17、评分门禁 7/7、主题对比度 8/8 并入 `validate.py`（首轮实测发现 4 个主题的焦点环对比 <3:1，已修正）。

## 0.1.2 — 2026-11-16
- RSI 第 2 轮（商户治理案例）：新增 6 条规则——lint：ly.placeholder-as-metric / cs.stat-card-filter（含事件委托）/ cp.opaque-id；rubric：st.contradictory-status / st.selection-panel-mismatch / cp.redundant-status。新增 12 个 fixture（6 个 holdout 在改检查器前写好，首轮即全对；1 个 holdout 删除了与规则无关的空 <ul> 噪声）与 3 个 rubric 回归样例
- eval：88/88，score 100.0，holdout 100.0

## 0.1.1 — 2026-11-15
- RSI 第 1 轮：cs.binary-select 扩展到二值单选对（有默认选中、组标题非问句）与 aria-pressed 按钮组；新增 4 个用例（2 漏报 + 2 正确对照，其中 2 个 holdout）
- eval：76/76，score 100.0，holdout 100.0

## 0.1.0 — 2026-11-15
- 首版：53 条规则（lint 35 / rubric 17 / browser 1），72 个自测用例（train 50 / holdout 22），开源方案目录 27 条（核心 13）。
- 首轮成绩：train 47/50（3 处：2 处为标注错误——白字在 #a855f7 上与橙色字在白底上确属低对比；1 处检查器缺陷——`.a` 类名被当成 `a` 标签；另修正长段落按 CJK 字宽计算），第一批 holdout 12/12（先写后测）；修复后全集 62/62。第二批 holdout 10 条先写后测 10/10。
- 真实页面抽查发现 CSS 变量（var(--x, #fff)）被按回退值计算导致对比度误报，增加 var() 解析，无法解析时视为未知。
