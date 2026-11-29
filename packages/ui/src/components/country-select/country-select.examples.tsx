"use client";

import { useState } from "react";
import { CountrySelect } from "./country-select";

/**
 * 基础用法，支持按中文名、英文名、当地写法或两位地区代码搜索，并将常用地区置顶。
 */
export function Basic() {
  const [code, setCode] = useState<string | null>("CN");
  return (
    <div style={{ display: "grid", gap: 8, width: 320, maxWidth: "100%" }}>
      <CountrySelect value={code} onChange={setCode} priority={["CN", "HK", "TW", "US", "JP"]} />
      <p style={{ margin: 0 }}>value = {code}</p>
    </div>
  );
}

/**
 * 限定可选的国际物流配送地区，并展示三种尺寸。
 */
export function Limited() {
  const regions = ["CN", "JP", "KR", "SG", "DE", "FR", "GB", "US"];
  return (
    <div style={{ display: "grid", gap: 12, width: 320, maxWidth: "100%" }}>
      <CountrySelect size="sm" aria-label="配送地区（小）" regions={regions} />
      <CountrySelect size="md" aria-label="配送地区（中）" regions={regions} />
      <CountrySelect size="lg" aria-label="配送地区（大）" regions={regions} />
    </div>
  );
}
