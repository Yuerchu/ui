"use client";

import { useEffect, useState } from "react";
import { ProgressBar } from "./progress-bar";

/**
 * 运营周报文件上传进度，数值递增时填充条平滑过渡。
 */
export function Upload() {
  const [value, setValue] = useState(20);
  useEffect(() => {
    const timer = setInterval(() => setValue((v) => (v >= 100 ? 20 : v + 10)), 800);
    return () => clearInterval(timer);
  }, []);
  return <ProgressBar label="正在上传 2026年度运营周报.pdf" value={value} />;
}

/**
 * 通过 `valueLabel` 自定义右侧显示的容量数值。
 */
export function CustomValue() {
  return <ProgressBar label="干线影像归档空间" value={9.2} maxValue={10} valueLabel="9.2 GB / 10 GB" />;
}

/**
 * 进度尚无法估算时开启 `isIndeterminate`，以流动条提示任务进行中。
 */
export function Indeterminate() {
  return <ProgressBar label="正在汇总华东干线时效明细" isIndeterminate />;
}
