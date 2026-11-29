import { defineStrings } from "../../lib/i18n";

export const tabbarStrings = defineStrings(
  {
    nav: "主导航",
    badge: (v: { count: number }) => `，${v.count} 条新消息`,
    dot: "，有新内容",
  },
  {
    nav: "Main",
    badge: (v: { count: number }) => `, ${v.count} new`,
    dot: ", new",
  },
);
