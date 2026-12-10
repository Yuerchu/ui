import { defineStrings } from "../../lib/i18n";

export const dayGridStrings = defineStrings(
  {
    count: (v: { count: number }) => `${v.count} 次`,
    cell: (v: { date: string; count: string }) => `${v.date}：${v.count}`,
    caption: (v: { date: string; count: string }) => `${v.date}：${v.count}`,
    total: (v: { count: string; weeks: number }) => `最近 ${v.weeks} 周共 ${v.count}`,
    matrixCell: (v: { row: string; column: string; count: string }) => `${v.row} ${v.column}，${v.count}`,
    matrixTotal: (v: { count: string }) => `共 ${v.count}`,
    less: "少",
    more: "多",
  },
  {
    count: (v: { count: number }) => `${v.count} ${v.count === 1 ? "time" : "times"}`,
    cell: (v: { date: string; count: string }) => `${v.date}: ${v.count}`,
    caption: (v: { date: string; count: string }) => `${v.date}: ${v.count}`,
    total: (v: { count: string; weeks: number }) => `${v.count} in the last ${v.weeks} weeks`,
    matrixCell: (v: { row: string; column: string; count: string }) => `${v.row} ${v.column}, ${v.count}`,
    matrixTotal: (v: { count: string }) => `${v.count} total`,
    less: "Less",
    more: "More",
  },
);
