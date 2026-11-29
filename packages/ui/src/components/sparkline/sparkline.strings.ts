import { defineStrings } from "../../lib/i18n";

export const sparklineStrings = defineStrings(
  {
    empty: "暂无数据",
    summary: (v: { first: string; last: string; min: string; max: string }) => `从 ${v.first} 到 ${v.last}，最低 ${v.min}，最高 ${v.max}`,
    labelled: (v: { label: string; summary: string }) => `${v.label}，${v.summary}`,
  },
  {
    empty: "No data",
    summary: (v: { first: string; last: string; min: string; max: string }) => `From ${v.first} to ${v.last}, low ${v.min}, high ${v.max}`,
    labelled: (v: { label: string; summary: string }) => `${v.label}, ${v.summary}`,
  },
);
