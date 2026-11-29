"use client";

import { parseDate, parseTime } from "@internationalized/date";
import { Form } from "../form/form";
import { Button } from "../button/button";
import { DateField, TimeField } from "./date-field";

/**
 * 24 小时制时间输入，精确到分钟。
 */
export function Time() {
  return <TimeField label="门诊开诊时间" defaultValue={parseTime("09:30")} description="上午门诊每日在这个时间开始叫号。" />;
}

/**
 * 在医院门诊预约表单中使用日期与时间字段，提交时按 ISO 格式输出字段值。
 */
export function InForm() {
  return (
    <Form onSubmit={(e) => e.preventDefault()}>
      <DateField label="出生日期" name="birthday" defaultValue={parseDate("1998-05-20")} />
      <TimeField label="期望就诊时间" name="visitTime" isRequired />
      <Button type="submit">保存</Button>
    </Form>
  );
}

/**
 * 实验室设备借用中的精确到秒、12 小时制及禁用状态演示。
 */
export function Variants() {
  return (
    <div>
      <TimeField label="设备校准时间" granularity="second" defaultValue={parseTime("14:05:30")} />
      <TimeField label="12 小时制" hourCycle={12} defaultValue={parseTime("14:05")} />
      <TimeField label="归还截止时间（管理员设定）" defaultValue={parseTime("18:00")} isDisabled />
    </div>
  );
}

/**
 * 三种控件尺寸，与 `TextField` 保持对齐。
 */
export function Sizes() {
  return (
    <div>
      <TimeField label="小" size="sm" defaultValue={parseTime("09:30")} />
      <TimeField label="中" size="md" defaultValue={parseTime("09:30")} />
      <TimeField label="大" size="lg" defaultValue={parseTime("09:30")} />
      <DateField label="小" size="sm" defaultValue={parseDate("2026-11-12")} />
      <DateField label="中" size="md" defaultValue={parseDate("2026-11-12")} />
      <DateField label="大" size="lg" defaultValue={parseDate("2026-11-12")} />
    </div>
  );
}
