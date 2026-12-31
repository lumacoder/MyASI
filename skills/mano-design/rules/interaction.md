# 交互与状态
| 项目 | 规格（起点，品牌优先） | 规则 |
|---|---|---|
| 状态全集 | default / hover / focus-visible / active / disabled / loading / empty / error / success | st.no-hover-focus, st.missing-loading, st.missing-empty, st.missing-error |
| 焦点 | 不得 outline:none；:focus-visible 2px 实线 + 2px offset，对比 ≥3:1；立即出现，不淡入 | st.focus-removed |
| 加载 | >150ms 才显示，至少显示 300—500ms；按钮禁用+「保存中…」，保留原宽度；区域用骨架屏，>1s 的等待优先骨架屏；点击后 100ms 内给出按下或状态反馈 | st.missing-loading |
| 空状态 | 说明原因 + 一个主操作；搜索无结果给「清除筛选」 | st.missing-empty, cs.search-filter-feedback |
| 错误 | 字段下内联、aria-describedby、提交后聚焦首个错误；不清空已输入；**blur 时校验**，不在每次按键时校验；用户还没输入或还没离开字段时不报错，空必填在提交时报；字段改对后**立即清错**与 aria-invalid；多错误时聚焦错误摘要并链到字段；Toast 不抢焦点（aria-live=polite）；中文 IME 组合输入期间 Enter 不提交 | st.missing-error, st.error-persist-after-fix, cp.vague-error |
| 表单提交 | **提交按钮不要预先禁用**；点击后再指出要改哪里；只在请求进行中禁用；失败保留已输入；允许粘贴（含密码与验证码）；接受宽松格式；可见 label（不能只有 placeholder）；只读与禁用在视觉和语义上区分；密码可见切换；长表单自动保存草稿；关闭未保存面板前确认 | st.submit-pre-disabled, st.paste-blocked, a11y.input-no-label |
| 撤销与危险 | 破坏性或批量操作提供撤销或确认；危险项与普通导航在视觉和空间上分开 | cs.destructive-no-confirm |
| 动效 | 微交互 150—200ms、进场 ease-out，面板 200—300ms，>500ms 视为拖沓；只列具体属性；同页状态优先视图过渡，跟滚动走的用 scroll-driven；有 reduced-motion；**禁闲置装饰空转**（讲解 Hero 无缝循环与内容轮播规则见审美宪章三分法）；不从 scale(0) 起步；hover 位移需 `(hover: hover) and (pointer: fine)`；参数 SSOT：`references/motion-craft.md` | st.slow-transition, st.transition-all, st.no-reduced-motion, st.scale-from-zero, st.hover-no-fine-pointer, st.one-attention-motion |
| 3D 交互 | 提供键盘控制（方向键旋转）；WebGL 检测+静图降级；相机控制有「重置视角」；灯光材质参数可配置 | a11y.keyboard-trap, st.no-fallback |
| 点击区 | ≥24×24（WCAG 2.5.8 AA），移动端 44×44；相邻目标间距 ≥8px。量可点区域，不量图标字形；可点击加 cursor-pointer；touch-action: manipulation | tt.small-target |
| 键盘 | 全流程可 Tab；Tabs 用左右键；对话框焦点进入后循环，Esc 关闭，关闭后焦点回触发器。标题不跳级，DOM 顺序跟视觉顺序一致；路由切换后焦点移到主内容；键盘触发的 UI 不做动画 | a11y.keyboard-trap |
| 导航 | 返回可预期并恢复滚动/筛选/输入；≥3 层用面包屑；导航位置全站一致；不可用目标说明原因而非悄悄隐藏；底部导航 ≤5 且图标配文字；弹窗不用于主导航流程 | ly.consistency |
| 轮播 | 前后与播放/暂停控制；焦点在内部时不自动播；reduced motion 下不自动播 | st.no-reduced-motion |
| 认知负荷 | 每屏 1 个主操作；选项 ≤7 平铺；渐进披露高级设置；每个决策点尽量 ≤4 个可见选项，详见 `capabilities/ui-review.md` 八项 | ly.hierarchy |
| 一致性 | 同类组件同 variant、同位置（危险按钮统一在右/左）、同术语；同一动作全程同名 | ly.consistency |
| 深链 | Tabs、筛选、分页状态写进 URL；返回恢复滚动位置 | cs.pagination-vs-infinite |
| AI 产品区 | 一区一吸睛动效；状态切换尺寸不变；等待态按时长选；颜色只给状态徽章 | st.one-attention-motion；`references/ai-product-components.md` |
