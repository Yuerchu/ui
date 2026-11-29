"use client";

import { useState } from "react";
import { PlusIcon } from "../../lib/icons";
import { Button } from "../button/button";
import { ProductCard } from "./product-card";

// 示例缩略图使用内联 SVG 生成，不依赖外部图片资源
const photo = (bg: string, fg: string) =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="0 0 400 400"><rect width="400" height="400" fill="${bg}"/><rect x="110" y="90" width="180" height="220" rx="24" fill="${fg}"/></svg>`,
  )}`;

/**
 * 二手摄影器材网格：展示现价与原价、服务标签、销量、店铺、独立的加入购物车按钮以及已售罄状态。
 */
export function Basic() {
  const [cart, setCart] = useState(0);
  const add = (
    <Button variant="secondary" size="sm" icon={<PlusIcon />} aria-label="加入购物车" onPress={() => setCart((n) => n + 1)} />
  );
  return (
    <div style={{ display: "grid", gap: "var(--space-3)", width: "100%" }}>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 11rem), 1fr))", gap: "var(--space-4)" }}>
        <ProductCard name="富士 X-T5 无反相机单机身（98 新·快门 3,200 次）" href="#xt5" image={photo("#e0e7ff", "#312e81")} price={8690} originalPrice={9480} tags={["官方验机", "顺丰包邮"]} sold={428} shop="光影二手相机行" action={add} />
        <ProductCard name="适马 35mm F1.4 DG DN 索尼 E 卡口镜头" href="#sigma-35" image={photo("#fef3c7", "#92400e")} price={3850} sold={162} shop="胶片与数码驿站" action={add} />
        <ProductCard name="峰值设计碳纤维旅行三脚架" href="#tripod" image={photo("#dcfce7", "#166534")} price={2680} tags={["顺丰包邮"]} sold={89} action={add} />
        <ProductCard name="徕卡 M6 旁轴胶片机（1994 年德产黑漆）" href="#leica-m6" image={photo("#fee2e2", "#991b1b")} price={18900} originalPrice={20500} sold={14} isSoldOut />
      </div>
      <p>购物车里有 {cart} 件</p>
    </div>
  );
}
