import { defineStrings } from "../../lib/i18n";

export const jsonViewerStrings = defineStrings(
  {
    items: (v: { count: number }) => `${v.count} 项`,
    copy: (v: { path: string }) => `复制 ${v.path} 的值`,
    copied: "已复制值",
    root: "根",
    more: (v: { count: number }) => `显示另外 ${v.count} 项`,
    search: "搜索键名或值",
    count: (v: { current: number; total: number }) => `${v.current} / ${v.total}`,
    none: "没有找到",
    position: (v: { current: number; total: number }) => `第 ${v.current} 个，共 ${v.total} 个`,
    prev: "上一个",
    next: "下一个",
  },
  {
    items: (v: { count: number }) => `${v.count} ${v.count === 1 ? "item" : "items"}`,
    copy: (v: { path: string }) => `Copy value at ${v.path}`,
    copied: "Value copied",
    root: "root",
    more: (v: { count: number }) => `Show ${v.count} more`,
    search: "Search keys or values",
    count: (v: { current: number; total: number }) => `${v.current} / ${v.total}`,
    none: "No matches",
    position: (v: { current: number; total: number }) => `${v.current} of ${v.total}`,
    prev: "Previous match",
    next: "Next match",
  },
);
