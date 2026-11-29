"use client";

import { parseDate } from "@internationalized/date";
import { useState } from "react";
import type { DateRange } from "react-aria-components";
import { Button } from "../button/button";
import { Form } from "../form/form";
import { DateRangePicker } from "./date-range-picker";

/**
 * 实验室设备借用周期选择，弹层内并排显示两个月以方便跨月选取。
 */
export function Basic() {
  const [range, setRange] = useState<DateRange | null>({ start: parseDate("2026-11-20"), end: parseDate("2026-12-03") });
  return (
    <div>
      <DateRangePicker label="设备借用周期" visibleMonths={2} value={range} onChange={setRange} />
      <p>{range ? `${range.start.toString()} 至 ${range.end.toString()}` : "未选择"}</p>
    </div>
  );
}

/**
 * 在表单中使用 `startName` 与 `endName` 提交起止值，并通过 `validate` 限制最长不超过 30 天。
 */
export function InForm() {
  return (
    <Form onSubmit={(e) => e.preventDefault()}>
      <DateRangePicker
        label="请假日期"
        startName="from"
        endName="to"
        isRequired
        placeholderValue={parseDate("2026-11-01")}
        // compare 返回相差天数，含首尾总天数需加 1
        validate={(r) => (r && r.end.compare(r.start) + 1 > 30 ? "一次最多请 30 天。" : null)}
        description="一次最多 30 天。"
      />
      <Button type="submit">提交申请</Button>
    </Form>
  );
}

/**
 * 三种控件尺寸对比。
 */
export function Sizes() {
  const value = { start: parseDate("2026-11-20"), end: parseDate("2026-12-03") };
  return (
    <div>
      <DateRangePicker label="小" size="sm" defaultValue={value} />
      <DateRangePicker label="中" size="md" defaultValue={value} />
      <DateRangePicker label="大" size="lg" defaultValue={value} />
    </div>
  );
}

/**
 * 在物流运单统计中开启默认快捷选项与清除按钮，选好区间后点击“应用”即可填入输入框。
 */
export function Presets() {
  const [range, setRange] = useState<DateRange | null>(null);
  return (
    <div>
      <DateRangePicker label="运单统计周期" presets isClearable value={range} onChange={setRange} />
      <p>{range ? `${range.start.toString()} 至 ${range.end.toString()}` : "未选择"}</p>
    </div>
  );
}
