## 何时使用

- 用于单行文本录入，包括名称、邮箱（`type="email"`）、网址（`type="url"`）与电话（`type="tel"`）等。
- 需要提供格式说明时，请通过 `description` 展示在输入框下方，不要将格式要求塞进 `placeholder`。
- 放进设置列表（`SettingsRow`）中且希望兼顾移动端体验时，可传入 `mobile="sheet"`：桌面端保持直接内联输入，小于 640px 的窄屏会自动切换为整行可点的摘要条目，点击后在底部弹出面板中编辑并确认保存。
- 需要与其他 React Aria 字段组件自行组合时，可单独引入 `Input`。

## 何时不用

- 密码输入请使用 PasswordField（基于原生 `type="password"`，带显隐切换与正确的自动填充设置），`type` 属性不接受 `"password"`。
- 一次性验证码请使用 OTPField。
- 多行文本录入请使用 TextArea。
- 带清除按钮与回车搜索交互的搜索场景请使用 SearchField。
- 需要步进按钮与本地化数字格式化的数值输入请使用 NumberField。
- 需要从固定候选项中选择时请使用 Select 或 ComboBox。

## 前后缀

- `prefix` 与 `suffix` 用于在输入框内部两侧展示固定辅助文字（如 `https://`、`.yxqi.cn`），它们不会计入输入值，提交时仅包含用户实际输入的内容。
- 前后缀只用于放置简短的格式提示，完整说明仍应写在 `description` 中；`prefix` 与 `icon` 不建议同时使用。
- 读屏会将前后缀通过 `aria-describedby` 作为补充说明播报，字段的可访问名称仍由标签决定。前后缀本质上是指向输入框的 `<label>`，点击它们会直接聚焦输入框。
- 配置前后缀时，边框与焦点光晕绘制在外层容器上，使前后缀与输入区统一包裹在框内。

## 键盘

- 按 `Tab` 移入或移出输入框。
- 其余键盘操作与文本编辑行为均遵循原生输入框，组件不拦截按键。

## 无障碍

- 必须提供可见的 `label`，若确实不显示标签，则必须传入 `aria-label`（由 `ui/field-label` 规则检查）。`placeholder` 会在输入后消失且部分读屏不会朗读，不能替代标签。
- `description` 与错误信息均通过 `aria-describedby` 关联到输入框，聚焦时由读屏一并读出。
- 内置校验（如 `isRequired`、`type="email"`）与自定义 `validate` 会在失焦或提交时触发，组件已屏蔽浏览器原生错误气泡，统一在输入框下方展示错误提示。
- 占位文字使用 `--text-secondary`（对比度在 4.7 以上），禁用态使用 `--text-muted`。
- 请为 `autoComplete` 传入明确的语义值（如 `email`、`name`、`tel`），避免使用 `autoComplete="off"`（由 `ui/no-autocomplete-off` 规则检查）。
- 触屏设备上输入框字号保持 16px，避免 iOS 聚焦时自动放大页面。

## 动效

- 悬停时边框颜色平滑过渡，聚焦时边框切换为强调色并呈现 3px 焦点光晕。
- 错误信息出现时会淡入并下移 4px（见 Field）。
- 减弱动效模式下，边框与焦点光晕的颜色变化保持不变，错误信息直接显示，无淡入与位移过渡。
