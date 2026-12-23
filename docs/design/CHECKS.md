# 提交检查

> 更新：2026-12-03
> 目的：把 `DESIGN.md` 里能由机器判断的规则全部做成检查器，确保违规代码无法提交。尚未自动化的规则记录在主开发仓的 `packages/lint/BACKLOG.md`。

## 1. 分层执行

钩子用 **lefthook**：单个二进制、可以并行执行、能直接按暂存文件筛选。

| 时机 | 检查内容 | 目标耗时 |
|---|---|---|
| `pre-commit` | 只检查**暂存文件**：ESLint、Stylelint、结构检查（只查改动到的组件目录） | < 5 秒 |
| `pre-push` | 只查推送改到的部分：改了 TS 才做类型检查（逐个包串行），单元测试只跑与改动存在依赖关系的（`vitest --changed origin/main`，最多 2 个进程），并校验 docgen 能否成功生成。只改文档时仅运行 docgen | 通常 < 30 秒 |
| CI（合并前必过） | 全量：类型检查、全部单元测试、lint，在全仓库范围执行；加上 axe 无障碍扫描、默认值一致性测试，以及截图对比（规划中） | 不限 |

**浏览器测试（`pnpm e2e`）在本地默认只跑受影响的部分**。脚本会对比当前改动与 `origin/main`，再顺着 import 关系算出受影响的文档页（例如组件页 X 依赖其示例文件可达的所有组件、CSS 和 lib），随后只运行访问这些页面的 spec；像 axe、窄屏溢出、滚动条和水合这类遍历全站的 spec，也只测受影响的页面。如果改动涉及全站框架（`tokens.css`、`base.css`、layout、UIProvider 等）、文档站本身、docgen、Playwright 配置或依赖版本，则执行全量测试；改动公开设计规范（`DESIGN.md`、`A11Y.md`、`CHECKS.md`）时只重跑对应的规范页；如果只改了内部设计文档、lint 或单元测试，则不运行浏览器测试；若改到了文档站外壳（侧边栏、命令面板）用到的组件，会额外补跑站点基础页。具体规则和用例见主开发仓的 `packages/docgen/src/affected.ts`。静态分析看不到的耦合（如 CSS 层叠先后）由全量测试兜底：CI 在 PR 上默认只跑受影响的范围，合并到 `main` 后全量执行；本地也可通过 `pnpm e2e --all` 手动触发。

**本地钩子可以用 `--no-verify` 绕过，所以真正的关卡是 CI。** 主分支开启保护，CI 不通过就不能合并。本地钩子的作用是让问题尽早暴露。实际命令以仓库根目录 `lefthook.yml` 为准。

## 2. 三类检查器

| 检查器 | 检查对象 | 实现 |
|---|---|---|
| **ESLint 插件** `@yuerchu/lint` | `.tsx` / `.ts` | 自定义规则 + `eslint-plugin-jsx-a11y` |
| **Stylelint 插件** `@yuerchu/lint` | `.css` | 自定义规则 |
| **结构检查** `packages/lint/src/structure` | 组件目录、文档、registry | Node 脚本，复用 docgen 的提取结果 |

三者都放在 `packages/lint/` 里，和组件库一起维护。

## 3. 规则清单

规则 ID 统一格式：`ui/<检查器>-<名称>`。每条规则都标注它执行的是 `DESIGN.md` 的哪一节。

### 3.1 CSS（Stylelint）——范围：`packages/ui/src/components/**/*.css`

| ID | 禁止 | 应该 | 依据 |
|---|---|---|---|
| `ui/css-no-literal-color` | 字面色值：hex、`rgb()`、`oklch()`、颜色名 | 语义 token；允许 `transparent`、`currentColor` | §4.1 |
| `ui/css-no-primitive-token` | 组件里引用基础色板（`--neutral-*`、`--blue-*`…） | 只引用语义层 | §4.1 |
| `ui/css-spacing-token` | `padding` / `margin` / `gap` 写字面值 | `--space-*`；允许 `0`、`1px` | §4.6 |
| `ui/css-radius-token` | `border-radius` 写字面值 | `--radius-*`，或基于它们的 `calc()` | §4.4 |
| `ui/css-font-token` | 分开写 `font-size` / `line-height` / `font-weight` | `font: var(--text-*)` | §4.7 |
| `ui/css-no-negative-tracking` | 负的 `letter-spacing` | `--tracking-tight`，且只用于 22px 以上的标题 | §4.7 |
| `ui/css-motion-token` | `transition` / `animation` 里写字面时长或缓动曲线 | `--dur-*`、`--ease-*` | §5.2 |
| `ui/css-no-reduced-motion-query` | 组件里写 `prefers-reduced-motion` 媒体查询 | 交给动效 token | §5.1 |
| `ui/css-state-data-attr` | `:hover` `:active` `:focus-visible` `:disabled` | `[data-hovered]` 等 React Aria 属性 | §6.3 |
| `ui/css-hover-not-disabled` | 使用了 `[data-hovered]` 却没排除禁用态 | `[data-hovered]:not([data-disabled])` | §6.3 |
| `ui/css-in-layer` | 样式写在 `@layer components` 之外 | 全部包在 `@layer components { }` 里 | §6.1 |
| `ui/css-class-naming` | 不符合 `.ui-<组件>` / `.ui-<组件>__<部位>` 的类名；任何 `--修饰` 类 | 变体用 data 属性 | §6.2 |
| `ui/css-no-important` | `!important` | 调整层级或选择器 | §6.1 |
| `ui/css-no-outline-none` | `outline: none` / `outline: 0` | 焦点环统一由 base.css 处理 | §8 |
| `ui/css-no-border-none` | 交互元素根节点上写 `border: none` / `border: 0` | `1px solid transparent`（高对比度模式下会显示出来） | §8 |
| `ui/css-block-layout` | block 与模板的 CSS（`packages/ui/src/blocks/**`、`packages/ui/src/templates/**`）里选中组件类名（`.ui-*`，`.ui-block-*` 与 `.ui-template-*` 除外），或写非布局属性（颜色、字号、圆角、阴影、边框…） | 只写布局；外观改组件或 token | 区块布局约束 |
| `ui/css-scrollbar` | `scrollbar-width`、`scrollbar-color`、`::-webkit-scrollbar`（组件和文档站的 CSS） | 什么都不写：base.css 统一给细滚动条 + `--scrollbar-thumb`；固定高度的滚动区域用 ScrollArea | §6.5 |
| `ui/css-scrollbar-gutter` | 在禁用纵向滚动（`overflow` / `overflow-y` 为 `hidden / clip / visible`）的容器上写 `scrollbar-gutter: stable` | 禁用纵向滚动时不留槽；`scrollbar-gutter: stable` 仅在整页文档流或确需对称留槽的滚动容器上按需使用，不强加于局部弹窗、弹层、列表与代码块 | §6.5 |
| `ui/css-scroll-containing-block` | 纵向滚动容器未建立定位包含块（`position` 仍为 `static` 且无 `contain: layout`） | 纵向滚动容器声明 `position: relative`（或 `absolute` / `fixed` / `sticky` / `contain: layout`），防止 `position: absolute` / `VisuallyHidden` 后代逸出滚动区引发双重滚动条或误滚空白 | §6.5 |
| `ui/css-known-token` | 引用不存在的 CSS 变量 | tokens.css 里的 token、`--ui-*`、同一文件里声明的，或规则允许的外部变量 | §4.1 |
| `ui/css-container-width` | 声明了 `container-type: inline-size` 却不写宽度 | 同一条规则里写 `width` / `inline-size`（通常 `100%`） | §6.6 |
| `ui/css-focus-ring` | 焦点环、输入框外发光手写颜色和宽度 | `outline: var(--focus-ring)`；外发光 `box-shadow: var(--focus-glow)` | §8 |
| `ui/css-z-index-token` | 跨组件的 `z-index` 写 100、999 这类 | `--z-sticky` / `--z-overlay` / `--z-toast`；组件内部只用 -1、0、1、2 | §6.7 |
| `ui/css-no-hover-grow` | 悬停态（`[data-hovered]`、`:hover`）里把元素放大（`scale` 大于 1）（也查文档站的 CSS） | 悬停只改颜色、边框、阴影（`--shadow-raised`）；缩放只用于按下（`--press-scale`） | §4.11 |
| `ui/css-no-vh` | `vh` 单位（也查文档站的 CSS） | `dvh`；只要最小可见高度时用 `svh` | §8 |

### 3.2 TSX（ESLint）——范围：`packages/ui/src/**`

| ID | 禁止 | 应该 | 依据 |
|---|---|---|---|
| `ui/no-title-attr` | JSX 上的 `title` 属性；SVG 里的 `<title>` | `aria-label` + Tooltip | §8 |
| `ui/icon-button-label` | 只有 `icon`、没有文字的按钮，缺少 `aria-label`（`slot` 是 previous / next / remove / increment / decrement 时由 React Aria 提供名称，不报） | 补上 `aria-label` | §7.1 |
| `ui/field-label` | 字段组件（`*Field`、Select、ComboBox 等）没有 `label` / `aria-label` / `aria-labelledby`，也没有 `<Label>` 子元素 | 写 `label`；不显示标签时写 `aria-label` | §8 |
| `ui/svg-aria-hidden` | 装饰性 SVG 没有 `aria-hidden="true"` | 补上 | §9 |
| `ui/use-client` | 组件文件开头没有 `"use client"` | 补上 | §7.3 |
| `ui/no-forward-ref` | `forwardRef` | React 19 直接把 ref 当 prop | §7.1 |
| `ui/no-namespace-compound` | `Dialog.Title = …` 这类点号挂载 | 具名导出 `DialogTitle` | §7.2 |
| `ui/classname-ui-prefix` | `className` 里出现不以 `ui-` 开头的字面类名（比如 Tailwind 类） | 样式写进 `.css` | §6.2 |
| `ui/no-reduced-motion-branch` | `useReducedMotion`、`matchMedia('(prefers-reduced-motion…')`（`lib/motion.ts` 除外）；`getPropertyValue("--dur-…")` 这类从 CSS 读动效 token | CSS 用 token；JS 用 `useMotionTokens()` | §5.1、§5.5 |
| `ui/no-raw-interactive` | 原生 `<button>` / `<input>` / `<select>` / `<a>`，以及带 `onClick` 的 `div` / `span` | React Aria 组件 | §8 |
| `ui/no-native-widget` | 外观由浏览器决定的原生控件 `<progress>` / `<meter>` / `<details>` / `<dialog>` / `<datalist>`；`alert()` / `confirm()` / `prompt()`（同名的本地变量不算，例如 useConfirm 返回的 `confirm`） | ProgressBar / Meter / Disclosure / Dialog / ComboBox；Toast、`useConfirm` | A11Y §2 |
| `ui/password-native` | `contenteditable`；`role="textbox"`；`autoComplete` 为 `*-password` 但 `type` 不是 `password` 的输入框 | 原生 `type="password"` | §8 |
| `ui/password-reveal-safe` | 切换成明文显示的密码框缺少 `spellCheck={false}` | 补上 | §8 |
| `ui/no-autocomplete-off` | `autoComplete="off"` | 写明确的值 | §8 |
| `ui/no-block-paste` | 在输入框的 `onPaste` 里调用 `preventDefault()` | 允许粘贴 | §8 |
| `ui/otp-single-input` | 一个组件里渲染多个验证码输入框 | 单个 input + `autocomplete="one-time-code"` | §8 |
| `ui/no-hidden-live-region` | 隐藏的 `role="status"` / `aria-live` | `lib/announce` 的 `announce()` | §8 |
| `ui/no-hardcoded-locale` | `toLocaleString` / `Intl.*` 写死 `"zh-CN"` | React Aria 的 formatter，或 `lib/format` | §8 |
| `ui/no-hardcoded-text` | 组件、lib 里写死的中文（字符串、JSX 文字；抛出的错误和控制台除外） | 同目录 `<名称>.strings.ts` + `lib/i18n` 的 `useStrings` | §8 |
| `ui/no-direct-clipboard` | `navigator.clipboard` | `lib/copy` 的 `useCopy` / `copyText` | §8 |
| `ui/ime-composing-guard` | 仅判断 `isComposing` 而不判断 `keyCode === 229` | `lib/ime` 的 `isImeComposing(e)`，或同时判断 `keyCode === 229` | §8 |
| `ui/no-await-in-optional-call` | `f?.(await x())` | 先 `const ok = await x()`，再 `f?.(ok)` | — |
| `ui/no-zoom-lock` | viewport 里的 `maximum-scale`、`user-scalable=no`；Next.js `viewport` 导出里的 `maximumScale`、`userScalable: false`（也查文档站） | 只写 `width=device-width, initial-scale=1`；触屏输入框用 16px | §8 |

再加上 `eslint-plugin-jsx-a11y` 的 recommended 规则集。

### 3.3 结构与文档数据检查

前 5 条由 `packages/lint/src/structure`（`pnpm lint:structure`）执行，其余由 `packages/docgen`（`pnpm docgen --check`）执行：

| ID | 执行器 | 检查 |
|---|---|---|
| `ui/struct-files` | `lint:structure` | 每个组件目录必须同时有 `.tsx`、`.css`、`.md`、`.examples.tsx` |
| `ui/struct-md-sections` | `lint:structure` | `.md` 必须包含 `## 何时使用`、`## 无障碍`；`## 何时不用`、`## 键盘`、`## 动效` 按需写，无内容时省略 |
| `ui/struct-md-no-internal-ref` | `lint:structure` | `.md` 中禁止写入内部调研或竞品对照备忘（如“设计参考”“只借决定”“不学：”“不做：”） |
| `ui/struct-md-cn-quotes` | `lint:structure` | `.md` 中文正文不得使用英文直引号 `"`，统一用中文弯引号 `“…”`（排除代码块、行内代码、HTML 标签与链接标题） |
| `ui/struct-md-no-empty-section` | `lint:structure` | `.md` 不得保留空章节，也不得在可选小节下只写“无”“没有”“没有自己的动效”“同各自组件”等凑数内容 |
| `ui/struct-registry` | `docgen` | 每个组件都在 registry 里有条目，而且依赖列表和 import 语句一致（相对导入找不到要分发的文件、npm 包不在 `dependencies` 里时报错；`packages/docgen/test/registry.test.ts` 做模拟安装） |
| `ui/struct-examples-cover-variants` | `docgen` | 示例需覆盖联合类型 `variant` 等变体 props 的每个取值 |
| 公开 props TSDoc 与对比度 | `docgen` | 每个公开 prop 必须有 TSDoc 说明（§12.5）；`tokens.css` 的颜色对比度与动效段一致性检查 |

### 3.4 给使用组件库的项目的规则

`@yuerchu/lint` 通过 `@yuerchu/lint/app` 导出面向业务项目的共享预设工厂 `createAppStylelintConfig` 与 `createAppEslintConfig`，推荐安装了 Yuerchu UI 的项目额外安装 `@yuerchu/lint`，并把 ESLint 与 Stylelint 接入 `pre-commit`（`lefthook` 或 `husky` + `lint-staged`）：

- **CSS 规范（`createAppStylelintConfig` / `appCssRules`）**：默认开启业务侧全部 `ui/css-*` 规则（包含 `ui/css-scrollbar-gutter`、语义 token、圆角/间距/字号/动效 token、焦点环、禁用态悬停等），支持按项目传入 `prefix`、`tokenFiles` 与 `external` 变量白名单，并自动忽略 `yuerchu-ui` 同步目录。
- **TSX 规范（`createAppEslintConfig` / `appRules`）**：包含以下 11 条 ESLint 规则：

- 表单字段必须提供标签或无障碍名称（`ui/field-label`）。
- 输入法组合态判断必须同时检查 `keyCode === 229` 或使用 `isImeComposing`（`ui/ime-composing-guard`）。
- 纯图标按钮必须写 `aria-label`（`ui/icon-button-label`）。
- 禁止 `title` 属性与 SVG `<title>`（`ui/no-title-attr`）。
- 禁止 `autoComplete="off"`（`ui/no-autocomplete-off`），禁止在输入框中拦截粘贴（`ui/no-block-paste`）。
- 密码框必须是原生 `type="password"`（`ui/password-native`）；支持切换明文显示的必须写 `spellCheck={false}`（`ui/password-reveal-safe`）。
- 验证码只用一个输入框（`ui/otp-single-input`）。
- 不锁页面缩放（`ui/no-zoom-lock`）。
- 不用 `<progress>`、`<meter>`、`<details>`、`<dialog>`、`<datalist>` 这类外观由浏览器决定的原生控件，不用 `alert` / `confirm` / `prompt`（`ui/no-native-widget`）。

以下业务侧规则在规划中：

- 禁止在业务代码中直接使用 Tailwind 基础色板类（如 `text-gray-500`、`bg-blue-600`），改为引用语义 token 映射类。
- 已有对应组件时禁止使用原生 `<select>`、`<input type="checkbox">` 等控件。

## 4. 每条规则的结构

```
packages/lint/src/eslint/rules/<name>.ts      # 或 stylelint/rules/<name>.ts
packages/lint/test/<name>.test.ts             # RuleTester：合法 / 违规各至少 3 个
```

在 `src/eslint/index.ts` 或 `src/stylelint/index.ts` 里登记。`defineRule` / `defineCssRule` 的 `meta` 必须带 `id`、`design`、`message`。

报错信息需同时说清三件事：为什么违规、正确写法是什么、对应 `DESIGN.md` 哪一节，便于开发者与工具直接按提示修改。

第 3 节的规则清单目前由人工维护，改动规则时同步更新本节与 `packages/lint` 的登记；由规则 `meta` 自动生成文档站检查规则页的能力在规划中。

## 5. 共同维护规则

### 5.1 什么时候加规则

1. **代码审查时，同一类问题出现第二次** → 写成规则。
2. **`DESIGN.md` 新增或修改了一条能被机器判断的规范** → 同一个 PR 里带上对应规则，或暂时无法自动检查的登记到主开发仓的 `packages/lint/BACKLOG.md` 并注明原因。
3. **发现误报** → 优先修正规则并补充边界测试，不通过加豁免绕过。

### 5.2 加规则的要求

- 至少 3 个违规写法和 3 个合法写法的测试用例。合法用例里要包含容易误报的边界情况。
- 写清楚 `meta`，尤其是 `design` 链接和报错信息。
- 新规则直接设为 `error`。加规则之前，先在全仓库跑一遍，把现存的违规都修掉，或者逐条标注豁免。

### 5.3 豁免

- 只允许**单行豁免，而且必须写原因**：

  ```tsx
  // eslint-disable-next-line ui/no-raw-interactive -- 原生 <a> 用于文件下载，React Aria Link 不支持 download 属性
  ```

- 由 `@eslint-community/eslint-comments/require-description` 和 Stylelint 的对应设置强制执行。没写原因的豁免会直接报错。
- 禁止整个文件豁免。
- 在 CI 中自动统计豁免的数量与分布（规划中）；如果同一条规则被频繁豁免，说明规则本身需要调整。

### 5.4 协作约定

主开发仓根目录的 `AGENTS.md` 包含一份精简版检查器协作约定，更新时保持与本节 5.1–5.3 一致。

## 6. 工具选择

| 选择 | 理由 |
|---|---|
| ESLint（flat config），不用 Biome | 自定义规则生态和 `RuleTester` 成熟；Biome 的插件能力目前有限 |
| Stylelint | CSS 自定义规则的事实标准 |
| lefthook，不用 husky + lint-staged | 一个工具就能完成，按暂存文件筛选、并行执行都是内置功能 |
| 报错数为 0 才能通过（`--max-warnings=0`） | 警告和错误一样阻止提交，避免警告越积越多 |
