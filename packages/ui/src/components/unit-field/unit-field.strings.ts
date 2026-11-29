import { defineStrings } from "../../lib/i18n";

export const unitFieldStrings = defineStrings(
  {
    unit: "单位",
    unitFor: ({ label }: { label: string }) => `${label}的单位`,
    tooSmall: "不能小于最小值",
    tooLarge: "不能大于最大值",
    invalid: "请输入有效的数值",
  },
  {
    unit: "Unit",
    unitFor: ({ label }: { label: string }) => `Unit for ${label}`,
    tooSmall: "Value is below the minimum.",
    tooLarge: "Value is above the maximum.",
    invalid: "Enter a valid value",
  },
);
