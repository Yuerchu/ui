"use client";

import { CalendarDate, isWeekend, parseDate } from "@internationalized/date";
import { useState } from "react";
import type { DateValue } from "react-aria-components";
import { useLocale } from "react-aria-components";
import type { CalendarHoliday } from "./calendar";
import { Calendar, RangeCalendar } from "./calendar";

/**
 * 基础单日选择，通过 `CalendarDate` 受控管理选中值。
 */
export function Basic() {
  const [date, setDate] = useState<DateValue>(parseDate("2026-11-12"));
  return (
    <div>
      <Calendar aria-label="寄件取件日期" value={date} onChange={setDate} />
      <p>已选：{date.toString()}</p>
    </div>
  );
}

/**
 * 并排展示两个月的日期区间选择，用于排期与设备借用周期选择。
 */
export function Range() {
  return (
    <RangeCalendar
      aria-label="设备借用周期"
      visibleMonths={2}
      defaultValue={{ start: parseDate("2026-11-20"), end: parseDate("2026-12-03") }}
    />
  );
}

/**
 * 限制可选日期范围并禁用周末，适用于医院门诊预约排班。
 */
export function Unavailable() {
  const { locale } = useLocale();
  return (
    <Calendar
      aria-label="门诊预约日期"
      defaultFocusedValue={parseDate("2026-11-01")}
      minValue={parseDate("2026-11-02")}
      isDateUnavailable={(date) => isWeekend(date, locale)}
    />
  );
}

/**
 * 展示农历、节气以及法定节假日和调休“休 / 班”标记（以 2026 年 10 月为例）。
 */
export function Lunar() {
  const holidays: CalendarHoliday[] = [
    { date: "2026-09-27", type: "work" },
    ...[1, 2, 3, 4, 5, 6, 7].map((d): CalendarHoliday => ({ date: `2026-10-0${d}`, type: "off", ...(d === 1 ? { name: "国庆节" } : {}) })),
    { date: "2026-10-10", type: "work" },
  ];
  return <Calendar aria-label="2026 年 10 月" showLunar holidays={holidays} defaultFocusedValue={new CalendarDate(2026, 10, 1)} />;
}
