/*
 * LineChart / BarChart：图例开关、键盘浏览和播报、表格视图、空和加载状态；刻度和标签的纯函数。
 */
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import type { ReactElement } from "react";
import { renderToString } from "react-dom/server";
import { I18nProvider } from "react-aria";
import { afterEach, describe, expect, it, vi } from "vitest";
import { BarChart, DonutChart, LineChart, ScatterChart } from "../src/components/chart/chart";
import { useTween } from "../src/components/chart/chart-frame";
import { barPath, labelStride, linearTicks, textWidth, tickTarget, timeLabelFormat, truncateLabel } from "../src/components/chart/chart-scale";
import { loading } from "../src/lib/motion-tokens";
import { lastAnnouncement, resetAnnouncements } from "./announcer";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

afterEach(() => {
  cleanup();
  resetAnnouncements();
});

const zh = (ui: ReactElement) => render(<I18nProvider locale="zh-CN">{ui}</I18nProvider>);

const data = [
  { month: "1 月", revenue: 182_000, cost: 120_400 },
  { month: "2 月", revenue: 168_500, cost: null },
  { month: "3 月", revenue: 214_300, cost: 131_200 },
];
const series = [
  { key: "revenue" as const, label: "收入" },
  { key: "cost" as const, label: "成本" },
];

const lines = (root: HTMLElement) => [...root.querySelectorAll(".ui-chart__series")];

describe("LineChart", () => {
  it("figure 以标题命名；每个系列一条线，颜色按顺序", () => {
    zh(<LineChart heading="收入和成本" data={data} x="month" series={series} />);
    const figure = screen.getByRole("figure", { name: "收入和成本" });
    const groups = lines(figure);
    expect(groups.map((g) => (g as HTMLElement).style.color)).toEqual(["var(--series-1)", "var(--series-2)"]);
    // SVG 对读屏隐藏，数据从键盘浏览和表格读
    expect(figure.querySelector("svg")?.getAttribute("aria-hidden")).toBe("true");
  });

  it("图例：点一项隐藏系列，颜色不变；最后一个不能隐藏", () => {
    zh(<LineChart heading="收入和成本" data={data} x="month" series={series} />);
    const legend = screen.getByRole("toolbar", { name: /图例/ });
    const revenue = within(legend).getByRole("button", { name: "收入" });
    expect(revenue.getAttribute("aria-pressed")).toBe("true");
    fireEvent.click(revenue);
    expect(revenue.getAttribute("aria-pressed")).toBe("false");
    const figure = screen.getByRole("figure");
    expect(lines(figure).map((g) => (g as HTMLElement).style.color)).toEqual(["var(--series-2)"]);
    fireEvent.click(within(legend).getByRole("button", { name: "成本" }));
    expect(within(legend).getByRole("button", { name: "成本" }).getAttribute("aria-pressed")).toBe("true");
  });

  it("键盘：左右键逐个浏览，上下键切换系列，播报和提示框一致；缺失值读成“无数据”", async () => {
    zh(<LineChart heading="收入和成本" data={data} x="month" series={series} valueFormat={{ style: "currency", currency: "CNY", maximumFractionDigits: 0 }} />);
    const plot = screen.getByRole("application");
    expect(plot.getAttribute("aria-label")).toBe("收入和成本，折线图，2 个系列，3 个点，用左右方向键逐个查看数据，上下方向键切换系列");
    act(() => plot.focus());
    fireEvent.keyDown(plot, { key: "ArrowRight" });
    await waitFor(() => expect(lastAnnouncement()).toBe("1 月，收入：¥182,000"));
    expect(plot.querySelector(".ui-chart__tooltip")?.textContent).toContain("¥182,000");
    fireEvent.keyDown(plot, { key: "ArrowRight" });
    fireEvent.keyDown(plot, { key: "ArrowDown" });
    await waitFor(() => expect(lastAnnouncement()).toBe("2 月，成本：无数据"));
    fireEvent.keyDown(plot, { key: "End" });
    await waitFor(() => expect(lastAnnouncement()).toBe("3 月，成本：¥131,200"));
    // 键盘选中的系列以外的系列变淡
    expect(lines(screen.getByRole("figure"))[0]!.hasAttribute("data-dimmed")).toBe(true);
    fireEvent.keyDown(plot, { key: "Escape" });
    expect(plot.querySelector(".ui-chart__tooltip")).toBeNull();
  });

  it("隐藏系列后上下键只在可见系列之间切换", async () => {
    zh(<LineChart heading="收入和成本" data={data} x="month" series={series} defaultHiddenSeries={["revenue"]} />);
    const plot = screen.getByRole("application");
    act(() => plot.focus());
    fireEvent.keyDown(plot, { key: "ArrowRight" });
    fireEvent.keyDown(plot, { key: "ArrowUp" });
    await waitFor(() => expect(lastAnnouncement()).toBe("1 月，成本：120,400"));
  });

  it("表格视图：横轴一列 + 每个可见系列一列", () => {
    zh(<LineChart heading="收入和成本" xLabel="月份" data={data} x="month" series={series} />);
    fireEvent.click(screen.getByRole("radio", { name: "表格" }));
    const table = screen.getByRole("grid", { name: "收入和成本的数据" });
    const rows = within(table).getAllByRole("row");
    expect(rows[0]!.textContent).toBe("月份收入成本");
    expect(rows[2]!.textContent).toBe("2 月168,500无数据");
  });

  it("时间轴：按时间排序，提示框写完整日期", async () => {
    const days = [
      { date: new Date(2026, 9, 3), v: 3 },
      { date: new Date(2026, 9, 1), v: 1 },
      { date: new Date(2026, 9, 2), v: 2 },
    ];
    zh(<LineChart aria-label="趋势" data={days} x="date" series={[{ key: "v", label: "数量" }]} />);
    const plot = screen.getByRole("application");
    act(() => plot.focus());
    fireEvent.keyDown(plot, { key: "Home" });
    await waitFor(() => expect(lastAnnouncement()).toBe("10月1日，数量：1"));
  });

  it("没有数据、加载中：不画图，绘图区不能聚焦", () => {
    const empty: { d: string; v: number }[] = [];
    const { rerender } = zh(<LineChart heading="退款" data={empty} x="d" series={[{ key: "v", label: "退款" }]} emptyState="没有退款" />);
    expect(screen.getByText("没有退款")).toBeTruthy();
    expect(screen.queryByRole("application")).toBeNull();
    rerender(
      <I18nProvider locale="zh-CN">
        <LineChart heading="退款" isLoading data={empty} x="d" series={[{ key: "v", label: "退款" }]} />
      </I18nProvider>,
    );
    expect(screen.getByRole("progressbar", { name: "退款加载中" })).toBeTruthy();
  });

  it("加载的时机：等待阶段转圈不可见；转圈出现后停够了才画图", () => {
    vi.useFakeTimers();
    try {
      const data = [{ d: "1日", v: 1 }, { d: "2日", v: 2 }];
      const view = (isLoading: boolean) => (
        <I18nProvider locale="zh-CN">
          <LineChart heading="退款" isLoading={isLoading} data={isLoading ? [] : data} x="d" series={[{ key: "v", label: "退款" }]} />
        </I18nProvider>
      );
      const { container, rerender } = render(view(true));
      const overlay = () => container.querySelector<HTMLElement>('.ui-chart__overlay[data-status="loading"]');
      expect(overlay()!.dataset.waiting).toBe("true");
      act(() => vi.advanceTimersByTime(loading.showDelay));
      expect(overlay()!.dataset.waiting).toBeUndefined();
      rerender(view(false));
      expect(overlay()).not.toBeNull();
      act(() => vi.advanceTimersByTime(loading.minVisible));
      expect(overlay()).toBeNull();
    } finally {
      vi.useRealTimers();
    }
  });
});

describe("chart-scale", () => {
  it("刻度数按像素：每 50px 一个，2–5 个", () => {
    expect(tickTarget(40)).toBe(2);
    expect(tickTarget(160)).toBe(3);
    expect(tickTarget(1000)).toBe(5);
  });

  it("整齐的范围和刻度，小数位数跟着步长", () => {
    expect(linearTicks([0, 261_700], 200)).toEqual({ domain: [0, 300_000], ticks: [0, 100_000, 200_000, 300_000], digits: 0 });
    const small = linearTicks([0.1, 0.9], 200);
    expect(small.digits).toBe(1);
    expect(small.ticks.every((t) => Number(t.toFixed(1)) === t)).toBe(true);
    // 全是同一个值：上下留出范围
    expect(linearTicks([0, 0], 200).domain).toEqual([0, 1]);
  });

  it("文字宽度：中文 1em，数字 0.6em", () => {
    expect(textWidth("1 月", 10)).toBe(6 + 6 + 10);
  });

  it("标签太挤时隔几个显示一个", () => {
    const pos = [0, 20, 40, 60, 80];
    expect(labelStride(pos, [10, 10, 10, 10, 10])).toBe(1);
    expect(labelStride(pos, [30, 30, 30, 30, 30])).toBe(2);
    expect(labelStride(pos, [40, 40, 40, 40, 40])).toBe(3);
  });

  it("时间标签：按刻度间隔选精度，同一年不写年份", () => {
    const d = (m: number, day: number, h = 0) => new Date(2026, m, day, h);
    expect(timeLabelFormat([d(9, 1), d(9, 3)], [d(9, 1), d(9, 28)])).toEqual({ month: "numeric", day: "numeric" });
    expect(timeLabelFormat([d(9, 1, 0), d(9, 1, 3)], [d(9, 1), d(9, 1, 23)])).toEqual({ hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
    expect(timeLabelFormat([d(0, 1), d(3, 1)], [d(0, 1), new Date(2027, 5, 1)])).toEqual({ year: "numeric", month: "short" });
  });
});

const quarterly = [
  { q: "Q1", north: 420, south: -40 },
  { q: "Q2", north: 468, south: 402 },
];
const regions = [
  { key: "north" as const, label: "华北" },
  { key: "south" as const, label: "华南" },
];
const bars = (root: HTMLElement) => [...root.querySelectorAll<SVGPathElement>(".ui-chart__bar")];

describe("BarChart", () => {
  it("并排：每个系列每个类别一根柱子；负数也画", () => {
    zh(<BarChart heading="新增客户" data={quarterly} x="q" series={regions} />);
    const figure = screen.getByRole("figure", { name: "新增客户" });
    expect(figure.dataset.layout).toBe("vertical");
    expect(bars(figure).filter((b) => b.getAttribute("d"))).toHaveLength(4);
    expect(screen.getByRole("application").getAttribute("aria-label")).toBe(
      "新增客户，柱状图，2 个系列，2 个类别，用左右方向键逐个查看类别，上下方向键切换系列",
    );
  });

  it("竖柱：左右键浏览类别、上下键切换系列", async () => {
    zh(<BarChart heading="新增客户" data={quarterly} x="q" series={regions} />);
    const plot = screen.getByRole("application");
    act(() => plot.focus());
    fireEvent.keyDown(plot, { key: "ArrowRight" });
    await waitFor(() => expect(lastAnnouncement()).toBe("Q1，华北：420"));
    fireEvent.keyDown(plot, { key: "ArrowDown" });
    await waitFor(() => expect(lastAnnouncement()).toBe("Q1，华南：-40"));
    // 选中的类别画底色
    expect(plot.querySelector(".ui-chart__band")).not.toBeNull();
  });

  it("横条：上下键浏览类别、左右键切换系列（跟着排列方向）", async () => {
    zh(<BarChart heading="新增客户" layout="horizontal" data={quarterly} x="q" series={regions} />);
    const plot = screen.getByRole("application");
    expect(plot.getAttribute("aria-label")).toContain("条形图");
    act(() => plot.focus());
    fireEvent.keyDown(plot, { key: "ArrowDown" });
    fireEvent.keyDown(plot, { key: "ArrowDown" });
    await waitFor(() => expect(lastAnnouncement()).toBe("Q2，华北：468"));
    fireEvent.keyDown(plot, { key: "ArrowRight" });
    await waitFor(() => expect(lastAnnouncement()).toBe("Q2，华南：402"));
  });

  it("堆叠：每个类别只有最外面一段是圆角", () => {
    const data = [{ q: "Q1", a: 10, b: 20 }];
    zh(<BarChart aria-label="构成" stacked data={data} x="q" series={[{ key: "a", label: "A" }, { key: "b", label: "B" }]} />);
    const [a, b] = bars(screen.getByRole("figure"));
    expect(a!.getAttribute("d")).not.toContain("A");
    expect(b!.getAttribute("d")).toContain("A");
  });
});

describe("barPath / truncateLabel", () => {
  it("只有数值那一端是圆角，圆角不超过宽度一半", () => {
    expect(barPath(0, 0, 4, 20, 4, "top")).toBe("M2,0H2A2,2 0 0 1 4,2V20H0V2A2,2 0 0 1 2,0Z");
    expect(barPath(0, 0, 10, 10, 4, null)).toBe("M0,0H10V10H0V0Z");
    expect(barPath(0, 0, 10, 0, 4, "top")).toBe("");
  });

  it("太长的标签截断成“…”，宽度不超过上限", () => {
    expect(truncateLabel("物流", 100)).toBe("物流");
    const t = truncateLabel("账号与安全（含实名认证、找回密码）", 72);
    expect(t.endsWith("…")).toBe(true);
    expect(textWidth(t)).toBeLessThanOrEqual(72);
  });
});

describe("DonutChart", () => {
  const sources = [
    { s: "官网", n: 300 },
    { s: "小程序", n: 500 },
    { s: "应用商店", n: 200 },
  ];

  it("每块一段，中间是总计；播报数值和占比", async () => {
    zh(<DonutChart heading="订单来源" data={sources} label="s" value="n" />);
    const figure = screen.getByRole("figure", { name: "订单来源" });
    expect(figure.querySelectorAll(".ui-chart__slice")).toHaveLength(3);
    expect(figure.querySelector(".ui-chart__total")?.textContent).toBe("1,000");
    const plot = screen.getByRole("application");
    expect(plot.getAttribute("aria-label")).toBe("订单来源，环形图，3 块，总计 1,000，用左右方向键逐块查看");
    act(() => plot.focus());
    fireEvent.keyDown(plot, { key: "ArrowRight" });
    fireEvent.keyDown(plot, { key: "ArrowRight" });
    await waitFor(() => expect(lastAnnouncement()).toBe("小程序：500，占 50%"));
  });

  it("隐藏一块后占比按剩下的重新算", async () => {
    zh(<DonutChart heading="订单来源" data={sources} label="s" value="n" defaultHiddenSeries={["小程序"]} />);
    const plot = screen.getByRole("application");
    act(() => plot.focus());
    fireEvent.keyDown(plot, { key: "ArrowRight" });
    await waitFor(() => expect(lastAnnouncement()).toBe("官网：300，占 60%"));
  });

  it("超过 4 块：最大的 3 块保留，其余合并成灰色的“其他”", () => {
    const data = ["a", "b", "c", "d", "e"].map((s, i) => ({ s, n: [5, 50, 40, 1, 30][i]! }));
    zh(<DonutChart heading="构成" data={data} label="s" value="n" />);
    const legend = screen.getByRole("toolbar", { name: /图例/ });
    expect(within(legend).getAllByRole("button").map((b) => b.textContent)).toEqual(["b", "c", "e", "其他"]);
    fireEvent.click(screen.getByRole("radio", { name: "表格" }));
    const rows = within(screen.getByRole("grid")).getAllByRole("row");
    // 其他 = 5 + 1，占 6 / 126
    expect(rows.at(-1)!.textContent).toBe("其他64.8%");
  });

  it("全是 0：显示空状态", () => {
    zh(<DonutChart heading="构成" data={[{ s: "a", n: 0 }]} label="s" value="n" />);
    expect(screen.getByText("暂无数据")).toBeTruthy();
  });
});

describe("ScatterChart", () => {
  const points = [
    { path: "/b", ms: 300, err: 0.02, svc: "订单" },
    { path: "/a", ms: 100, err: 0.01, svc: "网关" },
    { path: "/c", ms: 200, err: null, svc: "网关" },
    { path: "/d", ms: 250, err: 0.04, svc: "订单" },
  ];
  const chart = (extra = {}) => (
    <ScatterChart heading="响应和错误" data={points} x="ms" y="err" xLabel="响应时间" yLabel="错误率" group="svc" pointLabel={(d) => d.path} valueFormat={{ style: "percent" }} {...extra} />
  );

  it("每组一种颜色，缺失值的点不画；有分组时显示图例", () => {
    zh(chart());
    const figure = screen.getByRole("figure", { name: "响应和错误" });
    const groups = lines(figure);
    expect(groups.map((g) => (g as HTMLElement).style.color)).toEqual(["var(--series-1)", "var(--series-2)"]);
    expect(figure.querySelectorAll(".ui-chart__point")).toHaveLength(3);
    expect(screen.getByRole("toolbar", { name: /图例/ })).toBeTruthy();
  });

  it("键盘：左右键按横轴从小到大浏览，读出名称、分组和两个数值", async () => {
    zh(chart());
    const plot = screen.getByRole("application");
    expect(plot.getAttribute("aria-label")).toBe("响应和错误，散点图，2 组，3 个点，用左右方向键按横轴从小到大逐个查看");
    act(() => plot.focus());
    fireEvent.keyDown(plot, { key: "ArrowRight" });
    await waitFor(() => expect(lastAnnouncement()).toBe("/a，网关，响应时间：100，错误率：1%"));
    fireEvent.keyDown(plot, { key: "ArrowRight" });
    await waitFor(() => expect(lastAnnouncement()).toBe("/d，订单，响应时间：250，错误率：4%"));
  });

  it("隐藏一组后只浏览剩下的点；表格列出名称、两个数值和分组", async () => {
    zh(chart({ defaultHiddenSeries: ["网关"] }));
    const plot = screen.getByRole("application");
    act(() => plot.focus());
    fireEvent.keyDown(plot, { key: "ArrowRight" });
    await waitFor(() => expect(lastAnnouncement()).toBe("/d，订单，响应时间：250，错误率：4%"));
    fireEvent.click(screen.getByRole("radio", { name: "表格" }));
    const table = screen.getByRole("grid");
    expect(within(table).getAllByRole("columnheader").map((c) => c.textContent)).toEqual(["名称", "响应时间", "错误率", "分组"]);
    expect(within(table).getAllByRole("rowheader").map((c) => c.textContent)).toEqual(["/b", "/d"]);
  });
});

describe("服务端出图", () => {
  const rows = [
    { c: "官网", n: 12 },
    { c: "小程序", n: 30 },
  ];
  it("未传入 initialWidth 时服务端仅占高度，不输出 SVG", () => {
    const html = renderToString(<I18nProvider locale="zh-CN"><BarChart heading="订单" data={rows} x="c" series={[{ key: "n", label: "订单" }]} /></I18nProvider>);
    expect(html).not.toContain("<svg");
  });

  it("传入 initialWidth 时服务端按指定宽度输出 SVG，四种图表均适用", () => {
    const charts = [
      <BarChart key="b" heading="订单" data={rows} x="c" series={[{ key: "n", label: "订单" }]} initialWidth={480} />,
      <LineChart key="l" heading="订单" data={rows} x="c" series={[{ key: "n", label: "订单" }]} initialWidth={480} />,
      <DonutChart key="d" heading="订单" data={rows} label="c" value="n" initialWidth={480} />,
      <ScatterChart key="s" heading="订单" data={rows} x="n" y="n" xLabel="a" yLabel="b" initialWidth={480} />,
    ];
    for (const chart of charts) {
      const html = renderToString(<I18nProvider locale="zh-CN">{chart}</I18nProvider>);
      expect(html).toMatch(/<svg[^>]*width="480"/);
    }
  });
});

describe("useTween", () => {
  function Probe({ values, sig, out }: { values: number[]; sig: string; out: number[][] }) {
    const shown = useTween(values, sig);
    out.push([...shown]);
    return null;
  }

  it("第一次直接是新值；结构不变时先停在旧值、再过渡到新值；结构变了直接换", async () => {
    const out: number[][] = [];
    const { rerender } = render(<Probe values={[0, 10]} sig="a" out={out} />);
    expect(out.at(-1)).toEqual([0, 10]);
    out.length = 0;
    rerender(<Probe values={[100, 10]} sig="a" out={out} />);
    // 这一次渲染画出来的还是旧值（不闪一帧新值）
    expect(out[0]).toEqual([0, 10]);
    await waitFor(() => expect(out.at(-1)).toEqual([100, 10]), { timeout: 3000 });
    // 中间经过了过渡的值
    expect(out.some((v) => v[0]! > 0 && v[0]! < 100)).toBe(true);
    rerender(<Probe values={[1, 2, 3]} sig="b" out={out} />);
    expect(out.at(-1)).toEqual([1, 2, 3]);
  });

  it("缺失值（NaN）不过渡", async () => {
    const out: number[][] = [];
    const { rerender } = render(<Probe values={[NaN, 5]} sig="a" out={out} />);
    rerender(<Probe values={[7, 9]} sig="a" out={out} />);
    await waitFor(() => expect(out.at(-1)).toEqual([7, 9]), { timeout: 3000 });
    expect(out.filter((v) => Number.isFinite(v[0]!)).every((v) => v[0] === 7)).toBe(true);
  });
});

describe("LineChart 缩放", () => {
  const rows = Array.from({ length: 20 }, (_, i) => ({ n: i, v: i * 10 }));
  const chart = (extra = {}) => <LineChart heading="趋势" data={rows} x="n" series={[{ key: "v", label: "值" }]} allowsZoom {...extra} />;

  it("键盘：+ 以当前点为中心放大，键盘只在看得到的点之间浏览；- 缩小；0 恢复，都有播报", async () => {
    const onZoomChange = vi.fn();
    zh(chart({ onZoomChange }));
    const plot = screen.getByRole("application");
    expect(plot.getAttribute("aria-label")).toContain("加号、减号缩放");
    act(() => plot.focus());
    fireEvent.keyDown(plot, { key: "End" });
    fireEvent.keyDown(plot, { key: "+" });
    // 以最后一个点为中心放大一倍，超出数据的部分推回来：停在末端
    expect(onZoomChange).toHaveBeenLastCalledWith([9.5, 19]);
    expect(lastAnnouncement()).toBe("已放大到 9.5 至 19");
    // 放大后标题栏有"重置缩放"
    expect(screen.getByRole("button", { name: "重置缩放" })).toBeTruthy();
    fireEvent.keyDown(plot, { key: "Home" });
    await waitFor(() => expect(lastAnnouncement()).toBe("10，值：100"));
    fireEvent.keyDown(plot, { key: "-" });
    expect(onZoomChange).toHaveBeenLastCalledWith(null);
    fireEvent.keyDown(plot, { key: "+" });
    fireEvent.keyDown(plot, { key: "0" });
    expect(onZoomChange).toHaveBeenLastCalledWith(null);
    expect(lastAnnouncement()).toBe("已恢复全部范围");
    expect(screen.queryByRole("button", { name: "重置缩放" })).toBeNull();
  });

  it("Shift + 方向键平移，到头就停；点重置缩放恢复全部", () => {
    const onZoomChange = vi.fn();
    zh(chart({ defaultZoom: [0, 8], onZoomChange }));
    const plot = screen.getByRole("application");
    act(() => plot.focus());
    fireEvent.keyDown(plot, { key: "ArrowLeft", shiftKey: true });
    expect(onZoomChange).toHaveBeenLastCalledWith([0, 8]);
    fireEvent.keyDown(plot, { key: "ArrowRight", shiftKey: true });
    expect(onZoomChange).toHaveBeenLastCalledWith([2, 10]);
    fireEvent.click(screen.getByRole("button", { name: "重置缩放" }));
    expect(onZoomChange).toHaveBeenLastCalledWith(null);
  });

  it("类别横轴不能缩放", () => {
    zh(<LineChart heading="类别" data={[{ c: "a", v: 1 }, { c: "b", v: 2 }, { c: "c", v: 3 }]} x="c" series={[{ key: "v", label: "值" }]} allowsZoom />);
    expect(screen.getByRole("application").getAttribute("aria-label")).not.toContain("缩放");
  });
});
