## 何时使用

- 用于组织设置页面中的配置项，每行左侧展示名称与说明，右侧放置即时生效的开关、分段选择、下拉框或短输入框，并按功能分组成块。
- 当某项设置需要下钻进入下一层，或在当前页面切换详情面板时，使用 `SettingsNavRow`，可与普通控件行混排在同一分组内。

## 何时不用

- 需要完整填写后统一提交的表单，请使用标签位于上方的 Form。
- 仅包含少量简单开关且无需补充说明时，可直接使用自带标签的 Switch。
- 需要让整张条目卡片均可点击选择时，请改用 `variant="card"` 形态的 Radio、Checkbox 或 Switch。
- 跳转到拥有独立 URL、需要支持新标签页打开或复制链接地址的页面，请使用 Link，不要用导航行模拟链接。

## 控件关联与组合

- `SettingsGroup` 的 `heading` 可以不写：周围已有标题（子页面标题、抽屉标题）时，整组直接是一张卡片，不再重复同一句话。如果外层本身已有卡片、对话框或抽屉边框，请传入 `variant="plain"` 去掉分组外框，避免卡片套卡片。
- 放入 `SettingsRow`（`layout="inline"`）的 `Select` 默认以无外框的行内形态展示，整行均可点击展开选项；需要保留独立边框时可在 `Select` 上显式传入 `variant="outline"`。不建议在设置行中放置 `SegmentedControl` 或 `Tabs`（窄屏下容易挤压或横向滚动，可优先改用 `Select`）。
- 放入 `SettingsRow` 的文本输入项可配置 `TextField` 的 `mobile="sheet"`：桌面端直接内联输入，窄屏移动端自动切换为摘要触发行，点击整行弹出底部编辑面板。
- 放入 `SettingsRow` 的交互控件无需重复传入 `label`，行内的名称和说明会通过 React Aria Context 自动以 `aria-labelledby` 与 `aria-describedby` 关联至子控件，支持 Switch、Select、ComboBox、TextField、NumberField、SearchField、Slider、RadioGroup、CheckboxGroup 与 SegmentedControl。
- 按钮（如“更换头像”）自带文本标签，单个勾选框应改用 Switch，因此这两类控件不会自动接收行标签关联。如果是“查看日志”“复制版本信息”这类整行触发的导航或动作，优先使用 `SettingsNavRow`（可配 `icon`、`value` 与自定义 `trailing`），让整行都成为点击热区，不必在右侧再摆一个独立按钮。
- `SettingsNavRow` 配合 PageStack 使用时，建议调用 `onPress={(e) => void nav.push(next, e.target)}` 传入触发按钮本身，方便返回时恢复焦点；当前激活分支直接通过 `nav.child` 判断，无需额外维护一份选中状态。
- 设置项通常即时保存生效；若需要等待接口响应，保存失败时应通过 Toast 提示并恢复原值。
- 项名称建议使用名词短语（例如“邮件通知”），说明文字则交代开启或更改该设置后的具体影响。

## 键盘

- `SettingsRow` 容器本身不可聚焦，按 `Tab` 键会依次经过每行右侧的交互控件，具体按键操作遵循对应控件自身规范。
- `SettingsNavRow` 整行作为一个 `Tab` 停靠点，按 `Enter` 或空格打开对应详情，禁用状态下会自动跳过。

## 无障碍

- 写了标题的 `SettingsGroup` 渲染为带名称的 `section` 区域；不写标题时是没有名称的卡片。控件的无障碍名称与描述分别对应所在行的名称和说明。
- `SettingsRow` 的名称和说明采用普通文本而非 `<label>` 包裹，避免点击说明文字时误触切换右侧开关；若希望整行区域都能触发切换，请使用卡片形态的 Switch。
- `SettingsNavRow` 渲染为原生按钮，名称、说明与右侧 `value` 摘要按自然顺序组成按钮的可访问名称（满足可见标签与无障碍名称一致），前置 `icon` 与右侧箭头或尾标图标对读屏隐藏。名称与说明均只接受纯文本，按钮内不嵌套链接、开关或其他交互控件。
- 在主从视图中，可通过 `isCurrent` 为当前展示分支标出 `aria-current="page"`；高对比度模式下额外通过边框区分，不只依赖背景色。
