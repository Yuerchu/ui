import { defineStrings } from "../../lib/i18n";

export const tickerStrings = defineStrings(
  {
    label: "公告",
    prev: "上一条",
    next: "下一条",
    pause: "暂停滚动",
    play: "继续滚动",
    position: (v: { current: number; total: number }) => `第 ${v.current} 条，共 ${v.total} 条`,
  },
  {
    label: "Announcements",
    prev: "Previous",
    next: "Next",
    pause: "Pause",
    play: "Resume",
    position: (v: { current: number; total: number }) => `${v.current} of ${v.total}`,
  },
);
