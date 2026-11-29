import { defineStrings } from "../../lib/i18n";

export const diffViewStrings = defineStrings(
  {
    add: "新增：",
    del: "删除：",
    expand: (v: { count: number }) => `展开 ${v.count} 行未改动内容`,
    summary: (v: { added: number; removed: number }) => `新增 ${v.added} 行，删除 ${v.removed} 行`,
    empty: "没有改动",
    label: "改动",
  },
  {
    add: "Added: ",
    del: "Removed: ",
    expand: (v: { count: number }) => `Show ${v.count} unchanged ${v.count === 1 ? "line" : "lines"}`,
    summary: (v: { added: number; removed: number }) => `${v.added} added, ${v.removed} removed`,
    empty: "No changes",
    label: "Changes",
  },
);
