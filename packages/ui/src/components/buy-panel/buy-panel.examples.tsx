"use client";

import { useState } from "react";
import type { BuySku } from "./buy-panel";
import { BuyPanel } from "./buy-panel";

// 示例色块使用内联 SVG 生成，不依赖外部图片资源
const swatch = (color: string) => `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48"><rect width="48" height="48" fill="${color}"/></svg>`)}`;

const OPTIONS = [
  { name: "外观颜色", values: [{ id: "black", label: "碳晶黑", image: swatch("#1f2937") }, { id: "silver", label: "复古银", image: swatch("#e5e7eb") }] },
  { name: "成色", values: [{ id: "99new", label: "99 新" }, { id: "95new", label: "95 新" }, { id: "90new", label: "9 成新" }] },
];

const SKUS: BuySku[] = [
  { options: { 外观颜色: "black", 成色: "99new" }, price: 6299, stock: 40 },
  { options: { 外观颜色: "black", 成色: "95new" }, price: 5499, originalPrice: 6199, stock: 3 },
  { options: { 外观颜色: "black", 成色: "90new" }, price: 4899, stock: 0 },
  { options: { 外观颜色: "silver", 成色: "99new" }, price: 6399, stock: 12 },
  { options: { 外观颜色: "silver", 成色: "95new" }, price: 5599, originalPrice: 6199, stock: 0 },
];

/**
 * 二手无反相机机身选购：多维规格组合缺货自动禁用，低库存提示“仅剩”，并按库存与限购约束购买数量。
 */
export function Basic() {
  const [last, setLast] = useState("");
  return (
    <div style={{ display: "grid", gap: "var(--space-3)", width: "min(100%, 26rem)" }}>
      <BuyPanel
        options={OPTIONS}
        skus={SKUS}
        limit={2}
        shipping={0}
        onAddToCart={async (sku, n) => {
          await new Promise((r) => setTimeout(r, 500));
          setLast(`加入购物车：${sku.options["外观颜色"]} / ${sku.options["成色"]} × ${n}`);
        }}
        onBuyNow={(sku, n) => setLast(`去结算：${sku.price} × ${n}`)}
      />
      <p>{last || "还没有操作"}</p>
    </div>
  );
}
