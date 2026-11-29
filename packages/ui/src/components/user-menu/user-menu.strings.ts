import { defineStrings } from "../../lib/i18n";

export const userMenuStrings = defineStrings(
  { account: (v: { name: string }) => `${v.name}的账户`, shortcuts: "常用入口" },
  { account: (v: { name: string }) => `Account: ${v.name}`, shortcuts: "Shortcuts" },
);
