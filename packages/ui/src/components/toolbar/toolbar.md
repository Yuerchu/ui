## 何时使用

- 在富文本编辑器、文档审阅栏、画布或内容面板中排列一组操作按钮、开关与下拉触发器时使用。
- 通过 `ToolbarGroup` 按功能归组，并用 `ToolbarSeparator` 区分不同分组；默认 `variant="inline"` 适合嵌入编辑栏顶部，`variant="floating"` 带轻微浮起阴影，适合画布或选区上方悬浮展示。
- 放入 `Toolbar` 内的 `Button` 默认采用 `ghost` 外观与工具栏的 `size`（默认 `sm`），单个按钮显式传入 `variant` 或 `size` 时仍以按钮自身为准。

## 何时不用

- 只有两三个强关联按钮需要无缝拼接并共享外圆角、且仍希望用 `Tab` 逐个聚焦时，请使用 `ButtonGroup`。
- 一组互斥单选项切换（例如“日 / 周 / 月”或“列表 / 网格”），请使用 `SegmentedControl`。
- 全局顶部导航与侧栏触发条，请使用 `AppBar`。

## 键盘交互

- 整个 `Toolbar` 在页面键盘顺序中只占 **一个 `Tab` 停靠点**，避免用户在几十个工具按钮上反复按 `Tab`。
- 焦点进入工具栏后：
  - 横向工具栏（`orientation="horizontal"`）：按 `ArrowRight` / `ArrowLeft` 在按钮与控件间移动焦点（RTL 书写方向下自动反转）。
  - 纵向工具栏（`orientation="vertical"`）：按 `ArrowDown` / `ArrowUp` 上下移动焦点。
  - 按 `Enter` 或 `Space` 激活当前聚焦的工具按钮或切换开关状态。
  - 按 `Tab` 或 `Shift+Tab` 离开整个工具栏，进入下一个或上一个页面区域；再次按 `Tab` 回到工具栏时会记住上次聚焦的控件。

## 无障碍

- 底层基于 React Aria `Toolbar`，输出 `role="toolbar"` 与对应的 `aria-orientation`。
- 必须为每个 `Toolbar` 提供 `aria-label` 或 `aria-labelledby`（如“格式工具栏”），每个 `ToolbarGroup` 也可补充 `aria-label` 说明子分组用途。
- 工具栏内的纯图标按钮与 `ToggleButton` 必须提供明确的 `aria-label`，开关态由 `aria-pressed` 向读屏播报。
