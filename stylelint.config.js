import plugins, { blockRules, componentRules } from "@yuerchu/lint/stylelint";

/** @type {import("stylelint").Config} */
export default {
  plugins,
  // 豁免必须写原因（CHECKS.md §5.3）
  reportDescriptionlessDisables: true,
  reportNeedlessDisables: true,
  reportInvalidScopeDisables: true,
  ignoreFiles: ["**/node_modules/**", "**/.next/**", "apps/docs/out/**", "docs/design/**", "temp/**"],
  rules: {
    "block-no-empty": true,
    "declaration-block-no-duplicate-custom-properties": true,
    "declaration-block-no-duplicate-properties": true,
  },
  overrides: [
    {
      // 组件样式：全部 ui/css-* 规则
      files: ["packages/ui/src/components/**/*.css"],
      rules: componentRules,
    },
    {
      // block 和模板的样式：组件的规则 + 只写布局（BLOCKS.md §1）
      files: ["packages/ui/src/blocks/**/*.css", "packages/ui/src/templates/**/*.css"],
      rules: blockRules,
    },
    {
      // 文档站也用全站统一的滚动条（base.css 是唯一定义处，不在这两个范围里），也不用 vh、不悬停放大（DESIGN.md §4.11、§8）
      files: ["apps/docs/**/*.css"],
      rules: { "ui/css-scrollbar": true, "ui/css-no-vh": true, "ui/css-no-hover-grow": true },
    },
  ],
};
