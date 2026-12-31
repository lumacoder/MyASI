# 来源：Diko6677 的 20 仓「设计工作室」清单

- 帖子：https://x.com/Diko6677/status/2138208001563529237
- 快照：2026-12-31（Asia/Shanghai）
- 核实范围：仅 GitHub API 仓库元数据（stars / license / pushed_at）与 README / LICENSE / skill 文件；未安装运行，功能未实测。

## 收录（17）

| 仓库 | cases id | 借什么 | pick |
| --- | --- | --- | --- |
| ui-layouts/uilayouts | mano-ui-layouts-uilayouts | 创意组件选型边界 | true |
| educlopez/smoothui | mano-educlopez-smoothui | shadcn 兼容动效组件 | true |
| DavidHDev/canvas-ui | mano-davidhdev-canvas-ui | 签名效果参考（MIT + Commons Clause，不复制组件） | false |
| iart-ai/motion-skills | mano-iart-ai-motion-skills | 单项目动效语言 / 反幻灯片 | true |
| nateherkai/scroll-craft | mano-nateherkai-scroll-craft | 滚动叙事工艺（不吸收 8 问访谈） | true |
| cth9191/animate | mano-cth9191-animate | 讲解动效画面检查 | false |
| subframe7536/maple-font | mano-subframe7536-maple-font | 代码等宽字体候选（OFL，不分发二进制） | true |
| github/mona-sans | mano-github-mona-sans | 可变无衬线候选（OFL） | true |
| rektdeckard/departure-mono | mano-rektdeckard-departure-mono | 像素等宽点缀；字体 OFL / 站点 MIT | false |
| rvanwijnen/spectral.js | mano-rvanwijnen-spectral-js | 颜料混色防灰浊（构建期） | false |
| kepano/flexoki | mano-kepano-flexoki | 阅读/写作墨水色板（非通用默认） | true |
| megh-bari/pattern-craft | mano-megh-bari-pattern-craft | 低透明度背景纹理参考 | false |
| microsoft/fluentui-emoji | mano-microsoft-fluentui-emoji | 表情插画素材（不作 UI 图标） | false |
| guillermolg00/morphicons | mano-guillermolg00-morphicons | 图标弹簧形变；须 `reducedMotion="user"` | true |
| MengTo/threeui | mano-mengto-threeui | Three.js Hero 参考；远程 CDN 须本地化 | true |
| viettranx/3dviz-pro-max | mano-viettranx-3dviz-pro-max | 3D 质量检查点 | true |
| ParthJadhav/app-store-screenshots | mano-parthjadhav-app-store-screenshots | 商店图窄场景 | false |

## 排除（3）

| 仓库 | 理由 |
| --- | --- |
| superdesigndev/superdesign | AGPL + 商业许可，且已停止维护；不引入 AGPL 代码或 fork。 |
| CozyClay/CozyClay | AGPL 3D 编辑器，超出网页设计范围。 |
| BuilderIO/FigmaToCode | GPL-3.0 转换工具；本 skill 不做 Figma→代码管线。 |

## 落地位置（方法论只原创改写）

- 滚动叙事：`capabilities/interactive-ui.md` + `references/showcase.md`
- 动效语言：`references/motion-craft.md`
- 3D 检查点：`capabilities/motion-and-3d.md` §6 / §9
- 字体与色板候选：`references/catalog.md`「其余参考」+ `visual/design-spec.template.md` 提示行
- **不**新增 capability 文件、**不**新增静态 lint、**不**改 `visual-design.md` 0b 五轴流程、**不**改 `theme.py`、**不**引入 Commons Clause / AGPL / GPL 代码、**不**打包字体二进制。
