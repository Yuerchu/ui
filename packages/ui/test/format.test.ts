/*
 * lib/format：时长和 token 数的边界（进位时不出现"60 秒""1000K"）。
 */
import { describe, expect, it } from "vitest";
import { formatBytes, formatDuration, formatFullTime, formatMilliseconds, formatMoney, formatPercent, formatRelativeTime, formatTokens, formatUnit, tokenParts } from "../src/lib/format";

describe("formatDuration", () => {
  it("各档", () => {
    expect([0, 0.32, 1.24, 8, 12, 60, 65, 120, 3600, 3900].map((s) => formatDuration(s))).toEqual([
      "0 秒",
      "320 毫秒",
      "1.2 秒",
      "8 秒",
      "12 秒",
      "1 分钟",
      "1 分 5 秒",
      "2 分钟",
      "1 小时",
      "1 小时 5 分",
    ]);
  });

  it("进位时不出现 60 秒 / 60 分 / 1000 毫秒 / 10.0 秒", () => {
    expect(formatDuration(119.6)).toBe("2 分钟");
    expect(formatDuration(59.6)).toBe("1 分钟");
    expect(formatDuration(0.9996)).toBe("1 秒");
    expect(formatDuration(9.96)).toBe("10 秒");
    expect(formatDuration(3599.6)).toBe("1 小时");
    expect(formatDuration(7170)).toBe("2 小时");
  });

  it("英文", () => {
    expect([0, 0.32, 1.24, 65, 120, 3900].map((s) => formatDuration(s, { locale: "en-US" }))).toEqual(["0 s", "320 ms", "1.2 s", "1 min 5 s", "2 min", "1 h 5 min"]);
  });

  it("毫秒版本", () => {
    expect([320, 1_240, 65_000, 119_600].map((ms) => formatMilliseconds(ms))).toEqual(["320 毫秒", "1.2 秒", "1 分 5 秒", "2 分钟"]);
  });
});

describe("formatTokens", () => {
  it("各档和进位", () => {
    expect([950, 999.6, 18_400, 99_960, 182_000, 999_600, 1_000_000, 1_250_000, 120_000_000].map((n) => formatTokens(n))).toEqual([
      "950",
      "1K",
      "18.4K",
      "100K",
      "182K",
      "1M",
      "1M",
      "1.3M",
      "120M",
    ]);
  });

  it("tokenParts 拆成数值和单位，拼起来就是 formatTokens", () => {
    expect([950, 18_400, 999_600, 1_250_000].map(tokenParts)).toEqual([
      { value: 950, unit: "" },
      { value: 18.4, unit: "K" },
      { value: 1, unit: "M" },
      { value: 1.3, unit: "M" },
    ]);
    for (const n of [0, 12, 999.4, 1234, 99_960, 182_000, 120_000_000]) {
      const { value, unit } = tokenParts(n);
      expect(`${value}${unit}`).toBe(formatTokens(n));
    }
  });
});

describe("formatBytes", () => {
  it("各档，进位时不出现 1024", () => {
    expect([0, 512, 1023, 1024, 1536, 12 * 1024, 1023.96 * 1024, 1.24 * 1024 ** 2, 340 * 1024 ** 2, 2 * 1024 ** 3].map((n) => formatBytes(n))).toEqual([
      "0 B",
      "512 B",
      "1023 B",
      "1 KB",
      "1.5 KB",
      "12 KB",
      "1 MB",
      "1.2 MB",
      "340 MB",
      "2 GB",
    ]);
  });
});

describe("formatRelativeTime", () => {
  const tz = "Asia/Shanghai";
  // 2026-11-07 15:00 北京时间
  const now = Date.UTC(2026, 10, 7, 7, 0);
  const min = 60_000;
  const f = (offsetMin: number, locale = "zh-CN") => formatRelativeTime(now + offsetMin * min, now, { locale, timeZone: tz });

  it("按档位：现在、分钟、小时、昨天加时刻、星期加时刻、日期、去年带年份", () => {
    expect(f(-0.5)).toBe("现在");
    expect(f(-3)).toBe("3分钟前");
    expect(f(-44)).toBe("44分钟前");
    expect(f(-5 * 60)).toBe("5小时前");
    expect(f(-20 * 60)).toBe("昨天 19:00");
    expect(f(-3 * 24 * 60)).toMatch(/^周[一二三四五六日] 15:00$/);
    expect(f(-40 * 24 * 60)).toBe("9月28日");
    expect(f(-400 * 24 * 60)).toBe("2025年10月3日");
  });

  it("将来的时间；跨午夜按日历日算（时区）", () => {
    expect(f(5)).toBe("5分钟后");
    expect(f(10 * 60)).toBe("明天 01:00");
    // 北京时间 00:30 和前一天 23:30 只差一小时，但已经是"昨天"
    const midnight = Date.UTC(2026, 10, 6, 16, 30);
    expect(formatRelativeTime(midnight - 60 * min, midnight, { timeZone: tz })).toBe("昨天 23:30");
  });

  it("英文", () => {
    expect(f(-3, "en-US")).toBe("3 minutes ago");
    expect(f(-20 * 60, "en-US")).toMatch(/^yesterday 07:00\s?PM$/);
  });

  it("完整时间带时区", () => {
    expect(formatFullTime(now, { timeZone: tz })).toContain("2026年11月7日");
    expect(formatFullTime(now, { timeZone: tz })).toContain("15:00:00");
  });
});

describe("数值跟着语言", () => {
  it("文件大小、token 数的小数点跟着语言", () => {
    expect(formatBytes(1.24 * 1024 ** 2, { locale: "de-DE" })).toBe("1,2 MB");
    expect(formatTokens(18_400, { locale: "de-DE" })).toBe("18,4K");
    expect(formatTokens(18_400)).toBe("18.4K");
  });

  it("百分比：取整后是 0 / 100 时写 <1% / >99%", () => {
    expect(formatPercent(0.184)).toBe("18%");
    expect(formatPercent(0.001)).toBe("<1%");
    expect(formatPercent(0)).toBe("0%");
    expect(formatPercent(0.999)).toBe(">99%");
    expect(formatPercent(1)).toBe("100%");
    expect(formatPercent(0.1845, { maximumFractionDigits: 1 })).toBe("18.5%");
    expect(formatPercent(0.184, { locale: "de-DE" })).toBe("18\u00a0%"); // 德语百分号前是不换行空格
  });

  it("金额：窄符号，中文界面美元也写 $；小数位按货币或指定", () => {
    expect(formatMoney(0.0123, "USD", { maximumFractionDigits: 4 })).toBe("$0.0123");
    expect(formatMoney(12.5, "USD")).toBe("$12.50");
    expect(formatMoney(1188, "CNY")).toBe("¥1,188.00");
    expect(formatMoney(12.5, "EUR", { locale: "de-DE" })).toBe("12,50\u00a0€");
    // 十进制字符串不经过浮点：超过 double 精度的位数原样保留
    expect(formatMoney("12345678901234567.89", "USD")).toBe("$12,345,678,901,234,567.89");
    expect(formatMoney("0.000000000000000003", "USD", { maximumFractionDigits: 18 })).toBe("$0.000000000000000003");
  });

  it("单位", () => {
    expect(formatUnit(60, "kilometer-per-hour")).toBe("60 km/h");
    expect(formatUnit(12.34, "kilometer", { locale: "en-US" })).toBe("12.3 km");
  });
});
