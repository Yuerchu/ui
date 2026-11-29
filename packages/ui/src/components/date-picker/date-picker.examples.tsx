"use client";

import { isWeekend, parseDate } from "@internationalized/date";
import { useLocale } from "react-aria-components";
import { Button } from "../button/button";
import { Form } from "../form/form";
import { DatePicker } from "./date-picker";

/**
 * 基础用法，支持分段输入寄件取件日期或通过弹出月历选择。
 */
export function Basic() {
  return <DatePicker label="期望取件日期" defaultValue={parseDate("2026-11-12")} />;
}

/**
 * 门诊预约日期限制：仅允许预约 11 月 2 日至 12 月 31 日的工作日，手动输入超限日期时在提交时提示错误。
 */
export function Constraints() {
  const { locale } = useLocale();
  return (
    <Form onSubmit={(e) => e.preventDefault()}>
      <DatePicker
        label="门诊预约日期"
        name="date"
        isRequired
        minValue={parseDate("2026-11-02")}
        maxValue={parseDate("2026-12-31")}
        placeholderValue={parseDate("2026-11-02")}
        isDateUnavailable={(date) => isWeekend(date, locale)}
        description="仅支持预约工作日门诊。"
        errorMessage={({ validationDetails }) =>
          validationDetails.valueMissing ? "请选择门诊预约日期。" : "该日期不可预约，请选择 11 月 2 日至 12 月 31 日之间的工作日。"
        }
      />
      <Button type="submit">提交预约</Button>
    </Form>
  );
}

/**
 * 三种控件尺寸对比。
 */
export function Sizes() {
  return (
    <div>
      <DatePicker label="小" size="sm" defaultValue={parseDate("2026-11-12")} />
      <DatePicker label="中" size="md" defaultValue={parseDate("2026-11-12")} />
      <DatePicker label="大" size="lg" defaultValue={parseDate("2026-11-12")} />
    </div>
  );
}

/**
 * 开启“今天”快捷按钮与清除按钮，适用于设备归还日期填写。
 */
export function TodayAndClear() {
  return <DatePicker label="设备归还日期" showToday isClearable />;
}
