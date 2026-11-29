"use client";

import { useEffect, useState } from "react";
import { ProgressCircle } from "./progress-circle";

/**
 * 展示三种尺寸规格，其中 `lg` 尺寸可在圆环中心显示百分比。
 */
export function Sizes() {
  return (
    <div style={{ display: "flex", flexDirection: "row", alignItems: "center", gap: 24 }}>
      <ProgressCircle size="sm" value={30} aria-label="小号进度" />
      <ProgressCircle size="md" value={55} aria-label="中号进度" />
      <ProgressCircle size="lg" value={80} showValueLabel aria-label="大号进度" />
    </div>
  );
}

/**
 * 运营周报与签收附件列表中的行内上传进度。
 */
export function InList() {
  const [value, setValue] = useState(10);
  useEffect(() => {
    const timer = setInterval(() => setValue((v) => (v >= 100 ? 10 : v + 15)), 800);
    return () => clearInterval(timer);
  }, []);
  const files = [
    { name: "年度运营周报-华东区.pdf", value: 100 },
    { name: "干线异常签收凭证.zip", value: Math.min(100, value) },
    { name: "班次时效核对说明.md", value: 0 },
  ];
  return (
    <ul style={{ display: "grid", gap: 8, margin: 0, padding: 0, listStyle: "none", width: 260 }}>
      {files.map((f) => (
        <li key={f.name} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
          <span>{f.name}</span>
          <ProgressCircle size="sm" value={f.value} aria-label={`正在上传 ${f.name}`} />
        </li>
      ))}
    </ul>
  );
}

/**
 * 进度未知时开启 `isIndeterminate`，展示持续旋转的加载弧。
 */
export function Indeterminate() {
  return <ProgressCircle isIndeterminate aria-label="正在同步干线发车数据" />;
}
