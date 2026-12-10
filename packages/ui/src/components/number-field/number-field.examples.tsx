"use client";

import { Grid } from "../grid/grid";
import { NumberField } from "./number-field";

/**
 * 寄件数量：左右分列 `−` / `+` 步进按钮，居中滚轮展示数值；长按可加速步进，触及 1 或 99 边界时继续顶撞会触发回弹与范围提示。
 */
export function Basic() {
  return <NumberField label="寄件数量" defaultValue={2} minValue={1} maxValue={99} description="单笔订单最多支持 99 件。" />;
}

/**
 * 金额、折扣与重量：通过 `formatOptions` 控制本地化展示格式，输入时无需手动键入符号。
 */
export function Formats() {
  return (
    <>
      <NumberField label="保价金额" defaultValue={2000} formatOptions={{ style: "currency", currency: "CNY" }} minValue={0} />
      <NumberField label="早鸟折扣" defaultValue={0.15} formatOptions={{ style: "percent" }} minValue={0} maxValue={1} step={0.05} />
      <NumberField label="包裹重量" defaultValue={5} formatOptions={{ style: "unit", unit: "kilogram" }} minValue={1} />
    </>
  );
}

/**
 * 前后缀：`formatOptions` 未涵盖的自定义单位（如“元/月”“箱”）可通过 `prefix` 和 `suffix` 传入。
 */
export function PrefixSuffix() {
  return (
    <>
      <NumberField label="预算" prefix="¥" suffix="元/月" defaultValue={3000} minValue={0} step={100} />
      <NumberField label="托运箱数" suffix="箱" defaultValue={3} minValue={1} maxValue={20} />
    </>
  );
}

/**
 * 三种尺寸。
 */
export function Sizes() {
  return (
    <>
      <NumberField size="sm" label="小号" defaultValue={1} />
      <NumberField size="md" label="中号" defaultValue={1} />
      <NumberField size="lg" label="大号" defaultValue={1} />
    </>
  );
}

/**
 * 检查器面板：开启 `isScrubbable` 后支持按住标签左右拖动微调数值，按住 Shift 加快十倍、Alt 放慢十倍，也可直接输入或用方向键调整。
 */
export function Scrubbable() {
  return (
    <Grid columns={2} gap={3} style={{ width: "100%", maxWidth: 252 }}>
      <NumberField label="宽度" size="sm" isScrubbable defaultValue={320} minValue={0} maxValue={1200} suffix="px" />
      <NumberField label="不透明度" size="sm" isScrubbable defaultValue={0.8} minValue={0} maxValue={1} step={0.01} formatOptions={{ style: "percent" }} />
    </Grid>
  );
}
