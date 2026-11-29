/*
 * lib/lunar：农历日期的写法（初一、廿三、冬月、腊月）、节气（对照 2025、2026 年的公布日期）。
 */
import { describe, expect, it } from "vitest";
import { lunarDate, lunarDayName, solarTerm } from "../src/lib/lunar";

describe("农历", () => {
  it("几号的写法", () => {
    expect([1, 7, 10, 11, 20, 21, 29, 30].map(lunarDayName)).toEqual(["初一", "初七", "初十", "十一", "二十", "廿一", "廿九", "三十"]);
  });

  it("公历转农历", () => {
    expect(lunarDate(2026, 2, 17)).toEqual({ month: "正月", day: 1, dayName: "初一" });
    expect(lunarDate(2026, 11, 9)).toMatchObject({ month: "十月", dayName: "初一" });
    expect(lunarDate(2026, 12, 31).month).toBe("冬月");
    expect(lunarDate(2027, 1, 20).month).toBe("腊月");
  });
});

describe("节气", () => {
  it("对得上公布的日期", () => {
    const cases: [number, number, number, string][] = [
      [2026, 11, 7, "立冬"],
      [2026, 12, 22, "冬至"],
      [2026, 2, 4, "立春"],
      [2026, 3, 20, "春分"],
      [2026, 4, 5, "清明"],
      [2026, 6, 21, "夏至"],
      [2026, 8, 7, "立秋"],
      [2026, 9, 23, "秋分"],
      [2025, 1, 5, "小寒"],
      [2025, 12, 7, "大雪"],
    ];
    for (const [y, m, d, name] of cases) expect([y, m, d, solarTerm(y, m, d)]).toEqual([y, m, d, name]);
  });

  it("一年正好 24 个，前后一天不重复", () => {
    let count = 0;
    for (let ms = Date.UTC(2026, 0, 1); ms < Date.UTC(2027, 0, 1); ms += 86_400_000) {
      const d = new Date(ms);
      if (solarTerm(d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate())) count++;
    }
    expect(count).toBe(24);
    expect(solarTerm(2026, 11, 6)).toBeUndefined();
    expect(solarTerm(2026, 11, 8)).toBeUndefined();
  });
});
