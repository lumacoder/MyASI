# 视觉设计流程：原型推演与创意落地

> Step0 / Generate-First / R×模式 / 明暗 / 材质路由 / **通用验收 §6** → `capabilities/aesthetic-system.md`（SSOT）。  
> 去 AI 味层 → `references/anti-slop-layers.md`；落地页 → `landing-anatomy.md`；品牌站 → `brand-site.md`；布局 → `layout-rhythm.md`；动效参数 → `motion-craft.md`。溯源冷归档：`mechanism-sources.md`（勿载）。  
> 视觉卫生借鉴 [heydamir/unslop](https://github.com/heydamir/unslop)（**CC BY 4.0**）；本文件只保留原型与创意推演独有步骤。

```
① 原型 → ② 逐区块基准 → ③ DESIGN.md-lite → ④ 主题选用理由 → ⑤ 签名 pass
→ ⑥ 对照 anti-slop 自审 → ⑦ 实现 →（验收见审美宪章 §6）
```

## ① 原型识别
`python3 scripts/archetype.py "<需求>"` 或 `--file page.html` → 主原型（外壳）+ 次原型（局部）+ 模式（Persuade / Operate / Read / Experience）。  
Operate/Read：大胆 = **精确与克制 + 一个签名可视化**；Persuade/Experience 才放开冲击（权限矩阵见宪章 §3）。  
未命中按 `visual/archetypes.json` 17 类归类；新增原型须同步基准、签名与 `visual/examples/archetype_cases.json`。  
场景 Wiki：落地页 `landing-anatomy.md` · 仪表盘 `dashboard-operate.md` · 品牌 `brand-site.md` · AI 产品 `ai-product-components.md` · 移动 `mobile-style-dna.md`。

## ② 基准（逐区块）
种子：`archetypes.json` → `seed_benchmarks`；不够/过期 → `benchmark-discovery.md`（stars/许可/近提交 + demo 截图）。  
原型 `sections` **每块**一个参考（导航、首屏、KPI、表、抽屉、页脚、CTA…），写「借版式/密度/组件/交互什么」；**不**抄代码、文案、图或签名特效。

## ③ 风格规格（DESIGN.md-lite）
模板：`visual/design-spec.template.md`。先写方向五行（产品 / 性格 2–3 具体词禁 clean·modern·premium / 世界 / 时刻 / 签名），再写材质隐喻、开场（直达 vs 首屏）、色与字阶、布局线框、R1–R4、视觉锚点、任务解剖、不做清单。  
已有 DESIGN.md 或改站：先抽 token，再决定是否换主题。  
开场：新闻/博客/后台/文档/工具/简历 → 内容直达，不做 100vh 营销横幅；品牌/商品/活动/作品集 → 首屏满宽主张 + 1–2 行说明 + 一主动作，不对半加指标条（分屏仅简报需要时）。落地页任务/三秒主张细节见 `landing-anatomy.md`。

## ④ 主题选用（路由器见宪章 §5）
`theme.py --pick "<行业 受众>" --mode <模式>`；`--css <id>` 出 AA 变量。  
额外原则：① 行业优先（金融→信号蓝实色；本地生活→市集橙；医疗教育→诊所青；AI/创意→工作室紫**实色**；阅读暖纸须有理由）。② **语义色不与品牌色撞**（大量成功绿 → 品牌别绿；大量警示琥珀 → 品牌别橙）。③ 勿落 AI 默认（奶油衬线陶土、黑底荧光绿、紫蓝渐变）。

## ⑤ 领域创意 pass（一页一个记忆点）
从 `creative-patterns.json` 选 **1** 个签名（主/次原型 `signature_patterns`）：领域对象、点击结果、时长、reduced-motion、开源实现与许可。  
其余安静；签名须更好用。Persuade：完成首要任务的签名交互 ≤2 步出结果，放前三区块。可点签名先过 `interactive-ui.md`（Swap/Freeze/Set）。

## ⑥ 自审与改多少
动手前按 `anti-slop-layers.md` 走概念→结构→视觉（顺序不颠倒）；命中则改或写理由。过度纠正同样改掉。  
重做：`ui_lint` + `browser_check --visual-stats` 定 **重度**（全流程）/ **轻度**（只修命中）/ **无**（最多 2–3 个数值微调，不为不同而改）。

## ⑦ 实现要点
组件：项目 DS > shadcn/Radix + lucide；Toast→Sonner 思路；图→Recharts；节点→@xyflow。  
落地顺序（unslop 九遍）：间距→颜色→图标→文案→字体→布局→细节（嵌套圆角=外−垫、计数安静、图一强调色）→视觉→动效；颜色/字体走 token；`overflow-x: clip`；含图 grid `minmax(0,1fr)`。  
动效参数与门控 → `motion-craft.md` / `rules/interaction.md`；Showcase → `showcase.md` + `motion-render.md`。

## ⑧–⑪ 验收
对标、截图有效性、独立评审、`ui_lint` + `visual_score` ≥8 → **审美宪章 §6**（细节脚本与核对词见该节）。RSI 沉淀：`rsi/ingest.py` / 补原型·基准·主题·签名样例。
