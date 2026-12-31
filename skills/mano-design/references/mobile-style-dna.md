# 移动 App / H5：布局骨架 × Visual-DNA

> 配套 `capabilities/aesthetic-system.md`。Web 原型表偏桌面时读本页。分类法原创改写自结构优先思路；**不**拷贝第三方 452 套原文，**不**引入 ASO / 付费墙 / 广告 /「先出 10 选 1 等用户点」阻塞回合。  
> **通用对标与验收**（基准、桌面/手机截图有效性、独立评审、`ui_lint` + `visual_score` ≥8）一律执行审美宪章 §6；本页只定骨架与 Visual-DNA。

## 1. 使用方式

1. 先定任务与模式（Operate / Read / Persuade / Experience）与 R1–R4。
2. 选 **1** 个布局骨架（结构优先，不按窄行业关键词硬套）。
3. 填 5 维 Visual-DNA，写入 DESIGN.md-lite；Generate-First 直接选定并声明默认。
4. 仅当用户明确要多套风格对比时，才查外部索引（如 `https://stringers.io/styles/index.tsv`）；平时不把大表灌进上下文。

## 2. 八种布局骨架

| 骨架 | 结构信号 | 典型任务 |
|---|---|---|
| `hero-metric` | 大数字 / 环图 Hero + 指标卡 | 健身、理财、习惯达成 |
| `visual-grid` | 2–3 列封面 / 作品 / 商品 | 图库、电商浏览、作品集 |
| `atmosphere-media` | 满幅氛围 / 播放器 / 沉浸内容 | 音乐、影像、冥想 |
| `editorial-list` | 留白阅读 / 笔记 / 动态清单 | 资讯、日记、社交时间线 |
| `tactile-tool` | 实体触感控件（计时/计算/录音） | 工具、硬件隐喻 |
| `playful-guide` | 插画卡 / 游戏化步骤 | 新手引导、儿童、轻游戏 |
| `timeline-tracker` | 日历 / 打卡 / 日程轴 | 健康、日程、连续打卡 |
| `data-console` | 高密度多指标 | 专业仪表、运维只读 |

## 3. 五维 Visual-DNA

| 维 | 取值提示 |
|---|---|
| `mode` | `light` / `dark`（单模式时尊重原生；勿为凑双模破坏气质） |
| `skeleton` | 上表八选一 |
| `mood` | 2–3 个具体词（禁用 clean / modern / premium） |
| `material` | 纸、金属、织物、玻璃、霓虹等；`neon` / 强发光仅 R4+Experience 且用户点名 |
| `typeface` | 显示 / 正文角色；中文回退；App 正文字阶克制 |

可选：`accent`（一强调色）、`reskin_fits`（可换皮邻域，调试用）。

## 4. 底线

- 点击区移动 ≥44px；一屏一个主任务；签名动效服从审美宪章循环三分法。
- Operate 移动端仍禁装饰渐变/玻璃堆砌；Persuade 移动端最多一套材质世界。
- 外部风格库只借结构与 DNA 标签；许可与品牌归属自负，不整份粘贴 DESIGN.md。
