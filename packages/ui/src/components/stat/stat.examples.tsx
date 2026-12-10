"use client";

import { useState } from "react";
import { useNumberFormatter } from "react-aria";
import { Button } from "../button/button";
import { Card } from "../card/card";
import { Meter } from "../meter/meter";
import { Segment, SegmentedControl } from "../segmented-control/segmented-control";
import { Stat } from "./stat";
import { Grid } from "../grid/grid";
import { Stack } from "../stack/stack";

/**
 * 基础用法，展示单期干线履约营收与环比增长，默认以数值上升为正向变化。
 */
export function Basic() {
  return <Stat label="本月干线履约额" value={261_700} valueFormat={{ style: "currency", currency: "CNY", maximumFractionDigits: 0 }} delta={0.124} deltaLabel="较上月" />;
}

/**
 * 通过 `positiveIs` 区分指标方向：滞留率与平均中转耗时以降低为佳（`down`），新增运营班次则设为中性（`neutral`）。
 */
export function Direction() {
  return (
    <Grid minColumnWidth={160} gap={6} style={{ width: "100%" }}>
      <Stat label="异常滞留率" value={0.0042} valueFormat={{ style: "percent", maximumFractionDigits: 2 }} delta={-0.18} deltaLabel="较上周" positiveIs="down" />
      <Stat label="平均中转耗时" value="182 分钟" delta={0.06} deltaLabel="较上周" positiveIs="down" />
      <Stat label="运营干线数" value={1_284} delta={32} deltaFormat={{ maximumFractionDigits: 0 }} deltaLabel="本周新增" positiveIs="neutral" />
    </Grid>
  );
}

const dispatches = [1820, 1904, 2210, 2045, 1630, 1210, 1302, 1966, 2130, 2388, 2251, 1720, 1288, 1350];

/**
 * 仪表盘并排卡片布局，结合近期趋势线、口径说明与加载态。
 */
export function Dashboard() {
  return (
    <Grid minColumnWidth={200} gap={4} style={{ width: "100%" }}>
      <Card>
        <Stat label="准点到达班次" value={18_420} delta={0.083} deltaLabel="较上周" trend={dispatches} />
      </Card>
      <Card>
        <Stat label="当日签收运单" value={4_194} delta={-0.021} deltaLabel="较上周" trend={[...dispatches].reverse()} description="不含已拦截退回运单" />
      </Card>
      <Card>
        <Stat label="一次分拣准确率" value={0.9862} valueFormat={{ style: "percent", maximumFractionDigits: 2 }} isLoading />
      </Card>
    </Grid>
  );
}

const snapshots = [
  { online: 2_388, onlineDelta: 0.083, queue: 14, queueDelta: -0.12 },
  { online: 2_406, onlineDelta: 0.091, queue: 17, queueDelta: 0.06 },
  { online: 2_379, onlineDelta: 0.078, queue: 11, queueDelta: -0.21 },
  { online: 2_452, onlineDelta: 0.102, queue: 9, queueDelta: -0.3 },
];

/**
 * 实时调度监控面板：点击“刷新”更新数据，开启 `showChange` 后会在数值右侧短暂浮出差值提示。
 */
export function Live() {
  const [n, setN] = useState(0);
  const d = snapshots[n % snapshots.length]!;
  return (
    <Grid gap={4} style={{ width: "100%" }}>
      <Grid minColumnWidth={200} gap={4}>
        <Card>
          <Stat label="在途干线车次" value={d.online} delta={d.onlineDelta} deltaLabel="较昨日同期" showChange />
        </Card>
        <Card>
          <Stat label="排队中" value={d.queue} delta={d.queueDelta} deltaLabel="较 1 小时前" positiveIs="down" showChange />
        </Card>
      </Grid>
      <div>
        <Button size="sm" variant="secondary" onPress={() => setN((v) => v + 1)}>
          刷新
        </Button>
      </div>
    </Grid>
  );
}

const PERIODS = {
  week: { label: "本周", revenue: 182_400, delta: 0.064, target: 250_000, trend: [21, 24, 23, 27, 25, 30, 32].map((n) => n * 1000) },
  month: { label: "本月", revenue: 731_900, delta: -0.018, target: 1_000_000, trend: [168, 172, 181, 176, 190, 185, 210].map((n) => n * 1000) },
} as const;

/**
 * 组合 Stat、Meter 与 SegmentedControl 构成的周报 KPI 卡片，切换周期时仅变动数字位滚动。
 */
export function KpiCard() {
  const [period, setPeriod] = useState<keyof typeof PERIODS>("week");
  const data = PERIODS[period];
  const money = { style: "currency", currency: "CNY", maximumFractionDigits: 0 } as const;
  const format = useNumberFormatter(money);
  return (
    <div style={{ width: 360, maxWidth: "100%" }}>
      <Card
        style={{ width: "100%" }}
        heading="干线运费结算"
        actions={
          <SegmentedControl aria-label="统计周期" size="sm" selectedKey={period} onSelectionChange={(k) => setPeriod(k as keyof typeof PERIODS)}>
            <Segment id="week">周</Segment>
            <Segment id="month">月</Segment>
          </SegmentedControl>
        }
      >
        <Grid>
          <Stat label={data.label} value={data.revenue} valueFormat={money} delta={data.delta} deltaLabel="较上期" trend={data.trend} />
          <Meter label="距月度目标" value={data.revenue} maxValue={data.target} valueLabel={`还差 ${format.format(data.target - data.revenue)}`} />
        </Grid>
      </Card>
    </div>
  );
}

const CHANNELS = [
  { id: "east", label: "华东干线", value: 4_820 },
  { id: "south", label: "华南干线", value: 3_150 },
  { id: "north", label: "华北干线", value: 1_940 },
  { id: "west", label: "西南干线", value: 860 },
];

/**
 * 干线运量构成卡片：鼠标悬停在分段条或列表项上时，顶部数字平滑切换为对应大区运量，图例色随大区固定。
 */
export function Breakdown() {
  const [active, setActive] = useState<string | null>(null);
  const total = CHANNELS.reduce((sum, c) => sum + c.value, 0);
  const current = CHANNELS.find((c) => c.id === active);
  const color = (i: number) => `var(--series-${i + 1})`;
  const number = useNumberFormatter();
  return (
    <div style={{ width: 360, maxWidth: "100%" }}>
      <Card heading="干线运单分布" style={{ width: "100%" }}>
        <Grid>
          <Stat label={current ? current.label : "全部大区"} value={current ? current.value : total} description={current ? `占 ${Math.round((current.value / total) * 100)}%` : "近 7 日运营周报"} />
          <Stack aria-hidden="true" direction="horizontal" gap={1} style={{ height: 10 }}>
            {CHANNELS.map((c, i) => (
              <span
                key={c.id}
                onPointerEnter={() => setActive(c.id)}
                onPointerLeave={() => setActive(null)}
                style={{ flex: c.value, borderRadius: 3, background: color(i), opacity: active && active !== c.id ? 0.35 : 1 }}
              />
            ))}
          </Stack>
          <Grid aria-label="大区运量排名" as="ol" gap={1}>
            {CHANNELS.map((c, i) => (
              <Stack
                key={c.id}
                onPointerEnter={() => setActive(c.id)}
                onPointerLeave={() => setActive(null)}
                as="li" direction="horizontal" gap={2} align="center" style={{ font: "var(--text-small)" }}
              >
                <span aria-hidden="true" style={{ width: 8, height: 8, borderRadius: 2, background: color(i) }} />
                <span style={{ flex: 1 }}>{c.label}</span>
                <span style={{ fontVariantNumeric: "tabular-nums" }}>{number.format(c.value)}</span>
              </Stack>
            ))}
          </Grid>
        </Grid>
      </Card>
    </div>
  );
}
