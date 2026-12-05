# DESIGN.md-lite（动手前填写；来源：refero styles 的真实站点 DESIGN.md + anthropics frontend-design 两遍法）
- 产品 / 用户 / 这一屏的任务：
- 原型（主 / 次）与模式：
- 方向五行（unslop）：产品 / 性格（2—3 个具体词，禁用 clean·modern·premium·简洁·高级）/ 世界 / 时刻（1—2 处）/ 签名（1 个）：
- 材质隐喻（一句话，像 refero 的写法：「白纸上的排版终端」「夜间调度台」）：
- 开场：内容直达（新闻、文档、后台、工具、简历）还是首屏。直达不做 100vh 营销横幅。首屏不左文右图对半，底下不加一排指标：
- 基准与借鉴点（每个区块一个）：| 区块 | 参考 | 借什么 |
- 颜色（4—6 个命名 hex；或 theme.py 的主题 id；传统材质写一套 `--palette` id，并写明五角色面积比）：
- 字体角色与字阶（显示 / 正文 / 数字；中文字体回退。正文最多 3 档；首屏大标题和字标不计入；首屏不小于 13px；数字用 tabular-nums）：
- 布局概念（一句话 + ASCII 线框；对齐方式。页面外壳用断点，组件用 container query）：
- 动效（微交互时长与 ease-out；同页状态是否用视图过渡；跟滚动走的是否用 scroll-driven；reduced-motion）：
- 签名元素（creative-patterns 的 id + 领域对象 + 交互 + 动效预算 + reduced-motion）：
- 明确不做（反默认清单命中项）：
- 自审：把这份规格换成同类竞品还成立吗？哪一条是「默认」而非「选择」？已改什么：

已有完整 DESIGN.md 时，token（colors、typography、spacing、rounded、motion）是规范值，上面的散文只解释怎么用。章节顺序沿 [DESIGN.md 规范](https://github.com/google-labs-code/design.md/blob/main/docs/spec.md)：Overview、Colors、Typography、Layout、Elevation、Shapes、Motion、Voice、Components、Do's and Don'ts。没有这份文件时仍填 lite，不为凑章节编 YAML。
