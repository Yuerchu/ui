# @yuerchu/lint

Yuerchu UI 的规范检查器（Stylelint + ESLint 插件与业务项目共享预设），用于在接入组件库的项目中自动拦住设计 token、交互状态、无障碍与 `scrollbar-gutter: stable` 防横跳违规。

## 安装

```bash
pnpm add -D @yuerchu/lint eslint stylelint
```

## 1. 接入 Stylelint（CSS 规范 + 滚动条防横跳门禁）

在项目根目录创建 `stylelint.config.js`：

```js
import { createAppStylelintConfig } from "@yuerchu/lint/app";

export default createAppStylelintConfig({
  prefix: "app",
  tokenFiles: ["src/components/yuerchu-ui/styles/tokens.css", "src/styles/app.css"],
});
```

## 2. 接入 ESLint（TSX 无障碍与控件规范）

在 `eslint.config.js` 中合并 `createAppEslintConfig()`：

```js
import { createAppEslintConfig } from "@yuerchu/lint/app";

export default [
  // ...项目原有配置
  createAppEslintConfig(),
];
```

## 3. 推荐：加入 `pre-commit`

建议把检查命令挂进 `pre-commit`（搭配 `lefthook` 或 `husky` + `lint-staged`），在提交前只检查暂存文件，确保违规代码不会进入主分支：

### lefthook（推荐）

```yaml
pre-commit:
  parallel: true
  jobs:
    - name: eslint
      glob: "*.{ts,tsx}"
      run: pnpm exec eslint --max-warnings=0 --no-warn-ignored {staged_files}
    - name: stylelint
      glob: "*.css"
      run: pnpm exec stylelint --max-warnings=0 --allow-empty-input {staged_files}
```

### husky + lint-staged

```json
{
  "lint-staged": {
    "*.{ts,tsx}": ["eslint --max-warnings=0"],
    "*.css": ["stylelint --max-warnings=0"]
  }
}
```
