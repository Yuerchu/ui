"use client";

import { useState } from "react";
import type { CartLine } from "./cart-list";
import { CartList } from "./cart-list";

// 示例缩略图使用内联 SVG 生成，不依赖外部图片资源
const photo = (bg: string, fg: string) =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="160" height="160"><rect width="160" height="160" fill="${bg}"/><rect x="44" y="36" width="72" height="88" rx="10" fill="${fg}"/></svg>`,
  )}`;

const INITIAL: CartLine[] = [
  { id: "rail", name: "精密直线导轨 MGN12H-400", href: "#rail", image: photo("#e0e7ff", "#312e81"), spec: "400mm / 预压 Z0", price: 268, quantity: 1, maxQuantity: 2 },
  { id: "bolt", name: "304 不锈钢内六角螺钉 M8×30（50 颗装）", href: "#bolt", image: photo("#fef3c7", "#92400e"), spec: "M8×30 / 50 颗/盒", price: 38.5, quantity: 2, maxQuantity: 20 },
  { id: "bearing", name: "深沟球带座轴承 UCP205", image: photo("#dcfce7", "#166534"), price: 64.9, quantity: 1 },
  { id: "motor", name: "42 步进电机 42BYGH48", image: photo("#fee2e2", "#991b1b"), spec: "机身 48mm / 1.5A", price: 118, quantity: 1, invalidReason: "缺货" },
];

/**
 * 工业零件采购清单：支持单选与全选、调整数量、移除条目，失效零件会自动归类到末尾。
 */
export function Basic() {
  const [items, setItems] = useState(INITIAL);
  const [selected, setSelected] = useState<string[]>(["rail", "bolt"]);
  const [done, setDone] = useState("");
  return (
    <div style={{ display: "grid", gap: "var(--space-3)", width: "min(100%, 44rem)" }}>
      <CartList
        items={items}
        selectedIds={selected}
        onSelectionChange={setSelected}
        onQuantityChange={(id, q) => setItems((list) => list.map((item) => (item.id === id ? { ...item, quantity: q } : item)))}
        onRemove={(id) => {
          setItems((list) => list.filter((item) => item.id !== id));
          setSelected((ids) => ids.filter((x) => x !== id));
        }}
        onCheckout={(ids) => setDone(`去结算 ${ids.length} 种商品`)}
      />
      <p>{done || "还没有结算"}</p>
    </div>
  );
}
