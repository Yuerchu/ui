"use client";

import { useState } from "react";
import { ColorPicker } from "./color-picker";

const presets = [
  { value: "#2563eb", label: "海蓝" },
  { value: "#16a34a", label: "草绿" },
  { value: "#dc2626", label: "朱红" },
  { value: "#9333ea", label: "紫罗兰" },
  { value: "#171717", label: "墨色" },
];

/** 色板、二维区域、色相和 HEX 输入同步，外部拿到有效的 HEX 值。 */
export function Basic() {
  const [value, setValue] = useState("#2563eb");
  return (
    <div style={{ display: "grid", gap: "var(--space-3)", width: "100%", maxWidth: 280 }}>
      <ColorPicker label="文件夹颜色" value={value} onChange={setValue} presets={presets} />
      <output>当前值：{value}</output>
    </div>
  );
}

/** 未传入预设色板时也可单独使用，初始颜色由 `defaultValue` 指定。 */
export function WithoutPresets() {
  return <ColorPicker label="绘图颜色" defaultValue="#9333ea" />;
}

/** 禁用时所有输入和色板都不可改。 */
export function Disabled() {
  return <ColorPicker label="锁定的颜色" defaultValue="#16a34a" presets={presets} isDisabled />;
}
