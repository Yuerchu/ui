import { defineStrings } from "../../lib/i18n";

export const filterBarStrings = defineStrings(
  {
    label: "筛选",
    cleared: "已清除筛选",
    clearAll: "清除筛选",
    clear: "清除",
    summary: (v: { label: string; names: string }) => `${v.label}：${v.names}`,
    count: (v: { label: string; count: number }) => `${v.label}：${v.count} 项`,
    search: (v: { label: string }) => `搜索${v.label}`,
    searchPlaceholder: "搜索…",
    noMatch: "没有匹配的选项",
  },
  {
    label: "Filters",
    cleared: "Filters cleared",
    clearAll: "Clear filters",
    clear: "Clear",
    summary: (v: { label: string; names: string }) => `${v.label}: ${v.names}`,
    count: (v: { label: string; count: number }) => `${v.label}: ${v.count} selected`,
    search: (v: { label: string }) => `Search ${v.label}`,
    searchPlaceholder: "Search…",
    noMatch: "No matching options",
  },
);
