import { defineStrings } from "../../lib/i18n";

export const otpFieldStrings = defineStrings(
  {
    digits: (v: { length: number }) => `共 ${v.length} 位数字`,
    alphanumeric: (v: { length: number }) => `共 ${v.length} 位字母或数字`,
  },
  {
    digits: (v: { length: number }) => `${v.length} digits`,
    alphanumeric: (v: { length: number }) => `${v.length} letters or digits`,
  },
);
