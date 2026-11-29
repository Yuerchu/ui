/**
 * 农历和节气（北京时间）。农历日期用浏览器的 Intl chinese 历法，节气按太阳视黄经算（简化的 Meeus 算法，误差一刻钟左右，
 * 只有交节时刻离午夜非常近时才可能差一天）。都不打包数据。法定节假日和调休每年由国务院公布，不在这里，由使用方提供。
 */

import { DAY_ONES, DAY_ROUND, DAY_TENS, LUNAR_LOCALE, MONTH_ALIASES, SOLAR_TERMS } from "./lunar.strings";

/** 1 → "初一"，10 → "初十"，20 → "二十"，21 → "廿一"，30 → "三十" */
export function lunarDayName(day: number): string {
  return DAY_ROUND[day] ?? `${DAY_TENS[Math.floor(day / 10)]}${DAY_ONES[day % 10]}`;
}

export interface LunarDate {
  /** 月份的写法："正月""十月""冬月""腊月""闰六月"。 */
  month: string;
  /** 几号（1–30）。 */
  day: number;
  /** "初七""廿三"。 */
  dayName: string;
}

let lunarFormat: Intl.DateTimeFormat | undefined;

/** 公历日期（年、月、日）对应的农历。按北京时间的那一天算 */
export function lunarDate(year: number, month: number, day: number): LunarDate {
  lunarFormat ??= new Intl.DateTimeFormat(LUNAR_LOCALE, { month: "long", day: "numeric", timeZone: "Asia/Shanghai" });
  // 北京时间中午：不会因为时区落到前后一天
  const parts = lunarFormat.formatToParts(new Date(Date.UTC(year, month - 1, day, 4)));
  const raw = parts.find((p) => p.type === "month")?.value ?? "";
  const n = Number(parts.find((p) => p.type === "day")?.value ?? 0);
  // 十一月、十二月习惯叫冬月、腊月（闰月也一样）
  const alias = MONTH_ALIASES.find(([from]) => raw.endsWith(from));
  const name = alias ? raw.slice(0, raw.length - alias[0].length) + alias[1] : raw;
  return { month: name, day: n, dayName: lunarDayName(n) };
}

const rad = Math.PI / 180;

/** 某个时刻（UTC 毫秒）太阳的视黄经，0–360 度 */
function sunLongitude(ms: number) {
  const t = (ms / 86_400_000 + 2440587.5 - 2451545) / 36525;
  const l0 = 280.46646 + 36000.76983 * t + 0.0003032 * t * t;
  const m = (357.52911 + 35999.05029 * t - 0.0001537 * t * t) * rad;
  const c = (1.914602 - 0.004817 * t - 0.000014 * t * t) * Math.sin(m) + (0.019993 - 0.000101 * t) * Math.sin(2 * m) + 0.000289 * Math.sin(3 * m);
  const omega = (125.04 - 1934.136 * t) * rad;
  const apparent = l0 + c - 0.00569 - 0.00478 * Math.sin(omega);
  return ((apparent % 360) + 360) % 360;
}

/** 这一天（北京时间）交节的话返回节气名，例如 2026-11-07 → "立冬" */
export function solarTerm(year: number, month: number, day: number): string | undefined {
  // 北京时间 00:00 和 24:00
  const start = Date.UTC(year, month - 1, day) - 8 * 3_600_000;
  const a = sunLongitude(start);
  const b = sunLongitude(start + 86_400_000);
  const end = b < a ? b + 360 : b;
  const k = Math.ceil(a / 15);
  return k * 15 <= end ? SOLAR_TERMS[k % 24] : undefined;
}
