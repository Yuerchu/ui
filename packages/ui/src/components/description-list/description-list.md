## 何时使用

- 在详情页、侧栏抽屉、订单确认或资源属性面板中展示只读的“名称—值”清单时使用。
- 默认采用横排（`layout="horizontal"`），左侧名称按统一宽度对齐，当容器宽度小于 `420px` 时通过容器查询自动回落为竖排，放进窄抽屉或手机端也无需额外适配。
- 多字段汇总可切到 `layout="grid"`（配合 `columns` 与 `DescriptionItem` 的 `span` 跨列长文本）；需要完整外框卡片感时设置 `variant="bordered"`。
- 字段值为 `null`、`undefined` 或空字符串时，组件统一展示 `emptyText`（默认“—”），数值 `0` 会原样显示。
- 开启 `isLoading` 后，字段名称依然照常渲染，仅把字段值替换为骨架占位，让用户先看到详情结构，加载完成时页面高度不会跳动。

## 何时不用

- 每一行对应一个可编辑开关或设置项时，请使用 `SettingsList` / `SettingsRow`。
- 需要展示多条同结构记录并支持排序、勾选或分页时，请使用 `Table` 或 `DataTable`。
- 需要突出展示少量关键数值指标时，请使用 `Stat`。

## 无障碍

- 底层采用原生 `<dl>`、`<div>` 分组、`<dt>` 与 `<dd>`，屏幕阅读器会清晰播报每个名称与对应值的关联关系。
- 可以在 `DescriptionList` 上传入 `aria-label` 或 `aria-labelledby` 标明详情区块的主题。
- 加载态在 `<dl>` 上设置 `aria-busy="true"`，并向屏幕阅读器提供隐藏的加载提示，同时将装饰性骨架标记为 `aria-hidden="true"`。
