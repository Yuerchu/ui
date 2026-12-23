# 组件库设计规范

> 更新：2026-12-03

## 1. 定位

- `@yuerchu/ui` 是基于 React Aria Components、纯 CSS 语义 token 与 React 19+ 的组件库。
- 核心基础组件、样式 token、设计规范、检查器与公共工具以 Apache License 2.0 协议开源；业务区块（Blocks）、页面模板（Templates）与 AI 套件保留在内部，文档站提供在线预览。

## 2. 技术栈

| 层 | 选择 | 说明 |
|---|---|---|
| 框架 | **React 19+** | 不绑定特定应用框架；Next.js（App Router）使用 `NextUIProvider`，Vite / Tauri 等项目使用 `UIProvider` 传入路由函数 |
| 交互与无障碍 | **react-aria-components** | 焦点、键盘、ARIA、弹层定位、国际化统一由它处理 |
| 样式 | **纯 CSS + CSS 变量 + data 属性** | 组件不依赖 Tailwind；业务项目可自由搭配 Tailwind、CSS Modules 或原生 CSS |
| 动画 | CSS transition / keyframes + Motion（`motion`） | 内容替换、尺寸跟随内容、离开动画、共享高亮使用 Motion；数值统一来自 `lib/motion-tokens.ts`（见 §5.2、§5.5） |
| 图标 | 内置 SVG 图标（`lib/icons.tsx`） | 内部常用界面图标统一收拢在 `lib/icons.tsx`，不依赖外部图标包；业务代码可自行搭配 Keyline Icons（MIT）等图标库 |
| 正文字体 | 思源黑体 Noto Sans SC（可变字体，OFL） | 通过 `@fontsource-variable/noto-sans-sc` 按需引入 |
| 等宽字体 | Maple Mono（OFL） | 通过 `@fontsource/maple-mono` 按需引入 |
| 分发 | 自建 shadcn registry | `npx shadcn add` 从文档站 `/r/<名称>.json` 安装（公开基础组件免令牌，内部条目令牌鉴权） |

## 3. 目录结构

仓库里每个组件包含四个核心文件（由 `ui/struct-files` 检查），有内置界面文案的组件另附 `<名称>.strings.ts`。registry 分发给使用方的是 `.tsx`、`.css` 和 `.strings.ts`；`.md` 和 `.examples.tsx` 供文档站与测试使用。

```
packages/ui/src/
  components/<名称>/
    <名称>.tsx           # "use client"，组件 + props 类型 + TSDoc
    <名称>.css           # 样式，写在 @layer components 里
    <名称>.strings.ts    # 可选，内置中英文文案表
    <名称>.md            # 何时使用 / 无障碍（何时不用 / 键盘 / 动效按需写）
    <名称>.examples.tsx  # 示例：每个导出就是一个示例
  styles/
    tokens.css           # 基础色板 + 语义 token + 形状 / 字号 / 间距 / 动效
    base.css             # 焦点、选区、字体、滚动条等全局规则
    index.css            # 样式总入口（导入 base.css 与 tokens.css）
  lib/
    ui-provider.tsx      # 语言 + 路由 + Toast 区域
    next-ui-provider.tsx # Next.js 路由适配（组件库里唯一导入 next 的文件）
    fonts.ts             # 字体引入入口
    icons.tsx            # 组件库内置界面图标
    motion-tokens.ts     # 动效数值唯一来源（用于生成 tokens.css 动效段）
    motion.ts            # useMotionTokens / currentMotionTokens
    display-settings.ts  # 主题与动效运行时切换（useDisplaySettings）
    display-settings-script.ts # 首屏绘制前恢复主题与动效的内联脚本
    i18n.ts / format.ts / announce.ts / copy.ts / class-name.ts 等公共工具
```

完整 workspace（`packages/lint`、`packages/docgen`、`apps/docs`）见 §12.2。

## 4. Token

所有颜色、尺寸、动效都通过 token 引用，组件 CSS 里**不允许出现字面色值**。

### 4.1 分层

```
基础色板   --neutral-*、--blue-*、--green-*…     （Tailwind v4 默认值，原样抄录）
   ↓
语义层     --surface、--text-secondary、--accent…  （组件只引用这一层）
   ↓
组件层     --ui-button-bg: var(--ink) …           （可选；默认值必须引用语义层）
```

- 组件 CSS 里引用的变量必须存在：tokens.css 里定义的 token、`--ui-*` 组件层变量，或同一文件里声明的变量（`ui/css-known-token`）。拼错的变量让整条声明失效，浏览器不会报错。

### 4.2 颜色：语义层

| token | 亮色 | 暗色 | 用途 |
|---|---|---|---|
| `--background` | white | neutral-950 | 页面底色 |
| `--surface` | white | neutral-900 | 卡片、弹层 |
| `--surface-muted` | neutral-100 | neutral-800 | 悬停、分段控件底、info 底 |
| `--surface-sunken` | neutral-50 | oklch(17% 0 0) | 侧边栏、凹陷区域 |
| `--surface-inset` | 黑 4% | 黑 30% | 卡片或对话框底栏等“沉进表面”的凹槽以及托盘壳（Tray）。它采用半透明黑（`oklch(0% 0 0 / …)`），叠在任何 `--surface` 上都会比当前表面更暗。**不要改用 `--surface-muted`**，因为暗色模式下 muted 反而更浅，会让页脚浮起来。正文和次要文字在槽底上的对比度由 docgen 检查 |
| `--border` | neutral-200 | neutral-800 | 默认边框、分隔线 |
| `--border-strong` | neutral-300 | neutral-700 | 次按钮、标签、Composer 等装饰性轮廓：控件靠底色或文字就能认出来，不靠这条边框 |
| `--border-hover` | neutral-400 | neutral-600 | `--border-strong` 悬停时的边框 |
| `--border-control` | neutral-500 | neutral-500 | 输入框（含 TagField、OtpField、MentionField）、Select 触发器、勾选框、单选、开关关闭态的边框。边框就是这类控件的轮廓，需要 3:1（WCAG 1.4.11），`--border-strong` 不够 |
| `--border-control-hover` | neutral-600 | neutral-400 | `--border-control` 悬停时的边框（亮色更深、暗色更浅，总比静止时显眼） |
| `--scrollbar-thumb` | = `--border-hover` | = `--border-hover` | 全站细滚动条滑块颜色 |
| `--text` | neutral-950 | neutral-50 | 正文 |
| `--text-secondary` | neutral-550（oklch 52%） | neutral-400 | 次要文字。neutral-500 在 neutral-100 上只有 4.34、在 danger 浅底上只有 3.98，所以加了一级不在 Tailwind 色阶上的 550 |
| `--text-muted` | neutral-400 | neutral-500 | **仅限**禁用态（对比度 2.59，WCAG 对禁用态豁免）。占位文字是要读的，用 `--text-secondary` |
| `--ink` / `--ink-hover` / `--ink-active` | neutral-950 / 800 / 700 | neutral-50 / 200 / 300 | 主按钮、选中态、控件开启态 |
| `--ink-fg` | white | neutral-950 | Ink 上的文字 |
| `--control-on` / `-hover` / `-fg` | = ink 系列 | = ink 系列 | 勾选框、开关、单选的开启态；`data-control="accent"` 区域内换成 accent |
| `--control-track` | neutral-200 | neutral-700 | 开关、滑块轨道 |
| `--control-off` | neutral-500 | neutral-400 | 开关关闭态的圆点，和轨道 3:1 |
| `--accent` | blue-500 | blue-400 | 图形标记 |
| `--accent-strong` | blue-700 | blue-300 | 强调文字 |
| `--accent-subtle` | blue-500 · 12% | blue-400 · 16% | 浅蓝底 |
| `--accent-fg` | white | neutral-950 | 实心强调色块上的文字 |
| `--accent-glint` | white | white | 强调色块上的白色高光（亮暗模式均为白色，如滑块末端刻度） |
| `--accent-solid` / `-hover` | blue-600 / 700 | blue-400 / 300 | 带文字的实心强调色块，`data-control="accent"` 的开启态。白字在 blue-500 上只有 3.7，不够正文的 4.5 |
| `--info-bg` / `--info-fg` | neutral-100 / neutral-600 | neutral-800 / neutral-300 | info 状态，**用中性灰** |
| `--success-bg` / `--success-fg` | green-500 · 12% / green-800 | green-400 · 16% / green-300 | |
| `--warning-bg` / `--warning-fg` | amber-500 · 12% / amber-800 | amber-400 · 16% / amber-300 | 亮色用 amber-800，确保叠在选中灰底上仍满足 4.5 |
| `--danger` / `--danger-bg` / `--danger-fg` | red-600 / red-500 · 12% / red-700 | red-400 / red-400 · 16% / red-300 | |
| `--overlay` | 黑 32% | 黑 60% | 对话框、抽屉背后的遮罩层 |

半透明底色统一用 `color-mix(in srgb, <色> <比例>, transparent)`。

暗色模式由 `<html data-theme="dark">` 切换。没有设置 `data-theme` 时跟随系统偏好 `prefers-color-scheme`。

### 4.3 颜色使用规则

1. **主色采用 Ink（中性灰），而非蓝色。** Ink 只用于主操作和小面积的开启态，包括主按钮、开关、勾选框、单选和滑块填充。
   **“一组里选中了哪一个”不用 Ink**：分段控件和 Tabs pill 的选中项采用浮起的表面色块（`--surface` 加 `--shadow-resting`，置于 `--surface-muted` 底槽中）；没有底槽的分页当前页则用 `--surface-muted` 浅灰底加粗。选中态只需标明当前位置而非引导下一步操作，辨识度足够即可，视觉重量不能和主按钮一样重（2026-11 设计审计 #456）。“推荐”“新”这类角标用浅底深字（Badge 的 accent），不用实心黑。
2. **蓝色只做强调。** 允许出现的位置：焦点环、输入框聚焦边框、进度条、“进行中”状态、当前导航的指示条、未读圆点、链接、文字高亮、选区、图表第一组数据（`--series-1`，见 §4.10）、最新一个数据点。
3. **一个视图里，强调色只出现在一两处。**
4. **强调和状态用“浅底 + 深字”组合**（`--accent-subtle` 配 `--accent-strong`），实心蓝底白字尽量少用。白字在 blue-500 上的对比度只有 3.76，只适合大号文字或图标。
5. **控件想用蓝色开启态时要显式声明**：`data-control="accent"`，可以加在单个控件上，也可以加在一个区域上。实现上，组件的开启态统一用 `--control-on` / `--control-on-hover` / `--control-on-fg`，`data-control="accent"` 只是在那一层把它们换成 `--accent-solid` 系列（规则在 base.css），嵌套区域可以用 `data-control="ink"` 换回来。
6. **info 用中性灰，不能等于 accent。**
7. 对比度底线：正文 ≥ 4.5，图形元素和大号文字 ≥ 3。已验证的数值见文档站 Token 页（docgen 从 `tokens.css` 计算，不达标构建失败）。
8. **唯一的例外是文件图标（FileIcon）**：为了帮助辨认文件类型，它保留 material-icon-theme 的原色。这类图标只作辅助识别，因为文件名一定会同时写出，所以不受上面几条约束；其他图标（`lib/icons`）仍保持单色并跟随文字颜色。

### 4.4 形状：圆角（圆润档）

按用途命名，不按大小命名。

| token | 值 | 用途 |
|---|---|---|
| `--radius-control` | 14px | md 尺寸的按钮、输入框 |
| `--radius-item` | 10px | 列表行、步骤行 |
| `--radius-panel` | 20px | 卡片、弹层、下拉菜单 |
| `--radius-surface` | 28px | 对话框、抽屉 |
| `--radius-pill` | 999px | 徽章、标签 |

规则：

- **嵌套保持同心**：内层圆角 = 外层圆角 − 内边距。例如菜单项写成 `max(var(--radius-item), calc(var(--radius-panel) - var(--pad)))`。
- **按钮圆角跟着尺寸走**：sm 比 md 小 2px，lg 比 md 大 2px。

### 4.5 密度：控件高度（紧凑档）

| token | 桌面 | 触屏（`pointer: coarse`） |
|---|---|---|
| `--control-sm` | 28px | 36px |
| `--control-md` | 32px | 40px |
| `--control-lg` | 40px | 40px |

触屏设备由媒体查询自动加高，组件代码不需要判断。

### 4.6 间距

以 4px 为基数，只用这十个值：

`--space-1` 4 · `-2` 8 · `-3` 12 · `-4` 16 · `-5` 20 · `-6` 24 · `-8` 32 · `-10` 40 · `-12` 48 · `-16` 64

兄弟元素之间的间距用 flex / grid 的 `gap`，不用逐个元素加 margin。

**页面区块**（官网、落地页等长页面）另有一组随视口缩放的间距与宽度变量：

| token | 值 | 用途 |
|---|---|---|
| `--section-sm` / `-md` / `-lg` | 40→64 / 56→96 / 72→128px | 区块上下留白：紧凑 / 默认 / 首屏和收尾的行动号召。窄屏取小值，宽屏取大值（`clamp()`） |
| `--page-gutter` | 16→32px | 内容到视口左右边缘的最小距离 |
| `--content-prose` | 680px | 正文、常见问题这类长文字的最大宽度（一行约 40 个汉字） |
| `--content-default` | 1120px | 大多数区块的内容宽度 |
| `--content-wide` | 1280px | 功能网格、定价对比这类更宽的区块 |
| `--content-shell` | 1440px | 三栏文档站、知识库这类同时容纳导航、正文与目录的整页容器 |

### 4.7 字号

每个样式同时定义字号、行高和字重，写成 `font` 简写的 token，用的时候整组引用：`font: var(--text-body)`。

| token | 字号 / 行高 | 字重 | 用途 |
|---|---|---|---|
| `--text-hero` | 36→64 / 1.2 | 600 | 官网首屏大标题，随视口缩放，一页最多一个 |
| `--text-section` | 28→40 / 1.25 | 600 | 官网区块标题，随视口缩放 |
| `--text-lead` | 16→18 / 1.65 | 400 | 官网标题下面的引导段落 |
| `--text-display` | 36 / 44 | 600 | 页面级大标题，一页最多一个 |
| `--text-title-1` | 28 / 36 | 600 | 页面标题 |
| `--text-title-2` | 22 / 30 | 600 | 区块标题 |
| `--text-title-3` | 18 / 26 | 600 | 卡片、对话框标题 |
| `--text-headline` | 16 / 24 | 500 | 列表项标题 |
| `--text-body` | 14 / 22 | 400 | 正文、表单、菜单 |
| `--text-body-lg` | 16 / 24 | 400 | 触屏上的输入框：iOS 在输入框字号小于 16px 时，聚焦会放大页面 |
| `--text-body-medium` | 14 / 22 | 500 | 按钮、字段标签 |
| `--text-small` | 13 / 20 | 400 | 次要信息、表格 |
| `--text-small-medium` | 13 / 20 | 500 | sm 按钮、紧凑标签 |
| `--text-caption` | 12 / 18 | 400 | 说明文字、徽章、时间 |
| `--text-code` | 13 / 20 | 400 | 代码块（使用 `--font-mono`） |
| `--text-emoji` | 22 / 30 | 400 | 单个表情字形；用系统 emoji 字体，不加载字体文件 |
| `--text-label` | 11 / 16 | 500 | 全大写分组标签，加 6% 字距 |

规则：

- **中文正文不加负字距**，否则字会挤在一起。`--tracking-tight: -0.012em` 只用于 22px 以上的标题。
- 官网的三个字号（`--text-hero`、`--text-section`、`--text-lead`）只用在 block 里，应用界面用固定字号的那一组。随视口缩放用 `clamp()`，行高写成倍数，字号变了行距跟着变；中文行高不低于 1.2。
- 只用 400、500、600 三档字重。
- 数字需要对齐时加 `font-variant-numeric: tabular-nums`。

### 4.8 字体

```css
--font-sans: "Noto Sans SC Variable", system-ui, sans-serif;
--font-mono: "Maple Mono", "Noto Sans SC Variable", ui-monospace, monospace;
```

- 字体通过 Fontsource 的 npm 包引入（`@fontsource-variable/noto-sans-sc`、`@fontsource/maple-mono`）。这两个包已完成分片，浏览器只下载页面用到的字符子集，经由应用构建工具打包并从同源加载。
- 行内代码的字号用 `0.92em` 左右，和思源黑体的字面大小是否匹配见 §13。
- **等宽字体默认关闭连字**（`font-variant-ligatures: none`），避免 API Key、ID、哈希值被误读。代码块可以用 `data-ligatures` 开启。
- 代码里的中文会回落到思源黑体，不保证和英文对齐。日志面板、终端这类必须严格对齐的组件，以后单独加载 Maple Mono CN（需要切片）。
- **以后换字体只改 `--font-sans` 一行。** 曾考虑过 MiSans，但它的协议禁止修改字体（切片也算）和单独分发字体文件，所以暂不使用。

### 4.9 阴影

| token | 用途 |
|---|---|
| `--shadow-resting` | 次按钮、分段控件选中项，表现微微浮起 |
| `--shadow-raised` | 悬停的卡片 |
| `--shadow-floating` | 弹层、菜单、对话框 |

暗色模式下阴影要加深。`--shadow-floating` 在暗色下额外叠加一圈 1px 的 `--border`，否则弹层边缘看不清。

### 4.10 图表配色

图表的分类颜色（哪条线、哪根柱子是哪个系列）用 `--series-1` 到 `--series-4`：

| token | 亮色 | 暗色 |
|---|---|---|
| `--series-1` | 蓝（= accent，blue-500） | 同左 |
| `--series-2` | 橙（orange-600） | 同左 |
| `--series-3` | 青绿（emerald-600） | 同左 |
| `--series-4` | 紫（violet-500） | violet-400（violet-500 在暗色背景上不到 3:1） |

- **按顺序分配，不循环，颜色跟着系列走**：第一个系列永远是 `--series-1`。筛选掉一些系列时，剩下的不换颜色。
- **数量上限**：柱状、折线、堆叠图最多 4 个系列，散点、气泡、地图、小多图最多 3 个（因为任意两个点都可能挨着，而第 1 组蓝和第 4 组紫在色觉障碍下分不清）。超出上限的数据可以合并成“其他”，或者拆成多张图。
- **校验过**：数值经 dataviz 校验器检查（含 OKLab 色差和 Machado 2009 色觉模拟），要求相邻系列在色觉障碍下 ΔE ≥ 10、正常视觉下 ΔE ≥ 24，且所有系列对卡片底和页面底的对比度 ≥ 3:1（docgen 也会检查对比度）。改动数值后需重新运行校验器。
- **两个以上系列一定有图例**，4 个以内再加直接标注；数值、标签、图例的文字用文字 token（`--text`、`--text-secondary`），不用系列色。
- **不和状态色混用**：系列色不表示好坏。状态（成功 / 警告 / 危险）用 `--success-*` 等，并且一定带图标或文字。橙色系列和警告色、青绿系列和成功色同属一个色系，放在一起时靠图标和文字区分，不依赖颜色本身。
- 第 1 组蓝也是 accent：一个视图里图表本身就占了强调色，页面其他地方少用蓝色（§4.3 第 3 条）。

### 4.11 装饰：不要“AI 生成感”

一眼看上去像生成出来的界面，多半是靠装饰撑场面。下面这些不用来装饰：

- **渐变**：渐变文字（`background-clip: text`）、渐变按钮、渐变卡片底、紫到蓝的渐变。底色用平的 surface token，层次靠 surface 的深浅和阴影 token（§4.9）。
- **发光和模糊**：文字和卡片外发光、装饰性的 `text-shadow`、背景里模糊的色块。
- **悬停放大**：悬停只改颜色、边框或阴影（卡片用 `--shadow-raised`），不放大、不上浮。按下才缩放，而且只缩小到 `--press-scale`（`ui/css-no-hover-grow`）。
- **字重**：只用 token 里的 400–600，没有 800–900 的大粗标题（字重只能经 `font: var(--text-*)` 设置，`ui/css-font-token` 已保证）。
- **一直在动的东西**：无限循环的动画只用于表示正在进行的状态，比如加载转圈（`--dur-spin`）、等待闪光（`--dur-shimmer`）和可暂停的标志墙（`--dur-marquee`），不要用呼吸、脉冲或跑马灯作纯点缀（见 §5.2 最后一条）。

组件库里已有的几处是表示状态的，不算装饰：StreamingText、ThinkingState、ToolCallCard 的渐变文字闪光表示“正在生成”；Composer 的流光边框表示“正在回复”；输入框聚焦的 `--focus-glow`。新增同类效果时，先说清它表示什么状态，状态结束时停下。

## 5. 动效

### 5.1 两种模式

| 行为 | 标准 | 减弱 |
|---|---|---|
| 按下反馈 | 颜色变化 + 缩放到 `--press-scale`（0.97） | 只变颜色 |
| 进场 / 退场 | 淡入 + 位移 / 缩放 | 只淡入淡出，或瞬间切换 |
| 循环动画（呼吸点、闪光） | 播放 | 停止 |

- 模式由 `<html data-motion="standard | reduced">` 切换。没有设置时跟随系统的 `prefers-reduced-motion`。
- **组件里不写任何判断分支**：减弱模式只是换一组 token 值（如把 `--press-scale` 设为 1、把位移和尺寸变化的时长设为 0），CSS 直接引用 token 即可，JS 动画则通过 `lib/motion` 的 `useMotionTokens()` 获取替换后的值。整个库只有 `lib/motion.ts` 会判断当前模式（`ui/no-reduced-motion-branch`）。
- 弹层的触发按钮（带 `aria-haspopup`、`aria-expanded` 的按钮）**即使在标准模式下也不缩放**，否则弹层会按缩小后的尺寸定位。

### 5.2 Token

动效数值的唯一来源是 `packages/ui/src/lib/motion-tokens.ts`（包含时长、缓动、弹簧、按下缩放、内容替换的模糊与位移，以及减弱模式下对应的替换值）：

- JS 动画（Motion）通过 `lib/motion` 的 `useMotionTokens()`（渲染里）或 `currentMotionTokens()`（事件回调里）取值。
- `tokens.css` 里的“动效”一段以及两份减弱动效覆盖由 `pnpm docgen` 从该文件生成（即 `/* @generated motion */` 圈起来的部分），不要手改；提交前的 `docgen --check` 发现不一致会报错。
- `--ease-spring` 是用 Motion 的 `spring()` 按同一组弹簧参数采样出来的 `linear()`，`--dur-spring` 是这条弹簧含余震的总时长，因此 CSS 和 JS 的弹簧使用的是同一条曲线。

| token | 值 | 用途 |
|---|---|---|
| `--dur-instant` | 120ms | 按下 |
| `--dur-fast` | 160ms | 悬停颜色、退场、内容替换的淡入淡出 |
| `--dur-standard` | 240ms | 进场 |
| `--dur-considered` | 480ms | 宽高变化 |
| `--dur-spin` | 800ms | 加载图标转一圈；减弱模式下放慢到 1600ms，但不停（表示进度，属于必要动效） |
| `--dur-shimmer` | 1600ms | 骨架屏闪光；纯装饰，减弱模式下为 0（停止） |
| `--dur-linger` | 1200ms | 数值变化差值提示（如 `+18`）的停留时长；减弱模式下保持不变 |
| `--dur-marquee` | 40000ms | 标志墙这类横向滚动走一圈；纯装饰，减弱模式下为 0（不滚），并且必须能暂停（WCAG 2.2.2） |
| `--dur-carousel` | 5000ms | 轮播自动翻页间隔；减弱模式下为 0（不自动翻页），手动控制仍可用 |
| `--ease-standard` / `--ease-enter` / `--ease-exit` / `--ease-linear` | 三次贝塞尔 / linear | 已在屏幕上的变化 / 进场 / 退场 / 循环动画 |
| `--ease-spring` + `--dur-spring` | 弹簧 visualDuration 0.35s、bounce 0（不回弹） | 位移、缩放以及随内容变化的尺寸。表示状态的控件或数值（开关、宽高、进度等）落位时不冲过头，因为冲过头会短暂显示出不真实的状态 |
| `--press-scale` | 0.97 | 按下缩放 |
| `--enter-distance` / `--enter-scale` | 4px / 0.98 | 弹层进场位移与起始缩放；减弱模式下为 0px / 1 |
| `--swap-blur` / `--swap-distance` / `--swap-scale` | 4px / 4px / 0.6 | 同一位置的内容替换：新内容从模糊中升起或放大，旧内容反向离开 |

规则：

- 退场比进场快，颜色变化用 `--dur-fast`，位移和缩放则使用 spring 曲线。
- **一次交互是一个连续的动作**：状态变化是一次空间上的移动，不要拆成先淡出、再滑动、再缩放几段各自计时。
- **尺寸只在内容变了的时候做动画**：当文字变化或面板展开时，宽高使用弹簧过渡；如果是网页字体晚到、父元素重排或窗口缩放引起的尺寸变化，则直接跳到新值，否则首屏会晃动。
- **会动的元素保持挂载**：换 `key`、在两种元素之间切换、在渲染函数里定义组件，都会让元素重新挂载，动画从头开始、焦点丢失。
- **逐个错开（stagger）总时长不超过约 0.4s**：只有新出现的那几项按阅读顺序错开，留下的不等。
- **一个页面最多一段编排过的进场**；不给每个区块都加滚动出现，循环动画只用来表示实时状态。

### 5.3 字段内的小元素

- 错误信息、大写锁定这类提示出现时：淡入并下移 4px，`--dur-standard` + `--ease-enter`。它们是新挂载（或内容从空变为有）的元素，用 CSS `animation` 而不是 `transition`。
- 同一位置的两个图标互换（例如显示 / 隐藏密码）：两个图标叠放，交叉淡化（`--dur-fast`）并缩放（`--dur-spring` + `--ease-spring`），不要直接替换元素。
- 减弱模式下 `--dur-standard`、`--dur-spring` 为 0：提示直接出现，图标只剩淡化。

### 5.4 弹层进退场

React Aria 的 Popover、Modal 在进场和退场时分别加上 `data-entering`、`data-exiting`，并会等 CSS 动画播完再卸载组件。所以直接用 CSS keyframes 写动画即可，不需要动画库。

### 5.5 JS 动画用 Motion

CSS transition / keyframes 能做的（颜色、按下、弹层进退场、循环动画）继续用 CSS。下面这些 CSS 做不好，用 [Motion](https://motion.dev)（`motion` 包，MIT），不自己写：

- **内容替换**：当图标需要切换时，让旧图标离开、新图标进入（使用 `AnimatePresence`），正在离开的图标加上 `aria-hidden`。文字替换则使用 `lib/text-morph` 的 `TextMorph`，它会逐字增量过渡，相同的字留下来平移（`layout`），不同的字进出；读屏会读取视觉上隐藏的完整文字。
- **尺寸跟着内容走**：文字变长变短、面板展开到实际高度，用弹簧过渡，中途再变化时从当前位置接着走，不重新开始。
- **离开动画**：列表项、标签被删掉时先退场，旁边的元素再补位。
- **在元素之间移动的高亮**（`layoutId`），拖放后归位。

规则：

- 时长、缓动、弹簧一律来自 `useMotionTokens()` / `currentMotionTokens()`，不写字面数值；也不要用 `getComputedStyle` 读 `--dur-*`（`ui/no-reduced-motion-branch`）。
- 不用 Motion 自己的 `useReducedMotion` 和 `MotionConfig reducedMotion="user"`：它们只认系统偏好，不认 `data-motion`。
- 首次渲染不播进场动画（`AnimatePresence initial={false}`），服务端渲染的结果和水合后一致。
- **手势松手后的归位用 `springGesture`**，不用 `spring`：Motion 里用时间定义的弹簧会丢掉初速度，甩一下松手时动作会断开。`springGesture` 是同一条弹簧的刚度 + 阻尼写法，接着拖动的速度走。

## 6. 样式写法

### 6.1 层叠顺序

```css
/* 项目的 globals.css 第一行 */
@layer theme, base, components, utilities;
```

- 组件样式全部写在 `@layer components` 里。
- Tailwind v4 的工具类在 `utilities` 层，优先级更高，所以项目里写 `className="px-6"` 能直接覆盖组件样式，不需要 `!important`，也不需要 tailwind-merge。

### 6.2 类名

- 组件根元素：`.ui-<组件名>`，例如 `.ui-button`
- 子元素：`.ui-<组件名>__<部位>`，例如 `.ui-button__icon`
- **不用修饰类**（比如 `.ui-button--primary`），变体和状态一律用 data 属性。

### 6.2.1 组件之间的覆盖

- 一个组件需要覆盖另一个组件的样式时（比如 Select 调整 Popover 的内边距，或 Dialog 将 Button 放到右上角），**不要依赖两个优先级相同的类名**，否则最终生效哪条取决于 CSS 加载顺序，而开发和生产构建的顺序并不一致（Menu 的最小宽度就曾在生产构建中失效）。
- 被覆盖的一方只**读取**变量并提供默认值，不要声明变量本身（例如 `padding: var(--ui-popover-padding, var(--space-3))`），只由使用方来设置变量。
- 修改普通属性（如 `position`、`margin`）时，选择器需带上自己的根类名（例如 `.ui-dialog .ui-dialog__close`），使其优先级高于 `.ui-button`。
- 浏览器测试（`apps/docs/e2e`）跑的是生产构建，能发现这类问题。

### 6.3 状态选择器

| 用 | 不用 | 原因 |
|---|---|---|
| `[data-hovered]` | `:hover` | React Aria 会排除触屏上“粘住”的悬停 |
| `[data-pressed]` | `:active` | 键盘触发和指针触发都会生效 |
| `[data-focus-visible]` | `:focus-visible` | 和 React Aria 的焦点管理保持一致 |
| `[data-disabled]` | `:disabled` | 在非 button 元素上也能用 |

我们自己定义的属性：`data-variant`、`data-size`、`data-tone`、`data-control`、`data-icon-only`。等待状态用 React Aria 自带的 `data-pending`。

**禁用态必须压过悬停态**：悬停样式统一写成 `[data-hovered]:not([data-disabled])`。

### 6.4 组件层变量

需要单独定制的组件，在根元素上声明自己的一组变量，默认值引用语义层：

```css
@layer components {
  .ui-button {
    --ui-button-bg: var(--surface);
    --ui-button-fg: var(--text);
    background: var(--ui-button-bg);
    color: var(--ui-button-fg);
  }
  .ui-button[data-variant="primary"] { --ui-button-bg: var(--ink); --ui-button-fg: var(--ink-fg); }
}
```

### 6.5 滚动条

- 全站只有一种滚动条：细（`scrollbar-width: thin`），滑块 `--scrollbar-thumb`，轨道透明。定义在 base.css，整页和所有 `overflow: auto / scroll` 的容器自动使用。
- `scrollbar-gutter: stable` 仅按需用于整页文档流滚动（如文档站自身样式的 `html`）或明确需要对称留槽的居中滚动视口（`stable both-edges`），**不对组件内部的弹窗、抽屉、弹层、列表、表格、代码块等局部滚动容器统一预留槽位**：在 Windows 等经典滚动条平台上，未溢出容器常驻的 8–11px 右侧空槽会截断贴边底栏（如 `DialogFooter` 的 `--surface-inset` 槽底）与整行底色，并造成内容右缘视觉偏宽。同时禁止在禁用纵向滚动（`overflow` / `overflow-y` 为 `hidden` / `clip` / `visible`）的容器上声明 `scrollbar-gutter: stable`（`ui/css-scrollbar-gutter`，CSS Overflow 3 中 `hidden` 仍是滚动容器，会白白占出空白槽）。`base.css` 不对 `html` 全局写 `scrollbar-gutter: stable`，弹窗锁滚动由 React Aria 自动处理，不手写 `padding-right` 补丁。
- 纵向滚动容器必须建立定位包含块（`position: relative` / `absolute` / `fixed` / `sticky` 或 `contain: layout`，`ui/css-scroll-containing-block`），内置 `VisuallyHidden` 隐藏输入控件的组件（`Switch`、`Checkbox`、`Radio` 等）同样在根元素声明 `position: relative`，防止 `position: absolute` 后代逸出滚动裁剪区、撑出双重全局滚动条或在聚焦时把外层容器误滚出大块空白。
- 组件和文档站的 CSS 不写 `scrollbar-width`、`scrollbar-color`、`::-webkit-scrollbar`（`ui/css-scrollbar`）：既不改回浏览器默认，也不另起一套，也不隐藏（A11Y.md §2）。
- 页面里需要一块固定高度的滚动区域时用 ScrollArea（可聚焦、有名称）；弹层、表格、代码块、侧边栏自带滚动。
- 浏览器测试检查每个页面上所有可滚动元素（包括整页）都用的是这套滚动条。

### 6.6 容器查询

- 组件按自己的宽度（而不是视口）调整排版时用容器查询：在组件根元素上写 `container-type: inline-size`，规则写 `@container (width < …)`。组件会被放进侧边栏、弹层、对话列等各种宽度里，媒体查询判断不了。
- 声明了 `container-type: inline-size`（或 `size`、`container: 名称 / inline-size`）的规则必须同时写 `width` 或 `inline-size`（`ui/css-container-width`），因为容器不再按内容决定自身宽度，放进收缩包裹的父元素（flex 子项、`fit-content`、居中的示例区）时会缩成 0。

### 6.7 层级（z-index）

| token | 值 | 用在 |
|---|---|---|
| `--z-sticky` | 10 | 吸顶的表头、侧边栏里吸附的元素 |
| `--z-overlay` | 100 | 对话框、命令面板、抽屉和它们的遮罩 |
| `--z-toast` | 200 | Toast：在对话框上面，打开对话框时也能看到 |

- 跨组件的层级只用这三个；组件内部的前后关系（例如标题吸附在内容上面）只用 -1、0、1、2（`ui/css-z-index-token`）。
- React Aria 的 Popover、Menu、Tooltip 不设 z-index：它们挂在 body 最后，按出现顺序叠在对话框上面。
- 不另做“比 popover 再往前一层”的浅底表面色：菜单盖在弹层上依靠挂载顺序和 `--z-overlay`，不靠再浅一档的底色。
- **安全区与浮层偏移**：`tokens.css` 在 `:root` 上提供 `--ui-safe-top` / `-right` / `-bottom` / `-left`（默认读取 `env(safe-area-inset-*, 0px)`）以及 `--ui-toast-top` / `-bottom`、`--ui-notification-top` / `-bottom`。WebView 或桌面外壳需要覆盖安全区与浮层边距时，直接覆写这些根变量，不覆写组件类名。

### 6.8 托盘壳（Tray）

用于仪表盘列表、设置分组、部署记录这类“多行列表嵌套在托盘容器内”的外壳。Card 是一张包含标题、说明和正文的扁平卡片，而托盘则是一个凹槽：面板紧贴外壳的左、右、底三边，只在顶部留出一条标题带。组件 API 保持具名导出（`Tray`、`TrayPanel`、`TrayRow` 等），不采用点号复合写法。

组件实现遵循以下规则：

- **三边贴齐、顶边露出。** 外壳用来承托内部面板，而不是在四周画一圈描边。标题带不另铺底色，底下也不加分隔线，顶上露出的那一条本身就是标题区域。
- **底角不画。** 面板底角由壳的 `overflow` 裁到外壳圆角。
- **同心圆角。** 内层 = 外壳 − 内边距，同 §4.4。
- **行间发丝由面板画**，行不知道自己是不是第一行。
- **四种嵌法**：列表行直接放入托盘；细槽里放单张图或单张表时中间不分行；需要四边留凹槽且底栏有动作时，为底栏铺 `--surface-inset`；如果面板已经处在有边框的容器里，就不再画第二道边。

## 7. 组件 API 约定

### 7.1 通用 props

| prop | 取值 | 说明 |
|---|---|---|
| `variant` | `primary` / `secondary` / `ghost` / `destructive` | 不用 `danger` |
| `size` | `sm` / `md` / `lg` | 默认 `md` |
| `tone` | `neutral` / `accent` / `success` / `warning` / `danger` | 徽章、提示条等状态类组件（具体支持子集以组件 Props 为准；中性信息态用 `neutral`，对应 CSS 变量 `--info-bg` / `--info-fg`） |
| `icon` / `iconRight` | `ReactNode` | 用法 `icon={<Bell />}`。只有图标没有文字时，必须提供 `aria-label` |
| `isPending` | `boolean` | 沿用 React Aria 的命名。**保持可聚焦**、拦截点击、聚焦时读屏播报状态变化，由 React Aria 处理 |
| `ref` | | React 19 直接当 prop 传，不用 `forwardRef` |
| `className` | `string` 或函数 | 接受 React Aria 的函数写法，用 `composeRenderProps` 和 `ui-*` 类名合并 |

### 7.2 组合方式

- **复合组件用具名导出**：`DialogTrigger`、`DialogTitle`，不用 `Dialog.Title` 这种点号写法。原因是 `"use client"` 组件在服务端组件里无法通过属性访问拿到子组件。
- **标题类 prop 不叫 `title`**：对话框标题叫 `heading`，分组标题叫 `header`。`title` 和会弹出浏览器原生提示的 HTML 属性同名，`ui/no-title-attr` 分不清组件会不会把它传到 DOM，一律拦下。
- 沿用 React Aria 的组件结构，不另造一套，例如 `Select` 下面有 `Button`、`SelectValue`、`Popover`、`ListBox`。
- 受控 / 非受控的命名沿用 React Aria：`value` / `defaultValue` / `onChange`，`isOpen` / `defaultOpen` / `onOpenChange`。
- 布尔 props 沿用 React Aria 的 `isDisabled`、`isInvalid`。和原生 HTML 的 `disabled` 写法不同，整个库统一采用这套命名。

### 7.3 框架集成

- 所有组件文件开头写 `"use client"`。在 Vite 等非 RSC 环境中，它只是一条无副作用的指令字符串，不影响构建。
- 主题和动效切换：根布局在 Next.js 中使用 `next/script`（`beforeInteractive`），在 Vite 中则通过 `transformIndexHtml` 写入 `index.html`，执行 `lib/display-settings-script` 的 `displaySettingsScript()` 以在首次绘制前恢复用户选择；设置界面使用 `lib/display-settings` 的 `useDisplaySettings()`（切换主题时临时关闭所有过渡，使颜色同步变化）。
- 根布局写 `<html lang="zh-CN">`，和 `UIProvider` 的语言一致：没有 `lang` 时读屏可能用英文语音读中文，字体回落到系统字体时可能选成日文字形。
- 根布局里放入 `UIProvider` 以固定语言（默认 `zh-CN`，否则 React Aria 会读取浏览器语言，导致服务端渲染与客户端不一致，多选的“和”以及日期格式也会变成英文），并通过 `navigate`（及可选的 `useHref`）接入客户端路由，使组件里的 `href` 不会触发整页刷新。Next.js 项目使用 `lib/next-ui-provider` 的 `NextUIProvider`。
- **不绑定框架**：组件和公共 `lib` 不导入 `next`（兼容 Next.js、Vite 与 Tauri），Next.js 的适配代码只放在 `lib/next-*` 中，并由 lint（`no-restricted-imports`）进行检查。
- 图片加载与优化由业务框架自行处理（如 Next.js 的 `next/image` 或原生 `<img>`），组件库不做额外封装。
- 已知注意事项：在 Next.js RSC 中，React Aria 的 `Table` 需放在客户端组件里渲染，否则服务端无法完整收集列定义。

### 7.4 加载态：已知的先画，只给数据留位置

加载中的页面应当保留真实页面的结构，只把还没返回的数据留出位置，而不是整页替换成一张独立的“骨架图”。因为按钮、标题和头像的位置在渲染前就已经确定，缺少的只是数据，所以：

- **确定会有、能用的元素**（新增按钮、筛选栏、表头、标签文字）：加载时照常渲染，可以操作。
- **确定会有、但要等数据才能用的**（“全选”、依赖选中项的批量操作）：渲染出来，`isDisabled`。
- **会不会出现取决于数据或权限的**（“删除”只有作者能看到）：不渲染，也不占位。先出现再消失比晚出现更糟。
- **数据本身**：在原位画同样形状、同样尺寸的占位块，数据到了再替换，布局不跳动。

**占位尺寸用已经知道的信息来估。** 上一屏已经知道的东西要带过来，不要用一个通用的默认值：

- 博客列表上写着“3000 字”，点进去正文的占位就按 3000 字的长度画，滚动条从一开始就是对的；标题如果列表里已经有，直接显示真实标题，不画占位。
- 列表、表格的行数：用上次的条数，或者分页大小；都不知道时用一屏能放下的条数。
- 头像、封面图：尺寸由组件决定，本来就是固定的。

**加载态是组件自己的状态，不另写一套骨架布局。** 有数据区的组件提供 `isLoading`（例如 `Stat`、`DataTable`）：标签、表头等已知部分照常渲染，只把数据部分换成同尺寸的 `Skeleton`。这样占位和真实内容的尺寸由同一份样式决定，使用方不用维护两份布局。需要估计尺寸的组件接受估计值（例如正文的字数、列表的条数）。

**时机和动效**（数值走 §5.2 的 token，减弱模式下直接替换）：

- 数据很快就到时不显示占位：等一小段时间还没到才显示，避免闪一下。
- 占位一旦出现，至少停留一小段时间再换成内容，避免“占位 → 内容”闪烁。
- 数据从缓存来时直接显示，不播放过渡。
- 内容按整块区域淡入替换占位，不按单元格逐个错开。

**每个数据区域都要设计全这几种状态**：

| 状态 | 做法 |
|---|---|
| 加载中 | 见上：已知的照常画，数据位置用同尺寸占位 |
| 空 | `EmptyState`：说清为什么是空的，给一个下一步 |
| 出错 | 在出错的地方就近显示 `Alert`，带重试；不要只弹一个 Toast |
| 成功 | **在原地确认**：按钮文字变成“已保存”、那一行更新、数值变化。用户自己刚点的前台操作不另弹 Toast；Toast 留给后台完成、别处发生的事 |
| 禁用 | 在旁边说明为什么，或者干脆不显示。“没有改动时保存按钮禁用”这种一看就懂的不用解释 |
| 内容过长 | 换行或截断，完整内容要能看到（展开、悬停提示、详情页） |

**处理中也有最短停留**：按钮的 `isPending`、操作中的转圈，请求很快就返回时也要停留一小段时间再切到结果，否则看起来像闪了一下，用户分不清是成功了还是没反应。和占位块的最短停留是同一个道理。

**无障碍**：加载中的区域写 `aria-busy`，并有一段读屏文字说明在加载什么（`Skeleton` 本身 `aria-hidden`）；加载完成后读屏能感知到内容出现。先渲染出来的控件必须真的能操作，或者明确禁用。

**服务端渲染**：已知的部分直接出现在服务端渲染的 HTML 里；只在数据缺口处用 Suspense，fallback 就是该组件的 `isLoading` 形态。

组件自己没有 `isLoading` 的数据区域，用 `Reveal` 包起来：它负责延迟显示、最短停留（`lib/motion-tokens` 的 `loading`）、交叉淡化和高度过渡、`aria-busy` 和读屏说明。自己画占位的组件（Table 的占位行、Avatar、Sparkline）用 `useLoadingPhase` 取同一套时机。

## 8. 无障碍

> 研究依据和细节见 `A11Y.md`。

**总原则：换皮不换骨。** 能用原生元素就用原生元素，只改样式，不改语义和行为。原生元素做不到的交互交给 React Aria。

- **焦点**：焦点环用 `outline: var(--focus-ring)`（2px `--accent`），偏移 `var(--focus-ring-offset)`（2px；会被裁切的容器里则写 `calc(-1 * var(--focus-ring-width))` 画在内部），且只在键盘操作时显示（`data-focus-visible`）。输入框聚焦时改为 accent 边框加 `var(--focus-glow)` 外发光（`ui/css-focus-ring`）。`base.css` 只为自身获得焦点的元素绘制焦点环（`[data-focus-visible]:focus`），而 React Aria 也会给包含焦点的容器（如 Select、Tabs 根节点和勾选框的 label）加上 `data-focus-visible`，这些容器不画焦点环；至于勾选框、单选和开关这类焦点位于隐藏 input 上的组件，则由组件自己把同样的焦点环画在方框或轨道上。注意不能只用 `box-shadow` 画焦点环，因为高对比度模式下它会消失。
- **选区**：`color-mix(in srgb, var(--accent) 28%, transparent)`。
- **禁止 `title` 属性**，由 lint 规则强制检查。
  - 只有图标的按钮必须写 `aria-label`，Tooltip 只做视觉辅助。
  - 截断的文字只在真的溢出时显示 Tooltip。
  - 图标 SVG 里不写 `<title>`，统一加 `aria-hidden="true"`。
- **Tooltip 里不放关键信息**，因为触屏设备上不显示 Tooltip。
- **读屏播报**：看不见的状态变化（已复制、已发送、第 3 步完成）用 `lib/announce` 的 `announce()`，不要在组件里放隐藏的 `role="status"` 或 `aria-live`（`ui/no-hidden-live-region`）。因为隐藏区域的文字不变时第二次不会播报，对话框打开时放在外面的区域也读不出来；而 React Aria 的播报器每条都会追加一个节点，也不会被对话框隐藏。至于界面上可见的状态文字，则可以直接使用 `role="status"`。
- **表单错误**：浏览器自带的校验气泡已由 React Aria 屏蔽，错误统一用 `FieldError` 显示。
- **密码框**：
  - 必须是原生 `type="password"`。
  - “显示密码”切换的是 `type` 属性，并且始终设置 `spellcheck="false"`，防止拼写检查把密码发到云端。
  - `autocomplete` 要写对，不能禁止粘贴。
  - 完整规范见 `A11Y.md` 第 3 节。
- **验证码输入框**：只用一个原生 input，设置 `autocomplete="one-time-code"`，6 个格子只是视觉效果。
- **浏览器默认控件**：可以替换数字箭头、搜索清除按钮、Edge 的显示密码按钮；**不要隐藏** Safari 的密码填充图标；不要用 `autocomplete="off"` 禁用自动填充；不要全局 `user-select: none`。
- **高对比度模式**：需要显示边界的元素用 `1px solid transparent`，不写 `border: none`；靠背景色表示状态的控件，要在 `@media (forced-colors: active)` 里补充样式。
- **只在悬停时出现的操作**，必须同时在 `:focus-within` 时显示，在触屏上常显。
- **手机上**：
  - 不锁缩放：viewport 里不写 `maximum-scale`、`user-scalable=no`，Next.js 的 `viewport` 导出里不写 `maximumScale`、`userScalable: false`（WCAG 1.4.4，`ui/no-zoom-lock`）。
  - 高度跟着视口走时用 `dvh`，不用 `vh`：手机浏览器的地址栏收起前，`100vh` 比可见区域高，底部会被挡住（`ui/css-no-vh`）。
  - 触屏上可输入的元素字号不小于 16px（`@media (pointer: coarse)` 里换成 `font: var(--text-body-lg)`），否则 iOS 聚焦时会放大页面（§4.7；浏览器测试 `touch-input.spec.ts` 检查全站）。
- 每个组件的文档里必须写明支持的键盘操作。
- **复制**：用 `lib/copy` 的 `useCopy`（按钮显示已复制 / 复制失败，并播报）或 `copyText`。不直接调用 `navigator.clipboard`（`ui/no-direct-clipboard`）：非 HTTPS 页面里它不存在，被拒绝时也会失败。
- **输入法组合态**：键盘提交或快捷键处理用 `lib/ime` 的 `isImeComposing(e)`，不要只判断 `isComposing`（`ui/ime-composing-guard`）：macOS Safari 按 Enter 确认原字母上屏时会先派发 `compositionend` 再派发 `keydown`，此时 `isComposing` 已为 `false` 但 `keyCode` 仍为 `229`。
- **格式化跟随语言**：有固定写法的数值使用 `lib/format` 的 `useFormat()` 统一处理，包括时长、token 数、文件大小、百分比（取整后是 0 时写“<1%”）、金额（窄符号）、单位、相对时间和列举；普通数字、日期和排序则使用 React Aria 的 `useNumberFormatter`、`useDateFormatter` 或 `useCollator`，它们都会读取 UIProvider 的语言设置。不要在组件里写死 `"zh-CN"`（`ui/no-hardcoded-locale`），也不要手拼 `"$" + toFixed()` 或 `${n}%`。
- **界面文字跟随语言**：组件自己显示或播报的文字（例如“关闭”“已复制”“加载中”以及读屏名称的默认值）写在同目录的 `<名称>.strings.ts` 中，并用 `lib/i18n` 的 `defineStrings` 同时提供中英文两份（英文的键和参数由类型检查保证与中文一致），组件内通过 `useStrings` 获取。语言跟随 UIProvider 的 `locale`：`zh-*` 用中文，其余用英文。带数量或名字的句子要写成函数而不要直接拼接字符串（因为中英文的语序和单复数规则不同）。使用方可能需要覆盖的文字要做成 prop，默认值从文案表取值，并在 `@default` 中写明中文和英文。组件里不能写死中文（`ui/no-hardcoded-text`；抛出的错误和控制台信息除外）。
- **长文本换行**：base.css 在根上设了 `overflow-wrap: break-word`，长网址、长英文单词在宽度固定的容器（对话框、Toast、表单）里会换行，不会撑出横向滚动。它不影响元素的最小宽度计算，所以在 flex 子项里还要给文字容器写 `min-width: 0`；按内容决定宽度的容器（`fit-content`）不受它影响。
- RTL 布局暂不支持。样式里尽量写逻辑属性（`margin-inline-start`、`inset-inline-end`），给以后留余地。

## 9. 图标

- 组件库内置常用界面图标（chevron、check、x、spinner 等），统一放在 `packages/ui/src/lib/icons.tsx`，按需以具名组件引入，组件自身不直接手写零散 SVG。
- 组件库不依赖 `@keyline-icons/react`；业务代码可以自由使用 Keyline Icons 或其他图标库。
- 内置图标统一采用 stroke 圆角风格、24 网格，并默认附带 `aria-hidden="true"`。
- 图标尺寸由组件 CSS 控制：`width / height: var(--icon-size)`，颜色继承 `currentColor`。

## 10. 组件文档与文案规范

### 10.1 章节结构与页面分工

文档站会把组件文件头的 `@packageDocumentation` 导语、示例说明、组件与 Props 表、以及 `.md` 拼在同一页展示。各部分分工明确，不重复说同一件事：

- **`@packageDocumentation`（一句话导语）**：直接说明这个组件用来做什么，不必强套“组件名：……”的固定开头，也不把所有字段或内部 CSS 技巧塞进导语。
- **Props TSDoc**：说明每个属性的含义、取值和默认值。常规可选属性不用反复写“不写就不显示”。
- **示例注释（`.examples.tsx`）**：简要说明这个示例演示了什么场景，不把组件文档里的设计原则或无障碍说明再抄一遍。
- **`.md` 使用说明**：只写代码和 Props 表表达不了的内容，不要另开 `## 写法` 或 `## 用法` 把 Props 表重抄一遍；只在需要交代多属性联动、受控搭配或容易踩坑的边界行为时才单列小节。

`.md` 的二级标题要求（`ui/struct-md-sections`）：

- **必填**：`## 何时使用`、`## 无障碍`。
- **按需**：`## 何时不用`、`## 键盘`、`## 动效`，以及必要的专题小节。有实际内容才写，没有就省去，不要为了凑齐标题硬写“- 无。”、“- 没有自己的动效。”或硬拉毫不相干的组件作对比。
- 写 `## 动效` 时，说明标准模式和减弱模式各自的视觉表现。

### 10.2 面向使用者，不泄露内部备忘

面向使用者的组件、block、模板 `.md` 里不写内部研发备忘（`ui/struct-md-no-internal-ref`）：

- 不出现内部调研备忘与竞品对照记录（如“设计参考……”、“只借决定”、“不学：”、“不做：”）。这类记录留在内部文档或 PR 描述里，不写进面向使用者的组件文档。
- 不必向调用方解释内部 CSS 实现技巧（例如“靠伪元素铺满卡片”），也不把立项讨论（例如“不只是某一个应用”）写进公开说明。

### 10.3 中文措辞与标点

- **自然用句，不用电报体**：正常使用连词（如果、因为、比如）和逗号衔接，不把所有因果、条件和举例都压缩成连续的冒号和分号，也不在一句话里嵌套多层括号。
- **统一中文弯引号**：中文正文统一使用全角弯引号 `“…”`（嵌套时用 `‘…’`），不在中文里夹用英文直引号 `"`，也不混用直角引号 `「…」`。
- **措辞平实，避免伪口语和英文直译**：
  - 直接用前端和中文产品里的常规说法：用“悬停”不用“指着”，用“确认 / 批准”不用“点头”，用“仅作视觉装饰 / 仅读屏可见”不用“只给眼睛看 / 只给读屏”，用“传入 `X` 时 / 默认……”不用“写了 `X` 时 / 不写时”。
  - 不写缺主语的英文直译句（如 `- 是一个 grid`）和生硬的 ARIA 直译（如“是以……命名的区域”、“没有有货的 SKU”）。
  - 少用反复对仗的“是 X，不是 Y”式箴言和居高临下的说教（如“禁用前先想清楚”）。
- **不做多余的免责声明**：纯前端 UI 组件不负责服务端落库、计费或支付是默认常识，不必在每个组件里反复强调“由使用方处理”或“组件只负责展示”。只有容易引发误解或安全隐患的边界（例如 `Paywall` 前端隐藏不等于权限校验、金额不做浮点计算）才需要点明。

### 10.4 内置文案表（`*.strings.ts`）

先写符合国内真实软件习惯的中文界面文案，再配英文，不从英文句子逐词反译成生硬中文。例如请求失败写“提交失败，操作尚未执行”，不写“决定没有发出去，什么都没有运行”；立即发送按钮写“立即发送”，不写“现在”。

### 10.5 示例数据（`*.examples.tsx`）

示例尽量选用贴近国内日常场景、彼此不同的真实业务数据（例如图书借阅、课程排期、摄影图库、报销审批、工单流转、播客专辑等），避免全库反复复用同一批假人名（如林夏、何雨、林小满、周可、陈一舟、林知远）、同一个假项目或假商品（如 `foxline`、四盘位 NAS、`示例数码旗舰店`），也避免“14 天免费试用，不需要绑定信用卡”这类照搬海外 SaaS 的宣传语。

## 11. AI 规则文档

主开发仓的 AI 协作规则维护在根目录 `AGENTS.md`，规范正文不重复维护第二份。使用方项目接入本组件库时，可将语义 token、React Aria 状态选择器、动效与无障碍约束整理进自己项目的 AI 规则文件。

## 12. 文档站与单一信息源

### 12.1 目标

- **文档站使用这套组件库自身搭建。** 侧边导航、目录、代码块、命令面板、表格、Markdown 正文以及主题/动效切换都直接使用组件库自身组件；后续缺少的通用能力继续补入组件库，不另写一套。
- **每条信息只在源码里维护一次，其余自动生成。** 组件清单、说明、props 表、示例代码、token 表、公开设计文档页面、registry 清单，以及给 AI 读的 `llms.txt`（规划中），都由构建脚本直接从源码和设计文档生成。

### 12.2 仓库结构（pnpm workspace）

```
packages/ui/
  src/components/button/
    button.tsx            # 组件 + props 类型 + TSDoc（信息源）
    button.css            # 样式
    button.md             # 只写代码表达不了的内容：何时使用 / 无障碍，以及按需补充的小节
    button.examples.tsx   # 示例：每个导出就是一个示例
  src/styles/tokens.css   # token 的信息源
packages/lint/            # ESLint / Stylelint / 结构检查
packages/docgen/          # 构建脚本：读源码 → 生成文档数据与 registry
apps/docs/                # Next.js 文档站，直接 import @yuerchu/ui（仅主开发仓）
```

### 12.3 每类信息从哪里来

| 信息 | 来源 | 怎么提取 |
|---|---|---|
| 组件清单 | `components/` 下的目录 | 扫描目录 |
| 组件一句话说明、分类、状态 | 组件文件开头带 `@packageDocumentation` 的 TSDoc（`@category`、`@status`） | `packages/docgen` 用 TypeScript 编译器 API 提取 |
| props 名称、类型、是否必填、说明 | props 类型定义 + 每个字段的 TSDoc | 同上 |
| props 默认值 | TSDoc 的 `@default` | 同上，并用测试防止和代码不一致（见 §12.5） |
| variant / size 的全部取值 | props 里的联合类型 | 同上；供示例覆盖检查使用（文档站自动渲染变体矩阵与调试面板在规划中） |
| 用法示例 | `*.examples.tsx` | 文档站**渲染**示例组件，同时在构建时读取**同一个文件**的源码，用 Shiki 高亮后展示。展示的代码就是实际运行的代码 |
| 何时用、键盘、动效 | `*.md` | 文档站直接渲染 |
| 公开设计规范（设计规范、无障碍、提交检查） | `docs/design/{DESIGN,A11Y,CHECKS}.md` | 构建时提取目录与代码高亮，在文档站使用组件库的 `Markdown`、`CodeBlock` 和 `TableOfContents` 渲染 |
| 依赖哪些其他组件 | 组件文件里的 import 语句 | 脚本解析 import |
| token 名称、取值、注释 | `tokens.css` | 用 PostCSS 解析，区分亮色和暗色选择器；对比度在构建时自动计算 |

### 12.4 一份数据，多处输出

```
          ┌→ 文档站页面（组件页、规范页、token 页、对比度表）
源码 → docgen ─┴→ registry.json → /r/*.json（组件安装源，由 Worker 分级分发）
```

- **文档站同时托管 registry。** `/r/*.json` 由 Cloudflare Worker 托管；公开基础组件免令牌访问，内部私有条目通过 Bearer token 鉴权。
- Token、配色、对比度只在文档站 `/tokens` 查看，由 `tokens.css` 生成，不另做静态 HTML 样板页。

### 12.5 防止信息漂移（CI 检查）

- **示例文件参与类型检查**：props 改名后，示例直接编译失败，文档里不会留下过期的示例。
- **每个公开的 prop 必须有 TSDoc 说明**，缺了就让 docgen 报错。
- **默认值检查**：组件把 variant、size 写在 `data-*` 属性上，测试里不传 props 渲染组件，断言 `data-variant`、`data-size` 等于 TSDoc 里 `@default` 写的值。
- **每个组件目录必须同时有** `.tsx`、`.css`、`.md`、`.examples.tsx` 四个文件。
- **示例同时也是测试用例**：axe 无障碍扫描、布局与滚动条检查跑的就是这些示例；截图对比在规划中。

### 12.6 继承自 React Aria 的 props

我们的 props 类型继承了 React Aria，直接展开会有上百个字段。处理方式：

- **完整展示**：本组件自己定义的 props。
- **折叠展示**：继承来的 props，只列名称。
- 继承来但常用的 props（比如 `isDisabled`、`onPress`），可以在组件的 TSDoc 里用 `@promote` 标签点名，提升到主表格里显示。

### 12.7 文档站与组件库共建

文档站已使用组件库自身的 `Sidebar` / `NavList`、`TableOfContents`、`CodeBlock`、`CommandPalette`、`Markdown`、`Table`、`SegmentedControl` 等组件搭建。后续文档站缺少的通用能力继续在组件库里补齐，不另写一套。

## 13. 待决事项

- [ ] 行内代码的字号以及 Maple Mono 与思源黑体的字面大小匹配
- [ ] 正文字体的长期方案评估
