import comments from "@eslint-community/eslint-plugin-eslint-comments/configs";
import yuerchu, { blockTemplateRules, componentFileRules, exampleFileRules, uiRules } from "@yuerchu/lint/eslint";
import { defineConfig } from "eslint/config";
import jsxA11y from "eslint-plugin-jsx-a11y";
import tseslint from "typescript-eslint";

export default defineConfig(
  { ignores: ["**/node_modules/**", "**/.next/**", "**/.generated/**", "apps/docs/out/**", "**/.wrangler/**", "**/next-env.d.ts", "packages/lint/dist/**", "temp/**"] },
  { linterOptions: { reportUnusedDisableDirectives: "error" } },
  {
    files: ["**/*.{ts,tsx}"],
    languageOptions: { parser: tseslint.parser, parserOptions: { ecmaFeatures: { jsx: true } } },
  },

  // 豁免必须写原因、只能单行豁免（CHECKS.md §5.3）
  comments.recommended,
  {
    rules: {
      "@eslint-community/eslint-comments/require-description": "error",
      "@eslint-community/eslint-comments/no-unlimited-disable": "error",
      "@eslint-community/eslint-comments/disable-enable-pair": "error",
    },
  },
  {
    // 只允许 eslint-disable-next-line / eslint-disable-line 形式
    files: ["**/*.{ts,tsx}"],
    rules: { "@eslint-community/eslint-comments/no-use": ["error", { allow: ["eslint-disable-next-line", "eslint-disable-line"] }] },
  },

  { files: ["packages/ui/src/**/*.tsx", "apps/docs/**/*.tsx"], ...jsxA11y.flatConfigs.recommended },
  {
    files: ["packages/ui/src/**/*.tsx", "apps/docs/**/*.tsx"],
    rules: {
      // 可以横向滚动的区域（代码块、宽表格）要能用键盘聚焦，推荐写法就是带名称的 role="region" + tabIndex={0}
      // （axe 的 scrollable-region-focusable 也要求这样），所以在默认的 tabpanel 之外放行 region。
      // 可聚焦、带 aria-valuenow 的 separator（可拖动分栏的分隔条）在 ARIA 里是交互控件，同样放行。
      // application（图表的绘图区）：自己处理方向键的复合控件，必须可聚焦，读屏才会在这里切到焦点模式
      "jsx-a11y/no-noninteractive-tabindex": [
        "error",
        { tags: [], roles: ["tabpanel", "region", "separator", "application"], allowExpressionValues: true },
      ],
    },
  },

  // 组件库内部：全部 ui/* 规则
  { files: ["packages/ui/src/**/*.{ts,tsx}"], plugins: { ui: yuerchu }, rules: uiRules },
  { files: ["packages/ui/src/components/**/*.tsx", "packages/ui/src/lib/**/*.tsx"], plugins: { ui: yuerchu }, rules: componentFileRules },
  {
    files: ["packages/ui/src/blocks/**/*.tsx", "packages/ui/src/templates/**/*.tsx"],
    ignores: ["**/*.examples.tsx"],
    plugins: { ui: yuerchu },
    rules: blockTemplateRules,
  },
  {
    files: ["packages/ui/src/**/*.examples.tsx"],
    plugins: { ui: yuerchu },
    rules: exampleFileRules,
  },

  // 文档站：viewport 写在它的 layout 里（DESIGN.md §8）
  { files: ["apps/docs/**/*.{ts,tsx}"], plugins: { ui: yuerchu }, rules: { "ui/no-zoom-lock": "error" } },

  // 组件库不绑定框架（支持 Next.js、Vite 与 Tauri）：只有 lib/next-* 这层适配能导入 next
  {
    files: ["packages/ui/src/**/*.{ts,tsx}"],
    ignores: ["packages/ui/src/lib/next-*"],
    rules: {
      "no-restricted-imports": [
        "error",
        { patterns: [{ regex: "^next(/|$)", message: "组件库不依赖 Next.js：路由经 UIProvider 的 navigate，Next 的适配只放在 lib/next-*。" }] },
      ],
    },
  },
);
