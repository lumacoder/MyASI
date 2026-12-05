# @67bruh67 11 项谷歌设计与动效资源

帖：https://x.com/67bruh67/status/2128790162385895889（2026-12-04 17:55，Asia/Shanghai）
作者：Nathan（@67bruh67）。正文是一份「谷歌官方 Agent 技能」清单，附 29 秒预览视频。

对照 mano-design 已有的两道门（交互正确 + 视觉评分 ≥8）、DESIGN.md-lite、主题四套模板和动效判断。只收能改判断的机制，不把整份技能或示例色板拷进仓库。

| # | 资源 | 决定 | 理由 |
|---|---|---|---|
| ① | [gemini-frontend-design](https://github.com/google-gemini/demolab/tree/main/skills/gemini-frontend-design)（Apache-2.0） | 收判断，不收全文 | 内容页不先放 100vh 营销横幅；首屏不做左文右图对半加指标条；正文最多 3 档字号、首屏不小于 13px；去掉眉标、假 LIVE/SCROLL、不是步骤的 01；进场 ease-out，不空转。这些补的是现有反默认清单没写死的开场和字阶。 |
| ② | [DESIGN.md 规范](https://github.com/google-labs-code/design.md/blob/main/docs/spec.md) | 收章节和 token 角色 | 已有 lite 规格。完整文件在时，colors / typography / spacing / rounded / motion 的 token 是规范值，散文只解释用法。不为每一页编一份 YAML。 |
| ③ | [Atmospheric Glass](https://github.com/google-labs-code/design.md/blob/main/examples/atmospheric-glass/DESIGN.md) | 不收色值 | 它是一份玻璃材质的 DESIGN.md 示例。液态玻璃已经有 10 套五阶，不换成这一份的颜色。 |
| ④ | [extract-design-md](https://github.com/google-labs-code/stitch-skills/tree/main/plugins/stitch-design/skills/extract-design-md) | 补一步 | stitch 原本只说明「已有 DESIGN.md 就遵循」。改已有产品时，先从代码或线上页面抽出 token，再决定换不换主题。 |
| ⑤ | [enhance-prompt](https://github.com/google-labs-code/stitch-skills/tree/main/plugins/stitch-utilities/skills/enhance-prompt) | 不收 | 它把含糊词扩成 modern、clean、卡片网格和默认蓝。本 skill 的方向五行禁用这些词，模糊词走 `rules/vocab.json` 收成规格，不扩成提示词。 |
| ⑥ | [modern-web-guidance](https://github.com/GoogleChrome/modern-web-guidance) | 收三条平台判断 | 同页状态用 View Transitions；跟滚动走的用 scroll-driven animations；组件用 container query，页面外壳才用断点。不安装它的 CLI，也不把指南全文放进仓库。 |
| ⑦ | [a11y-debugging](https://github.com/ChromeDevTools/chrome-devtools-mcp/tree/main/skills/a11y-debugging) | 收测量方式，不改点击尺寸 | 量可点区域，不量图标字形；标题不跳级；DOM 顺序跟视觉顺序一致。点击区维持 ≥24px、移动端 44×44。不改成文中的 48×48，避免和已有规则、Apple HIG 打架。 |
| ⑧ | [Nano Banana 提示指南](https://cloud.google.com/blog/products/ai-machine-learning/ultimate-prompting-guide-for-nano-banana) | 不收公式 | 图像不是这条技能的主路径。需要图时写 1–3 句真实对象、比例对准画框、不猜外链。不引入一套图像提示公式。 |
| ⑨ | [Veo 3.1 提示指南](https://cloud.google.com/blog/products/ai-machine-learning/ultimate-prompting-guide-for-veo-3-1) | 不收 | 代码视频走 `mano-code2motion`。生成式视频提示是另一条管道。 |
| ⑩ | [Google AI 时代视觉识别](https://design.google/library/google-ai-era-visual-identity) | 收一条状态规则 | 智能辅助是听、想、答时才出现的状态，做完就退出，不把整页涂成光。渐变若跨色相，中间档单独选，避免发灰。不收 Google 的能量色和四色图标。 |
| ⑪ | [Learn Responsive Design](https://web.dev/learn/design) | 收组件布局 | 组件按自己的容器变，不按视口。页面外壳仍用现有断点。不把课程抄进来。 |
