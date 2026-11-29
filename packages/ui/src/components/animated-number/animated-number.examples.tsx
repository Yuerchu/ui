"use client";

import { useState } from "react";
import { Button } from "../button/button";
import { AnimatedNumber } from "./animated-number";

const row = { display: "flex", flexWrap: "wrap", alignItems: "center", gap: "var(--space-2)" } as const;
const big = { font: "var(--text-title-2)" } as const;

/**
 * 基础逐位滚动效果，仅变化的数位随增减方向上下滚动。
 */
export function Basic() {
  const [value, setValue] = useState(1_284);
  return (
    <div style={{ display: "grid", gap: "var(--space-3)" }}>
      <span style={big}>
        <AnimatedNumber value={value} />
      </span>
      <div style={row}>
        <Button size="sm" variant="secondary" onPress={() => setValue((v) => v + 1)}>
          +1
        </Button>
        <Button size="sm" variant="secondary" onPress={() => setValue((v) => v + 18)}>
          +18
        </Button>
        <Button size="sm" variant="secondary" onPress={() => setValue((v) => v - 125)}>
          −125
        </Button>
      </div>
    </div>
  );
}

/**
 * 门店月度营收、会员复购率与华东站点访问量示例，演示货币、百分比、紧凑格式与前后缀。
 */
export function Formats() {
  const [n, setN] = useState(0);
  const values = [
    [261_700, 0.124, 18_420],
    [258_350, 0.097, 21_960],
    [274_090, 0.152, 136_800],
  ] as const;
  const [revenue, rate, users] = values[n % values.length]!;
  return (
    <div style={{ display: "grid", gap: "var(--space-3)" }}>
      <div style={{ ...row, gap: "var(--space-6)", font: "var(--text-title-3)" }}>
        <AnimatedNumber value={revenue} format={{ style: "currency", currency: "CNY", maximumFractionDigits: 0 }} suffix="/月" />
        <AnimatedNumber value={rate} format={{ style: "percent", maximumFractionDigits: 1 }} />
        <AnimatedNumber value={users} format={{ notation: "compact" }} prefix="约 " />
      </div>
      <div style={row}>
        <Button size="sm" variant="secondary" onPress={() => setN((v) => v + 1)}>
          换一组数据
        </Button>
      </div>
    </div>
  );
}

/**
 * 开启 `showChange` 展示累计差值浮标，并用 `positiveIs` 区分正向与负向指标。
 */
export function ShowChange() {
  const [online, setOnline] = useState(2_388);
  const [queue, setQueue] = useState(14);
  return (
    <div style={{ display: "grid", gap: "var(--space-4)" }}>
      {/* 差值提示画在数字右边、不占位置：两列之间留够它的宽度 */}
      <div style={{ ...row, columnGap: "var(--space-16)" }}>
        <div style={{ display: "grid", gap: "var(--space-1)" }}>
          <span style={{ color: "var(--text-secondary)", font: "var(--text-small-medium)" }}>在线人数</span>
          <span style={big}>
            <AnimatedNumber value={online} showChange positiveIs="up" />
          </span>
        </div>
        <div style={{ display: "grid", gap: "var(--space-1)" }}>
          <span style={{ color: "var(--text-secondary)", font: "var(--text-small-medium)" }}>排队中</span>
          <span style={big}>
            <AnimatedNumber value={queue} showChange positiveIs="down" />
          </span>
        </div>
      </div>
      <div style={row}>
        <Button size="sm" variant="secondary" onPress={() => setOnline((v) => v + 18)}>
          在线 +18
        </Button>
        <Button size="sm" variant="secondary" onPress={() => setOnline((v) => v - 7)}>
          在线 −7
        </Button>
        <Button size="sm" variant="secondary" onPress={() => setQueue((v) => v + 3)}>
          排队 +3
        </Button>
        <Button size="sm" variant="secondary" onPress={() => setQueue((v) => Math.max(0, v - 5))}>
          排队 −5
        </Button>
      </div>
    </div>
  );
}
