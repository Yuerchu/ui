/**
 * 农历和节气的名字。农历是中国的历法，写法本身就是中文（"初七""冬月""立冬"），不随界面语言变，所以不是 defineStrings 的中英两份。
 */

/** 几号的十位：初、十、廿、三（十） */
export const DAY_TENS = ["初", "十", "廿", "三"];
/** 几号的个位 */
export const DAY_ONES = ["十", "一", "二", "三", "四", "五", "六", "七", "八", "九"];
/** 整十的几号 */
export const DAY_ROUND: Record<number, string> = { 10: "初十", 20: "二十", 30: "三十" };
/** 十一月、十二月的习惯叫法 */
export const MONTH_ALIASES: [string, string][] = [
  ["十一月", "冬月"],
  ["十二月", "腊月"],
];
/** 节气，从春分（黄经 0°）开始，每 15° 一个 */
export const SOLAR_TERMS = ["春分", "清明", "谷雨", "立夏", "小满", "芒种", "夏至", "小暑", "大暑", "立秋", "处暑", "白露", "秋分", "寒露", "霜降", "立冬", "小雪", "大雪", "冬至", "小寒", "大寒", "立春", "雨水", "惊蛰"];
/** Intl 的 chinese 历法要用中文才写成"正月""闰六月" */
export const LUNAR_LOCALE = "zh-CN-u-ca-chinese";
