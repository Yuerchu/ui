import selectorParser from "postcss-selector-parser";
import { DESIGN } from "../../meta.ts";
import { defineCssRule } from "../define-rule.ts";

const VALID = /^ui-[a-z0-9]+(?:-[a-z0-9]+)*(?:__[a-z0-9]+(?:-[a-z0-9]+)*)?$/;

export default defineCssRule(
  {
    id: "ui/css-class-naming",
    description: "类名格式为 .ui-<组件> 或 .ui-<组件>__<部位>，不用修饰类。",
    message: "类名只用 .ui-<组件> 和 .ui-<组件>__<部位>。变体和状态用 data 属性（[data-variant=\"primary\"]），不要写 --修饰 类。",
    design: `${DESIGN} §6.2`,
    since: "0.1.0",
  },
  (root, report) => {
    root.walkRules((rule) => {
      selectorParser((selectors) => {
        selectors.walkClasses((cls) => {
          if (!VALID.test(cls.value)) report(rule, `发现：.${cls.value}`, cls.value);
        });
      }).processSync(rule.selector);
    });
  },
);
