# 评审已有 UI（代码、URL 或截图）
1. **定范围**：一个页面或一个组件；写下目标用户与核心任务（一句话）。
2. **证据有效性**：必需截图（web：desktop + mobile）存在且有效（非黑屏空白、内容与文件名相符、尺寸合理）。无效 → 结论 **recapture**，停止，重拍后再审。
3. **确定性检查**（与设计评审隔离；有子代理时互不可见，设计评审先完成；单遍须声明原因）：
   - 代码：`python3 scripts/ui_lint.py <files> --format text`
   - 运行中的页面：`python3 scripts/browser_check.py http://localhost:5173 --viewport 390x844`，以及 1280x800
   - 可选第二检测器：`npx impeccable detect --json <dir或URL>`；`npx lighthouse <url> --only-categories=accessibility --output=json`
4. **语义评审**：`rsi/rubric.md` + `references/anti-slop-layers.md`（概念→结构→视觉）；只评静态检查看不出的问题。
5. **合并**：同一元素同一问题去重；按 critical → major → minor 排序；每条带规则 id、证据、修复（具体组件/参数）。面向人的报告不堆内部编号。
6. **修复**：先修 top3；每修一处重跑检查；不为了过检查加 `aria-hidden`、删内容或改阈值。
7. **核对轮**：对照原问题逐条 `resolved` / `partial` / `unresolved`；最多记 3 个回归；有 partial/unresolved 不能 ship。
8. **沉淀**：漏报/误报写入 RSI 失败日志（`rsi/README.md`）。

## 认知负荷（8 项）
单一焦点、分组（每组 ≤4 项）、相关项视觉归组、层级清楚、一次一件事、选择最少（每个决策点 ≤4 个可见选项）、工作记忆（不要求记住上一屏）、渐进披露。
失败 0–1 = 低负荷，2–3 = 中，≥4 = 高。顶层导航 ≤5；操作按钮 1 主 + 1–2 次，其余进菜单。

## 人格走查（选 2–3 个，报告具体风险）
| 人格 | 特征 | 优先页面 |
|---|---|---|
| Alex | 急躁的熟练用户 | 仪表盘 |
| Jordan | 迷茫的新手 | 落地页、表单向导 |
| Sam | 依赖无障碍的用户 | 仪表盘、表单 |
| Riley | 刻意的压力测试者 | 落地页 |
| Casey | 分心的手机用户 | 落地页、表单向导 |

## 结论词
可与 PASS/FAIL 并存，首词只用其一：
- **recapture** — 证据无效，重拍
- **rebuild** — 方向/概念层错误，重做（旧外观当反参考，不折中抛光）
- **fix** — 可修，列出最小改动
- **ship** — 核对轮全部 resolved，且无阻断级问题

运营界面亦可用 PASS / REVISE / ESCALATE（见 `references/dashboard-operate.md`）。

输出模板：
```text
结论：recapture|rebuild|fix|ship（或 PASS/FAIL：critical x / major y / minor z）
像为这个产品做的吗：是/否（一句话）
Top3：1) <规则id> <元素> → <修复>  2) …  3) …
认知负荷：低|中|高（失败项…）
人格风险：<人格> → <具体风险>
核对：resolved a / partial b / unresolved c
已运行：ui_lint ✓ / browser_check ✓|跳过(原因) / rubric ✓
未验证：<动效手感、真实数据量、读屏实测…>
杠杆最大的一个改动：…
```
