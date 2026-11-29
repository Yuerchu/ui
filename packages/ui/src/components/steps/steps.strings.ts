import { defineStrings } from "../../lib/i18n";

export const stepsStrings = defineStrings(
  {
    label: "步骤",
    complete: "已完成",
    current: "当前步骤",
    upcoming: "未开始",
    error: "出错",
    status: (v: { status: string }) => `（${v.status}）`,
  },
  {
    label: "Steps",
    complete: "completed",
    current: "current step",
    upcoming: "not started",
    error: "error",
    status: (v: { status: string }) => ` (${v.status})`,
  },
);
