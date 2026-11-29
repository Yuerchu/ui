"use client";

import { useState } from "react";
import { UnitField } from "./unit-field";

const bytes = [
  { id: "b", label: "B", factor: 1 },
  { id: "kib", label: "KiB", factor: 1024 },
  { id: "mib", label: "MiB", factor: 1024 ** 2 },
  { id: "gib", label: "GiB", factor: 1024 ** 3 },
];

/**
 * 文件大小：1.5 KiB 对应基础值 1536 B，切换显示单位不会改变下方记录的基础值。
 */
export function Bytes() {
  const [value, setValue] = useState<number | null>(1536);
  return (
    <div style={{ display: "grid", gap: "var(--space-3)", maxWidth: 360 }}>
      <UnitField
        label="文件大小"
        units={bytes}
        defaultUnit="kib"
        value={value}
        onChange={setValue}
        size="md"
        minValue={0}
        maxValue={1024 ** 3}
        description="最多 1 GiB，基础单位是字节。"
      />
      <output>基础值：{value === null ? "未填写" : `${value} B`}</output>
    </div>
  );
}

/**
 * 超时时长：自定义时间单位（秒、分钟、小时），无论当前显示分钟还是秒，步进始终按 30 秒计算。
 */
export function Duration() {
  return (
    <div style={{ maxWidth: 360 }}>
      <UnitField
        label="超时"
        size="sm"
        units={[
          { id: "s", label: "秒", factor: 1 },
          { id: "min", label: "分钟", factor: 60 },
          { id: "h", label: "小时", factor: 3600 },
        ]}
        defaultUnit="min"
        defaultValue={90}
        minValue={30}
        maxValue={3600}
        step={30}
      />
    </div>
  );
}

/**
 * 禁用和只读：数字和单位都不能改。
 */
export function DisabledAndReadOnly() {
  return (
    <div style={{ display: "grid", gap: "var(--space-4)", maxWidth: 360 }}>
      <UnitField label="禁用的配额" size="lg" units={bytes} defaultValue={1024} defaultUnit="kib" isDisabled />
      <UnitField label="只读的配额" size="md" units={bytes} defaultValue={2048} defaultUnit="kib" isReadOnly />
    </div>
  );
}
