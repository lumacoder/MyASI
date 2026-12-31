# 评审已有 UI（代码、URL 或截图）
1. **定范围**：一个页面或一个组件；写下目标用户与核心任务（一句话）。
2. **证据有效性**：有截图时，先确认桌面和手机截图都在，且不是黑屏或空白、内容与文件名相符、尺寸合理。无效就判 **recapture**，重拍后再审。
3. **独立设计评审**：新会话或子代理只看截图和任务，按 `rsi/rubric.md` 与 `references/anti-slop-layers.md` 先给出判断，不看检测结果。无法隔离时在报告开头说明原因。
4. **确定性检查**：
   - 代码：`python3 scripts/ui_lint.py <files> --format text`
   - 运行中的页面：`python3 scripts/browser_check.py http://localhost:5173 --viewport 390x844`，以及 1280x800
   - 可选第二检测器：`npx impeccable detect --json <dir或URL>`；`npx lighthouse <url> --only-categories=accessibility --output=json`
5. **合并**：同一元素同一问题去重；按 critical → major → minor 排序；每条带规则 id、证据、修复（具体组件/参数）。
6. **修复**：先修 top3；每修一处重跑检查；不为了过检查加 `aria-hidden`、删内容或改阈值。
7. **核对轮**：对照原问题逐条判 `resolved` / `partial` / `unresolved`；最多记 3 个修复引入的回归。还有 partial 或 unresolved 就不能 ship。
8. **沉淀**：漏报/误报写入 RSI 失败日志（`rsi/README.md`）。

## 认知负荷（8 项）
单一焦点、分组（每组 ≤4 项）、相关项视觉归组、层级清楚、一次一件事、选择最少（每个决策点 ≤4 个可见选项）、工作记忆（不要求记住上一屏）、渐进披露。
失败 0–1 项为低负荷，2–3 项为中，≥4 项为高。顶层导航 ≤5；操作按钮 1 主 + 1–2 次，其余进菜单。

## 多角色走查（选 2–3 个，报告具体风险）
| 角色 | 看什么 | 优先页面 |
|---|---|---|
| 赶时间的熟练用户 | 高频操作能否少点几下、能否用键盘完成 | 仪表盘 |
| 第一次来的新手 | 能否看懂这是什么、下一步点哪里 | 落地页、表单向导 |
| 依赖无障碍的用户 | 键盘、焦点、读屏名称、对比度 | 仪表盘、表单 |
| 专挑毛病的测试者 | 极端输入、重复点击、中途返回 | 落地页、表单 |
| 分心的手机用户 | 单手操作、窄屏布局、中断后能否接上 | 落地页、表单向导 |

## 结论词
- **recapture**：证据无效，重拍。
- **rebuild**：方向或概念层有问题，回到简报重做。
- **fix**：可以局部修，列出最小改动。
- **ship**：核对轮全部 resolved，且没有阻断级问题。

运营界面也可以用 PASS / REVISE / ESCALATE（见 `references/dashboard-operate.md`）。

输出模板：
```text
结论：PASS/FAIL（critical x / major y / minor z）｜处置：recapture/rebuild/fix/ship
像为这个产品做的吗：是/否（一句话）
Top3：1) <规则id> <元素> → <修复>  2) …  3) …
收益最大的一处改动：…
认知负荷：低/中/高（失败项…）
角色风险：<角色> → <具体风险>
核对：resolved a / partial b / unresolved c
已运行：ui_lint ✓ / browser_check ✓|跳过(原因) / rubric ✓
未验证：<动效手感、真实数据量、读屏实测…>
```
