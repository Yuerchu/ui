"use client";

import { useState } from "react";
import { Button } from "../button/button";
import { Sparkline } from "./sparkline";
import { Stack } from "../stack/stack";

const dailyDispatches = [1820, 1904, 2210, 2045, 1630, 1210, 1302, 1966, 2130, 2388, 2251, 1720, 1288, 1350, 2041, 2290, 2480, 2402, 1880, 1402, 1466, 2203, 2412, 2630];

/**
 * 基础折线形态，宽度自适应外层容器，并为读屏自动生成起止与极值概要。
 */
export function Basic() {
  return (
    <div style={{ width: 160 }}>
      <Sparkline variant="line" aria-label="近 24 日华东干线日均发车量" data={dailyDispatches} />
    </div>
  );
}

/**
 * 面积填充形态，通过 `null` 断开缺失时间段，并使用 `--ui-sparkline-color` 调整线条颜色。
 */
export function AreaWithGaps() {
  return (
    <div style={{ width: 240, ["--ui-sparkline-color" as string]: "var(--series-3)" }}>
      <Sparkline
        variant="area"
        aria-label="每小时异常滞留件数"
        data={[4, 6, 3, 8, null, null, 5, 9, 14, 7, 6, 4]}
        height={40}
      />
    </div>
  );
}

const corridors = [
  { name: "沪宁干线", data: [120, 132, 128, 140, 151, 149, 162] },
  { name: "广深干线", data: [88, 84, 90, 79, 72, 70, 66] },
  { name: "京津干线", data: [40, 42, 41, 43, 42, 44, 43] },
];

/**
 * 嵌入干线运营列表行内，配合右侧当前数值直观展示近 7 日班次走势。
 */
export function InList() {
  return (
    <Stack as="ul" style={{ width: "100%", maxWidth: 360 }}>
      {corridors.map((s) => (
        <Stack as="li" key={s.name} direction="horizontal" align="center" gap={3}>
          <span style={{ width: "6em", flexShrink: 0 }}>{s.name}</span>
          <span style={{ flex: 1, minWidth: 0 }}>
            <Sparkline aria-label={`${s.name}近 7 日班次量`} data={s.data} height={24} />
          </span>
          <span style={{ width: "4em", flexShrink: 0, textAlign: "end", fontVariantNumeric: "tabular-nums" }}>{s.data.at(-1)}</span>
        </Stack>
      ))}
    </Stack>
  );
}

/**
 * 加载中显示等高占位骨架，数据就绪后平滑切换为折线，保持周围布局稳定。
 */
export function Loading() {
  const [isLoading, setLoading] = useState(true);
  return (
    <Stack direction="horizontal" align="center" aria-busy={isLoading}>
      <div style={{ width: 160 }}>
        <Sparkline aria-label="近 24 日华东干线日均发车量" data={isLoading ? [] : dailyDispatches} isLoading={isLoading} />
      </div>
      <Button variant="secondary" size="sm" onPress={() => setLoading((v) => !v)}>
        {isLoading ? "加载完成" : "重新加载"}
      </Button>
    </Stack>
  );
}
