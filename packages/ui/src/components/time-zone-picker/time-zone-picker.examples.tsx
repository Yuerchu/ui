"use client";

import { useState } from "react";
import { TimeZonePicker } from "./time-zone-picker";

/**
 * 基础用法，支持按城市、时区名、缩写（如 `PST`）或偏移量（如 `+8`）搜索，并将本地时区排在最前。
 */
export function Basic() {
  const [zone, setZone] = useState<string | null>("Asia/Shanghai");
  return (
    <div style={{ display: "grid", gap: 8, width: 320, maxWidth: "100%" }}>
      <TimeZonePicker value={zone} onChange={setZone} />
      <p style={{ margin: 0 }}>value = {zone}</p>
    </div>
  );
}

/**
 * 限定国际物流寄件常用的几个目的时区，并通过 `at` 固定夏令时偏移计算时刻；同时展示三种尺寸。
 */
export function Limited() {
  const [zone, setZone] = useState<string | null>(null);
  const zones = ["Asia/Shanghai", "Asia/Tokyo", "Europe/London", "America/New_York", "America/Los_Angeles"];
  const at = new Date(Date.UTC(2026, 0, 15));
  return (
    <div style={{ display: "grid", gap: 12, width: 320, maxWidth: "100%" }}>
      <TimeZonePicker size="sm" aria-label="目的时区（小）" timeZones={zones} at={at} value={zone} onChange={setZone} />
      <TimeZonePicker size="md" aria-label="目的时区（中）" timeZones={zones} at={at} value={zone} onChange={setZone} />
      <TimeZonePicker size="lg" aria-label="目的时区（大）" timeZones={zones} at={at} value={zone} onChange={setZone} />
    </div>
  );
}
