# 动效打磨（参数级）

> 吸收 emilkowalski/skills 与 impeccable animate；与 `rules/interaction.md`、`capabilities/motion-and-3d.md` §5、`interactive-ui.md` 演示节拍对齐。冲突处注明适用范围。
> UI 动效参数 SSOT（可 lint 底线见 `rules/interaction.md`）。循环三分法见 `capabilities/aesthetic-system.md`：禁闲置装饰空转；讲解 Hero 无缝循环；内容轮播须暂停控制。

## 1. 频率门禁（先判断该不该动）
| 频率 | 决定 |
|---|---|
| 每天 100+ 次（快捷键、命令面板开关） | 永不动效 |
| 每天几十次（hover、列表导航） | 几乎察觉不到，或不动 |
| 偶尔（弹窗、抽屉、toast） | 标准动效 |
| 很少 / 首次（引导、成功、庆祝） | 愉悦感预算放在这里 |

**键盘触发的动作不做动画。** 高频 / 键盘触发的列表**不错峰**。

## 2. 目的命名
Feedback / Spatial consistency / State indication / Preventing a jarring change / Explanation（仅营销与引导）/ Delight（仅低频）。说不出目的就不做。用户正在阅读或操作的数据不为了风格而移动。

## 3. 属性与禁止项
- 产品 UI 默认 `transform` 与 `opacity`。记录在案的例外：`clip-path` 揭示、折叠面板测量高度、掩盖交叉淡化的短 `filter: blur()`（<20px）。
- 不写 `transition: all`（已有 `st.transition-all`）。
- **不从 `scale(0)` 起步**：从 `scale(0.9–0.97)` + `opacity: 0` 开始（`st.scale-from-zero`）。
- 弹层、下拉、菜单、tooltip 的 `transform-origin` 放在**触发器**上；模态框例外，保持居中。
- hover **不移动元素本身**（避免边缘闪烁）：让子元素动，如 `.card:hover .card-surface { transform: translateY(-2px) }`。
- Operate 倾向：hover 以颜色/边框为主，不做位移（见 `dashboard-operate.md`）。

## 4. 缓动与时长
- 进入/退出 → ease-out；在屏幕上移动/变形 → ease-in-out；hover/颜色 → ease；匀速（进度）→ linear。产品 UI 不用 ease-in。`motion-and-3d.md` §2 的离场 ease-in 只用于插画和角色动画。
- 推荐变量（使用时必须同时定义）：
  - `--ease-out: cubic-bezier(0.23, 1, 0.32, 1);`
  - `--ease-in-out: cubic-bezier(0.77, 0, 0.175, 1);`
  - `--ease-drawer: cubic-bezier(0.32, 0.72, 0, 1);`
- 时长沿用既有区间：微交互 150–200ms，面板 200–300ms，页面转场 ≤400ms，>500ms 视为拖沓（`st.slow-transition`）。
- 细分：按钮按下 100–160ms；tooltip/小弹层 125–200ms；下拉 150–250ms；模态/抽屉 200–300ms，大面积抽屉最多 400ms；toast 约 250–400ms，高频确认 200–250ms。
- 演示/Showcase 另见 `interactive-ui.md`，不覆盖产品按钮过渡。
- 退出约为进入的 60–80%，沿进入路径返回。点击后 **100ms 内**给视觉反馈；加载指示按 `rules/interaction.md`。

## 5. 可中断与退出
- 会被快速重复触发的元素用 `transition` 而不是 `keyframes`（transition 从当前值重定向）。
- 快速连续状态变化要取消前一次动效；最终状态不依赖 `animationend`。
- 关闭后仍挂载的元素加 `visibility: hidden`（并让 visibility 参与过渡），否则透明仍可点、可 Tab。
- 淡出元素不要停在 `opacity < 0.2` 的半透明状态。

## 6. 无障碍与 hover 门控
- `prefers-reduced-motion: reduce`：改为只保留透明度的版本，不是全部去掉；折叠编排时去掉延迟与位移，整组一起出现。
- hover 动效放在 **`@media (hover: hover) and (pointer: fine)`** 内（`st.hover-no-fine-pointer`），避免触屏点击触发假 hover。
- `:focus-visible` 立即出现，不淡入。

## 7. 编排角色（Lead / Support / Decoration / Static）
- 一个容器只做一次入场：面板滑入时，里面的内容已经在位。
- 禁止完全均匀的错峰；按重要性变化。编排不阻塞交互。
- 角色：Lead（最先、移动最多）/ Support（更短更小）/ Decoration（只淡入）/ Static（不动）。多个元素都想当主角 → 层级有问题。
- 关系：Together（默认）/ Overlap（错峰）/ Sequence（仅同时出现会坏时）/ Carry（动父级，子级跟随）。
- 产品 UI 错峰 **30–80ms**、错峰总延迟 **< 300ms**、**≤ 8 项**；更多项整组进入。营销与首次时刻可用 100–150ms 间隔。
- 退出同时、更短、更简单，不做反向错峰；前进与后退方向一致。
- 时长随变化幅度调整：位移越大，时长越接近该区间上限。

## 8. 布局跳动与极端数据
- 慢网、禁用缓存、390 与 1440 两种宽度下检查；修原因（预留空间、明确尺寸、匹配字体度量、`tabular-nums`、与内容同尺寸的骨架）。
- 不靠隐藏或延迟内容掩盖跳动；用户主动触发的移动不算跳动。
- 极端数据：超长文本、缺失字段、错误首字母、复数、数字抖动、翻译后按钮溢出、变音符号裁切、图片失败、千行列表。截断文字能通过 title 或详情看到全文。

## 9. 单项目动效语言与转场衔接
- **一种语言**：每个项目先定一套动效个性（例如「短促 ease-out + 小位移」或「抽屉式侧滑」），按钮、面板、列表入场共用同一套缓动与幅度家族；禁止同页混用弹性、果冻、长溶解与硬切。
- **转场衔接**：进场与出场共享路径方向；新视图从旧视图的空间关系接上（扩展、推移、覆盖），避免整帧一起淡入淡出的幻灯片感。
- **反生成味**：不要黑底小发光体 + 粒子雨 + 角落编号作为默认「科技感」；不要全程匀速错峰像模板片头。
- **时长边界不变**：产品 UI 常规交互仍 **150–300ms**（见 §4）；讲解/Showcase 节拍走 `interactive-ui.md`，不把视频时长套到按钮上。
