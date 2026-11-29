"use client";

import { useState } from "react";
import { Button } from "../button/button";
import { Card } from "../card/card";
import { BarChart, DonutChart, LineChart, ScatterChart } from "./chart";

// 示例数据都是固定的（不用随机数），服务端和浏览器一致
const day = (d: number) => new Date(2026, 9, d);
const visits = [
  1820, 1904, 2210, 2045, 1630, 1210, 1302, 1966, 2130, 2388, 2251, 1720, 1288, 1350, 2041, 2290, 2480, 2402, 1880, 1402,
  1466, 2203, 2412, 2630, 2575, 2016, 1530, 1612,
].map((v, i) => ({ date: day(i + 1), visits: v }));

/**
 * 单系列按天趋势折线图，演示同一年份时间轴标签随容器宽度自动稀疏显示的效果。
 */
export function Basic() {
  return <LineChart variant="line" heading="每日访问量" description="2026 年 10 月，含机器人流量" data={visits} x="date" series={[{ key: "visits", label: "访问量" }]} />;
}

const revenue = [
  { month: "1 月", revenue: 182_000, cost: 120_400, refund: 8_200 },
  { month: "2 月", revenue: 168_500, cost: 118_900, refund: 9_100 },
  { month: "3 月", revenue: 214_300, cost: 131_200, refund: 7_400 },
  { month: "4 月", revenue: 236_900, cost: 140_800, refund: 10_300 },
  { month: "5 月", revenue: 228_100, cost: 152_600, refund: 12_900 },
  { month: "6 月", revenue: 261_700, cost: 158_300, refund: 11_600 },
];

/**
 * 三个系列按月份展示，点击图例可切换对应系列显隐；数值一万以上自动采用“万”紧凑格式。
 */
export function MultipleSeries() {
  return (
    <LineChart
      heading="收入和成本"
      data={revenue}
      x="month"
      xLabel="月份"
      series={[
        { key: "revenue", label: "收入" },
        { key: "cost", label: "成本" },
        { key: "refund", label: "退款" },
      ]}
      valueFormat={{ style: "currency", currency: "CNY", maximumFractionDigits: 0 }}
      showDots
    />
  );
}

const traffic = Array.from({ length: 24 }, (_, h) => ({
  hour: new Date(2026, 9, 28, h),
  web: Math.round(400 + 300 * Math.sin(((h - 6) / 24) * 2 * Math.PI) + (h % 3) * 40),
  api: Math.round(260 + 160 * Math.sin(((h - 9) / 24) * 2 * Math.PI) + (h % 4) * 25),
  mobile: Math.round(180 + 140 * Math.sin(((h - 3) / 24) * 2 * Math.PI)),
}));

/**
 * 使用 `variant="area"` 与 `stacked` 展示多端每小时请求量的总量变化与构成，时间轴按小时自动显示时分刻度。
 */
export function StackedArea() {
  return (
    <LineChart
      heading="请求量构成"
      description="每小时请求数"
      variant="area"
      stacked
      curve="monotone"
      data={traffic}
      x="hour"
      series={[
        { key: "web", label: "网页" },
        { key: "api", label: "开放接口" },
        { key: "mobile", label: "移动端" },
      ]}
    />
  );
}

const uptime = [
  { week: "第 40 周", rate: 0.9991 },
  { week: "第 41 周", rate: 0.9984 },
  { week: "第 42 周", rate: null },
  { week: "第 43 周", rate: 0.9962 },
  { week: "第 44 周", rate: 0.9995 },
];

/**
 * 展示百分比格式、不从零开始的纵轴及 `null` 断点，无可见标题时通过 `aria-label` 命名。
 */
export function PercentWithGaps() {
  return (
    <LineChart
      aria-label="服务可用率（按周）"
      data={uptime}
      x="week"
      series={[{ key: "rate", label: "可用率" }]}
      valueFormat={{ style: "percent", maximumFractionDigits: 2 }}
      includeZero={false}
      showDots
      height={200}
    />
  );
}

/**
 * 嵌入 `Card` 容器时，将 `--ui-chart-bg` 设为卡片底色以匹配卡片背景。
 */
export function InCard() {
  return (
    <Card style={{ ["--ui-chart-bg" as string]: "var(--surface)" }}>
      <LineChart heading="活跃用户" data={visits} x="date" series={[{ key: "visits", label: "活跃用户" }]} height={180} showTableToggle={false} />
    </Card>
  );
}

/**
 * 演示数据加载中与无数据时的占位状态，并支持通过 `emptyState` 自定义空状态提示。
 */
export function LoadingAndEmpty() {
  const [loading, setLoading] = useState(true);
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-4)" }}>
      <Button size="sm" variant="secondary" onPress={() => setLoading((v) => !v)}>
        {loading ? "加载完成" : "重新加载"}
      </Button>
      <LineChart heading="转化率" isLoading={loading} data={[] as { date: Date; rate: number }[]} x="date" series={[{ key: "rate", label: "转化率" }]} height={160} />
      <LineChart heading="退款" data={[] as { date: Date; refunds: number }[]} x="date" series={[{ key: "refunds", label: "退款" }]} emptyState="这段时间没有退款" height={160} />
    </div>
  );
}

const channels = [
  { channel: "官网", orders: 1284 },
  { channel: "应用商店", orders: 962 },
  { channel: "小程序", orders: 1530 },
  { channel: "合作伙伴", orders: 418 },
  { channel: "线下门店", orders: 240 },
];

/**
 * 基础竖向柱状图，用于比较本月各渠道的订单数量。
 */
export function Bars() {
  return <BarChart heading="各渠道订单数" description="本月" data={channels} x="channel" xLabel="渠道" series={[{ key: "orders", label: "订单数" }]} />;
}

const quarterly = [
  { quarter: "第一季度", north: 420, south: 380, west: 160 },
  { quarter: "第二季度", north: 468, south: 402, west: 214 },
  { quarter: "第三季度", north: 512, south: 455, west: 236 },
  { quarter: "第四季度", north: 590, south: 471, west: 302 },
];
const regions = [
  { key: "north" as const, label: "华北" },
  { key: "south" as const, label: "华南" },
  { key: "west" as const, label: "西部" },
];

/**
 * 多系列分组柱状图，按季度并排对比不同地区的新增客户数。
 */
export function Grouped() {
  return <BarChart heading="各地区新增客户" data={quarterly} x="quarter" xLabel="季度" series={regions} />;
}

/**
 * 开启 `stacked` 将多系列柱体堆叠展示，直观呈现各季度新增客户的总量与地区构成。
 */
export function Stacked() {
  return <BarChart heading="新增客户构成" data={quarterly} x="quarter" xLabel="季度" series={regions} stacked />;
}

const tickets = [
  { team: "支付和结算", hours: 3.2 },
  { team: "账号与安全（含实名认证、找回密码）", hours: 5.8 },
  { team: "物流", hours: 9.4 },
  { team: "售后退换货", hours: 12.6 },
  { team: "企业客户", hours: 1.9 },
  { team: "其他", hours: 6.1 },
];

/**
 * 通过 `layout="horizontal"` 切换为横向条形图，适合类别名称较长或类别较多的场景，过长标签会自动截断并在提示框与表格中保留完整名称。
 */
export function Horizontal() {
  return (
    <BarChart
      heading="平均首次响应时间"
      description="单位：小时"
      layout="horizontal"
      data={tickets}
      x="team"
      xLabel="团队"
      series={[{ key: "hours", label: "首次响应" }]}
      valueFormat={{ maximumFractionDigits: 1 }}
    />
  );
}

const profit = [
  { month: "1 月", profit: 42_000 },
  { month: "2 月", profit: -18_500 },
  { month: "3 月", profit: 26_300 },
  { month: "4 月", profit: -6_200 },
  { month: "5 月", profit: 51_800 },
  { month: "6 月", profit: 38_400 },
];

/**
 * 包含正负数值的柱状图，负值向零轴下方延伸并突出显示零基线，适合展示月度盈亏。
 */
export function Negative() {
  return (
    <BarChart
      heading="每月利润"
      data={profit}
      x="month"
      xLabel="月份"
      series={[{ key: "profit", label: "利润" }]}
      valueFormat={{ style: "currency", currency: "CNY", maximumFractionDigits: 0 }}
    />
  );
}

const sources = [
  { source: "官网", orders: 1284 },
  { source: "小程序", orders: 1530 },
  { source: "应用商店", orders: 962 },
  { source: "合作伙伴", orders: 418 },
];

/**
 * 基础环形图展示各渠道订单占总量的比例，并在中心显示合计数值。点击图例隐藏某一来源后，占比会按剩余项重新计算。
 */
export function Donut() {
  return <DonutChart heading="订单来源" description="本月" data={sources} label="source" value="orders" labelColumn="来源" />;
}

const storage = [
  { type: "视频", bytes: 182 },
  { type: "图片", bytes: 96 },
  { type: "文档", bytes: 41 },
  { type: "备份", bytes: 22 },
  { type: "日志", bytes: 9 },
  { type: "其他文件", bytes: 4 },
];

/**
 * 超过 4 块扇区时保留最大的 3 块，其余自动合并为灰色的“其他”。
 */
export function DonutWithOther() {
  return (
    <DonutChart
      heading="存储空间"
      data={storage}
      label="type"
      value="bytes"
      labelColumn="类型"
      totalLabel="已用"
      valueFormat={{ style: "unit", unit: "gigabyte", maximumFractionDigits: 0 }}
      height={180}
    />
  );
}

// 示例数据按序号生成（不用随机数：服务端和浏览器一致）
const SERVICES = ["网关", "订单", "搜索"];
const endpoints = Array.from({ length: 36 }, (_, i) => {
  const service = SERVICES[i % 3]!;
  const k = Math.floor(i / 3);
  // 每个服务的响应时间分布在各自的区间里，错误率大致随响应时间上升，带一点起伏
  const latency = [90, 220, 380][i % 3]! + k * [11, 17, 23][i % 3]! + ((k * 29) % 13);
  return {
    path: `/${["api", "v2", "internal"][i % 3]}/${["users", "orders", "search", "cart", "pay", "stock"][(i * 5) % 6]}/${i}`,
    service,
    latency,
    errors: Math.round((0.002 + (latency / 700) * 0.028 + (((k * 7) % 5) - 2) * 0.0025) * 10000) / 10000,
  };
});

/**
 * 散点图按服务分组着色，鼠标悬停在数据点上时显示接口路径与两项指标，键盘左右键按响应时间从小到大逐点浏览。
 */
export function Scatter() {
  return (
    <ScatterChart
      heading="接口响应时间与错误率"
      description="最近 24 小时，每个点是一个接口"
      data={endpoints}
      x="latency"
      y="errors"
      group="service"
      xLabel="响应时间（毫秒）"
      yLabel="错误率"
      pointLabel={(d) => d.path}
      valueFormat={{ style: "percent", maximumFractionDigits: 1 }}
    />
  );
}

/**
 * 设置 `initialWidth` 后在服务端渲染与静态导出阶段即可输出图表，挂载后按容器实际宽度重绘。
 */
export function ServerRendered() {
  return (
    <div style={{ width: 480, maxWidth: "100%" }}>
      <BarChart heading="各渠道订单（服务端出图）" data={channels} x="channel" series={[{ key: "orders", label: "订单" }]} initialWidth={480} />
    </div>
  );
}

const WEEKS = [
  [
    { day: "周一", web: 320, app: 210 },
    { day: "周二", web: 410, app: 260 },
    { day: "周三", web: 380, app: 300 },
    { day: "周四", web: 460, app: 280 },
    { day: "周五", web: 520, app: 350 },
  ],
  [
    { day: "周一", web: 280, app: 330 },
    { day: "周二", web: 350, app: 310 },
    { day: "周三", web: 610, app: 420 },
    { day: "周四", web: 390, app: 380 },
    { day: "周五", web: 450, app: 520 },
  ],
];

/**
 * 切换“本周 / 上周”数据演示结构一致时的弹簧过渡效果。
 */
export function Transitions() {
  const [week, setWeek] = useState(0);
  const data = WEEKS[week]!;
  const series = [
    { key: "web" as const, label: "网页" },
    { key: "app" as const, label: "应用" },
  ];
  return (
    <div style={{ display: "grid", gap: "var(--space-4)", width: "100%" }}>
      <div>
        <Button size="sm" variant="secondary" onPress={() => setWeek((w) => 1 - w)}>
          {week === 0 ? "看上周" : "看本周"}
        </Button>
      </div>
      <BarChart heading={week === 0 ? "本周订单" : "上周订单"} data={data} x="day" series={series} />
      <LineChart heading={week === 0 ? "本周访问" : "上周访问"} data={data} x="day" series={series} showDots />
    </div>
  );
}

// 90 天的每日请求数（按序号生成）
const daily = Array.from({ length: 90 }, (_, i) => ({
  date: new Date(2026, 7, 1 + i),
  requests: 1200 + Math.round(400 * Math.sin(i / 6) + ((i * 37) % 23) * 18 + (i > 60 ? (i - 60) * 25 : 0)),
}));

/**
 * 演示横轴框选缩放、按住 `Shift` 拖动平移与“重置缩放”操作。
 */
export function Zoom() {
  return <LineChart heading="每日请求数" description="最近 90 天" data={daily} x="date" series={[{ key: "requests", label: "请求数" }]} allowsZoom />;
}
