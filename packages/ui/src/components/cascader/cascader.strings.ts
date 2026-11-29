import { defineStrings } from "../../lib/i18n";

export const cascaderStrings = defineStrings(
  {
    placeholder: "请选择",
    search: "搜索",
    results: "搜索结果",
    noMatch: "没有匹配的选项",
    empty: "没有选项",
    loading: "加载中",
    loadFailed: (v: { label: string }) => `${v.label}的下级选项加载失败`,
    retry: "重试",
    selected: (v: { path: string }) => `已选择：${v.path}`,
    pickParent: (v: { label: string }) => `就选“${v.label}”`,
  },
  {
    placeholder: "Select",
    search: "Search",
    results: "Search results",
    noMatch: "No matching options",
    empty: "No options",
    loading: "Loading",
    loadFailed: (v: { label: string }) => `Failed to load options under ${v.label}`,
    retry: "Retry",
    selected: (v: { path: string }) => `Selected: ${v.path}`,
    pickParent: (v: { label: string }) => `Choose “${v.label}”`,
  },
);
