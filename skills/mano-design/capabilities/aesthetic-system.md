# mano-design 统一审美宪章

> 新做 / 重做时与意图路由配套必读。外部仓库只是候选，不覆盖本宪章。细则场景 Wiki 按意图另载，勿一次通读。

## 1. 五大审美支柱

1. **结构先于装饰**：先定任务、骨架与信息层级，再谈材质与动效。
2. **克制 + 单记忆点**：一页一个签名可视化/交互；其余安静。
3. **去 AI 味且防矫枉过正**：禁紫蓝渐变、装饰发光、emoji 图标等默认；也不盲套粗野主义、终端风、颗粒噪点。
4. **诚实物理动效**：动效解释状态与空间；闲置装饰空转禁止；时长与频率有预算。
5. **确定性验证**：`ui_lint` / 浏览器 / 截图有效性 / 视觉 ≥8；不虚报未跑检查。

视觉卫生规则借鉴 [heydamir/unslop](https://github.com/heydamir/unslop)（CC BY 4.0）；实现与裁决为本 skill 自有。

## 2. Generate-First 简报协议（C1）

**Step 0 任务四分流**（不要空跑「要不要选风格」回合）：

| 分流 | 何时 | 动作 |
|---|---|---|
| Continue | 已有 DESIGN.md / token | 沿用 token，只改被点名部分 |
| Extend | 已有成体系界面 | 抽现有语言再扩展 |
| New (0→1) | 从零 | 推断五轴 → 直接生成 |
| Redesign | 明确要换方向 | 全流程重做并声明默认 |

**默认直出**：根据需求与现有代码自动推断五轴（字体 / 色彩正向方向 / 不要像·愿意像 / 一句主张 / 具体实体），直接生成；交付时写明默认设定，并可选给 2 个反差备选方向。  
**仅当**缺少不可猜测的关键业务事实（真实 Logo、价格、法务、署名评价、真实业绩）时提问，或标「待确认」占位。  
**永不捏造**品牌色、Logo、数据、评价、紧迫感。

## 3. 表达强度 R1–R4 × 模式权限（C3 / C5）

| | Operate | Read | Persuade | Experience |
|---|---|---|---|---|
| **R1 Utility** | 默认；禁渐变玻璃发光 | 默认；纸墨可读 | 任务型落地页 | 少用 |
| **R2 Composed** | 轻装饰 KPI/表 | 编辑排版 | 多数营销站 | 轻沉浸 |
| **R3 Expressive** | 禁止整页材质秀 | 有限图示 | 品牌站；**≤1 套材质世界** | 沉浸叙事 |
| **R4 Experimental** | 禁用 | 禁用 | 明确点名时 | 签名体验；仍禁紫蓝 AI 渐变 |

- **Operate / Read（R1–R2）**：严禁装饰渐变、玻璃拟态、光晕；图表服务决策。
- **Persuade / Experience（R3–R4）或命中特殊材质世界**：全页最多 **1** 套材质（传统色 / 深时 / 深潜 / 液态玻璃 / 移动 Visual-DNA），永不叠加；正文底色过 AA；`co.ai-gradient` 永禁。
- **明暗双模（C5）**：Operate / SaaS / Docs → 明暗两套 + 切换，检查各跑一次。Persuade / Experience / 特殊材质 / 单模式移动风格 → 尊重原生模式；仅用户要求时补另一套。

## 4. 动效循环三分法（C2）

| 类型 | 规则 |
|---|---|
| 闲置装饰空转（呼吸按钮、漂浮图标、光晕脉动） | **禁止** |
| 讲解型 Hero / 流程 Showcase | **平滑无缝循环**；不加暂停/重播键；`reduced-motion` → 可读静帧 |
| 内容轮播（卡片/幻灯供阅读） | **必须**前后 + 暂停/播放；焦点内或 reduced-motion 时不自动播 |

产品 UI 微交互时长与门禁 SSOT：`rules/interaction.md`（可 lint）+ `references/motion-craft.md`（参数）。Showcase 编排：`capabilities/interactive-ui.md`。3D/角色：`capabilities/motion-and-3d.md`。

## 5. 色板 / 材质路由器（单表）

| 命中 | 路由 | 文档 / 脚本 |
|---|---|---|
| 未指定、通用 Web/SaaS | 8 套默认主题 | `theme.py --pick` |
| 茶瓷园林节气文博国潮纸媒 | 16 套传统色面积比 | `chinese-palettes.md` · `--palette-pick` |
| 叙事电影地球史夜间城市 | 10 套深时 180° | `deeptime-palettes.md` · `--deeptime-pick` |
| 潜水珊瑚海岸水下 | 10 套深潜 180° | `ocean-palettes.md` · `--ocean-pick` |
| 系统设置播放器小组件玻璃 | 10 套液态玻璃五阶 | `liquid-glass.md` · `--glass-pick` |
| 移动 App / H5 多风格探索 | 8 骨架 × 5 维 DNA | `references/mobile-style-dna.md` |

同一页只走一行路由。组件默认：项目设计系统 > shadcn/Radix + lucide；Toast→Sonner 思路；浮层→Floating UI 思路。

## 6. 通用交付与验收（所有新做 / 重做默认执行）

无论意图路由是否加载 `visual-design.md`（含 SaaS/后台、移动 App/H5），交付前必须走完：

1. **主流产品对标**：`archetype.py` → 主/次原型；用 `archetypes.json` 的 `seed_benchmarks`，不够则按 `benchmark-discovery.md` 现找现核实；**逐区块**写「借什么」，不抄代码/文案/签名特效。说不出对标谁，不能自称 ≥8。
2. **真实渲染取证**：`visual_capture.py`（桌面 + 手机宽度；Operate/SaaS 另含暗色）→ 先核截图有效（无黑屏空白、内容与文件名相符）。无效 → `recapture`，停止评审。
3. **独立视觉评审**：新会话按 `review.md` / `ui-review.md` 苛刻评审 → 先修最严重 3 个 → 只重拍受影响视图 → 核对轮（`resolved` / `partial` / `unresolved`；未 resolve 不 ship）。评审者不看 lint 结果再独立判断。
4. **门禁**：`ui_lint.py` 无 critical/major；按 `visual/rubric.md` 写分 → `visual_score.py` **加权 ≥8**（单维 ≥6、≥8 维须与基准 par/above、有截图；自评 −0.5）。两轮仍 <8：如实报差距，不虚报。

场景细则（落地页解剖、仪表盘默认值、移动骨架等）仍按意图表另载；本节省略的流程细节见 `visual-design.md` ①–⑤、⑧–⑪。
