"use client";

import { SectionHeading } from "./section-heading";

/**
 * 首屏规格（`size="hero"`），字号随视口在 36px 到 64px 之间缩放；此处因嵌入文档层级而设为 `level={2}`。
 */
export function Hero() {
  return (
    <SectionHeading
      level={2}
      size="hero"
      align="center"
      eyebrow="干线协同"
      heading="把每一趟干线班次的时效波动都看清楚"
      lead="汇总全国分拨发车、途中经停与末端签收节点，异常延误自动预警，调度交接与周报复盘都有据可查。"
    />
  );
}

/**
 * 常规区块标题（默认 `size="section"` 与 `level={2}`）。
 */
export function Section() {
  return <SectionHeading size="section" eyebrow="版本方案" heading="按区域分拨中心规模订阅" lead="标准版与多仓版均包含实时时效追踪与年度运营周报导出，支持按季度调整席位。" />;
}

/**
 * 左对齐模式，适合左侧展示标题说明、右侧排列内容列表的布局。
 */
export function Start() {
  return <SectionHeading align="start" heading="接入常见疑问" lead="如需对接自有 TMS 运单接口或定制周报口径，欢迎联系技术支持团队协助配置。" />;
}
