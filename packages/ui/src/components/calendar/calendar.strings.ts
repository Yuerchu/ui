import { defineStrings } from "../../lib/i18n";

export const calendarStrings = defineStrings(
  {
    off: "休",
    work: "班",
    offFull: "放假",
    workFull: "调休上班",
    lunar: (v: { month: string; day: string }) => `农历${v.month}${v.day}`,
    sep: "，",
    today: "今天",
    days: (v: { days: number }) => `共 ${v.days} 天`,
    pickEnd: "再选结束日期",
    pickStart: "选择开始日期",
  },
  {
    off: "Off",
    work: "Work",
    offFull: "Day off",
    workFull: "Working day (swapped)",
    lunar: (v: { month: string; day: string }) => `Lunar ${v.month}${v.day}`,
    sep: ", ",
    today: "Today",
    days: (v: { days: number }) => `${v.days} ${v.days === 1 ? "day" : "days"}`,
    pickEnd: "Now choose an end date",
    pickStart: "Choose a start date",
  },
);
