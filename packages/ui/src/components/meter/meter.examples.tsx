"use client";

import { Meter } from "./meter";

/**
 * 使用 `valueLabel` 展示“已用 / 总量”文本，并配置 80% 与 95% 两级状态阈值。
 */
export function Storage() {
  const thresholds = { warningAt: 0.8, dangerAt: 0.95 };
  return (
    <div>
      <Meter label="存储空间" value={6.2} maxValue={20} valueLabel="6.2 GB / 20 GB" {...thresholds} />
      <Meter label="存储空间" value={17.1} maxValue={20} valueLabel="17.1 GB / 20 GB" {...thresholds} />
      <Meter label="存储空间" value={19.6} maxValue={20} valueLabel="19.6 GB / 20 GB" {...thresholds} />
    </div>
  );
}

/**
 * 默认展示百分比，未设置阈值时保持主色填充。
 */
export function Percent() {
  return <Meter label="数据库连接池占用率" value={42} />;
}
