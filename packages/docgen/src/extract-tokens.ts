import { readFileSync } from "node:fs";
import { converter, parse, wcagContrast, type Rgb } from "culori";
import postcss, { type Declaration, type Rule } from "postcss";
import type { ContrastDoc, TokenGroup, TokensDoc } from "./types.ts";

const toRgb = converter("rgb");

/** 要计算对比度的组合。新增语义色时在这里补一行。 */
const PAIRS: Omit<ContrastDoc, "light" | "dark">[] = [
  { fg: "--text", bg: "--background", label: "正文 · 页面底", kind: "text" },
  { fg: "--text-secondary", bg: "--background", label: "次要文字 · 页面底", kind: "text" },
  { fg: "--text-secondary", bg: "--surface", label: "次要文字 · 卡片底", kind: "text" },
  { fg: "--text-secondary", bg: "--surface-muted", label: "次要文字 · 悬停底（Tabs pill、列表项悬停）", kind: "text" },
  { fg: "--text", bg: "--surface-inset", label: "正文 · 槽底（托盘壳、底栏）", kind: "text" },
  { fg: "--text-secondary", bg: "--surface-inset", label: "次要文字 · 槽底（托盘标题带、底栏说明）", kind: "text" },
  { fg: "--text-secondary", bg: "--danger-bg", label: "次要文字 · 状态浅底（最浅的 danger）", kind: "text" },
  { fg: "--text-muted", bg: "--surface", label: "禁用文字 · 卡片底（WCAG 对禁用态豁免）", kind: "exempt" },
  { fg: "--ink-fg", bg: "--ink", label: "主按钮文字", kind: "text" },
  { fg: "--text", bg: "--surface-muted", label: "分页当前页文字 · 浅灰底", kind: "text" },
  { fg: "--surface", bg: "--surface-muted", label: "分段控件选中块 · 底槽（不靠块的对比：还有阴影、文字从次要色变正文色；高对比度模式下有边框）", kind: "exempt" },
  { fg: "--surface-muted", bg: "--background", label: "分页当前页底 · 页面底（不靠块的对比：还有加粗、正文色、aria-current；高对比度模式下有边框）", kind: "exempt" },
  { fg: "--accent", bg: "--background", label: "accent 图形 · 页面底", kind: "graphic" },
  { fg: "--border-control", bg: "--surface", label: "控件边框 · 卡片底", kind: "graphic" },
  { fg: "--border-control", bg: "--background", label: "控件边框 · 页面底", kind: "graphic" },
  { fg: "--border-control", bg: "--surface-sunken", label: "输入框边框 · 侧边栏底", kind: "graphic" },
  { fg: "--border-control-hover", bg: "--surface", label: "控件边框悬停 · 卡片底", kind: "graphic" },
  { fg: "--ink", bg: "--surface", label: "控件开启态 · 卡片底", kind: "graphic" },
  { fg: "--accent-solid", bg: "--surface", label: "控件开启态（accent）· 卡片底", kind: "graphic" },
  { fg: "--accent-fg", bg: "--accent-solid", label: "accent 实心块上的文字（分段控件选中项等）", kind: "text" },
  { fg: "--control-off", bg: "--control-track", label: "开关关闭态圆点 · 轨道", kind: "graphic" },
  { fg: "--accent-strong", bg: "--accent-subtle", label: "accent 文字 · 浅底", kind: "text" },
  { fg: "--accent-strong", bg: "--background", label: "链接文字 · 页面底", kind: "text" },
  { fg: "--accent-strong", bg: "--surface", label: "链接文字 · 卡片底", kind: "text" },
  { fg: "--info-fg", bg: "--info-bg", label: "info 文字 · 浅底", kind: "text" },
  { fg: "--success-fg", bg: "--success-bg", label: "success 文字 · 浅底", kind: "text" },
  { fg: "--warning-fg", bg: "--warning-bg", label: "warning 文字 · 浅底", kind: "text" },
  { fg: "--danger-fg", bg: "--danger-bg", label: "danger 文字 · 浅底", kind: "text" },
  // 徽章放在选中 / 悬停的行（表格、列表）里：半透明的浅底叠在灰底上，文字对比度会下降
  ...(["info", "success", "warning", "danger"] as const).map((tone) => ({
    fg: `--${tone}-fg`,
    bg: `--${tone}-bg`,
    over: "--surface-muted",
    label: `${tone} 文字 · 浅底 · 在选中的行里`,
    kind: "text" as const,
  })),
  // 图表分类配色：标记（柱、线、点）对卡片底和页面底都要 3:1
  ...[1, 2, 3, 4].flatMap((n) => [
    { fg: `--series-${n}`, bg: "--surface", label: `图表第 ${n} 组 · 卡片底`, kind: "graphic" as const },
    { fg: `--series-${n}`, bg: "--background", label: `图表第 ${n} 组 · 页面底`, kind: "graphic" as const },
  ]),
];

type Scope = Map<string, string>;

function declsOf(rule: Rule) {
  const out: { decl: Declaration; comment?: string }[] = [];
  rule.each((node) => {
    if (node.type === "decl" && node.prop.startsWith("--")) out.push({ decl: node });
    // 同一行的行尾注释属于前一个声明
    if (node.type === "comment" && out.length) {
      const prev = out.at(-1);
      if (prev && prev.decl.source?.end?.line === node.source?.start?.line) prev.comment = node.text;
    }
  });
  return out;
}

/** 把 var() 链、color-mix(in srgb, X p%, transparent) 解析成最终颜色，透明色合成到 backdrop 上 */
function resolveColor(name: string, scope: Scope, backdrop?: Rgb, depth = 0): Rgb | undefined {
  const raw = scope.get(name)?.trim();
  if (!raw || depth > 10) return undefined;
  const ref = /^var\((--[\w-]+)\)$/.exec(raw);
  if (ref?.[1]) return resolveColor(ref[1], scope, backdrop, depth + 1);
  const mix = /^color-mix\(in srgb,\s*var\((--[\w-]+)\)\s+([\d.]+)%,\s*transparent\)$/.exec(raw);
  if (mix?.[1] && mix[2]) {
    const base = resolveColor(mix[1], scope, backdrop, depth + 1);
    if (!base) return undefined;
    const alpha = Number(mix[2]) / 100;
    const under = backdrop ?? { mode: "rgb", r: 1, g: 1, b: 1 };
    return { mode: "rgb", r: base.r * alpha + under.r * (1 - alpha), g: base.g * alpha + under.g * (1 - alpha), b: base.b * alpha + under.b * (1 - alpha) };
  }
  if (!/^(#|(rgb|hsl|hwb|lab|lch|oklab|oklch)a?\()/.test(raw)) return undefined;
  try {
    const color = parse(raw);
    if (!color) return undefined;
    const rgb = toRgb(color);
    // 半透明的颜色（例如 --surface-inset 的 oklch(0% 0 0 / 0.04)）叠到底色上再算
    const alpha = color.alpha ?? 1;
    if (alpha >= 1 || !rgb) return rgb;
    const under = backdrop ?? { mode: "rgb", r: 1, g: 1, b: 1 };
    return { mode: "rgb", r: rgb.r * alpha + under.r * (1 - alpha), g: rgb.g * alpha + under.g * (1 - alpha), b: rgb.b * alpha + under.b * (1 - alpha) };
  } catch {
    return undefined;
  }
}

function hex(c: Rgb | undefined) {
  if (!c) return undefined;
  const h = (v: number) => Math.round(Math.min(1, Math.max(0, v)) * 255).toString(16).padStart(2, "0");
  return `#${h(c.r)}${h(c.g)}${h(c.b)}`;
}

export function extractTokens(tokensFile: string): TokensDoc {
  const root = postcss.parse(readFileSync(tokensFile, "utf8"));
  let lightRule: Rule | undefined;
  let darkRule: Rule | undefined;
  root.walkRules((rule) => {
    if (rule.selector === ":root" && !lightRule) lightRule = rule;
    if (rule.selector === ':root[data-theme="dark"]') darkRule = rule;
  });
  if (!lightRule) throw new Error(`${tokensFile} 里找不到 :root`);

  const light: Scope = new Map(declsOf(lightRule).map(({ decl }) => [decl.prop, decl.value]));
  const dark: Scope = new Map([...light, ...(darkRule ? declsOf(darkRule).map(({ decl }) => [decl.prop, decl.value] as const) : [])]);
  const darkOnly = new Set(darkRule ? declsOf(darkRule).map(({ decl }) => decl.prop) : []);

  // 按 /* ---------- 标题 ---------- */ 分组
  const groups: TokenGroup[] = [];
  lightRule.each((node) => {
    if (node.type === "comment") {
      const title = /^-+\s*(.+?)\s*-+$/.exec(node.text.trim())?.[1];
      if (title) groups.push({ title, tokens: [] });
      return;
    }
    if (node.type !== "decl" || !node.prop.startsWith("--")) return;
    if (!groups.length) groups.push({ title: "其他", tokens: [] });
    const comment = declsOf(lightRule!).find((d) => d.decl === node)?.comment;
    const resolvedLight = hex(resolveColor(node.prop, light));
    const resolvedDark = darkOnly.has(node.prop) ? hex(resolveColor(node.prop, dark, resolveColor("--background", dark))) : undefined;
    groups.at(-1)!.tokens.push({
      name: node.prop,
      light: node.value,
      dark: darkOnly.has(node.prop) ? dark.get(node.prop) : undefined,
      comment,
      resolvedLight,
      resolvedDark,
    });
  });

  const contrast: ContrastDoc[] = PAIRS.map((pair) => {
    const ratio = (scope: Scope, page: string) => {
      const backdrop = resolveColor(page, scope);
      const bg = resolveColor(pair.bg, scope, backdrop);
      const fg = resolveColor(pair.fg, scope, bg);
      return bg && fg ? Math.round(wcagContrast(fg, bg) * 100) / 100 : 0;
    };
    // 浅底默认叠在卡片底上（亮色白色，暗色 neutral-900）；写了 over 的叠在 over 上
    const over = pair.over ?? "--surface";
    return { ...pair, light: ratio(light, over), dark: ratio(dark, over) };
  });

  return { groups, contrast };
}

/**
 * 暗色和减弱动效各写了两份：一份给手动切换（data 属性），一份跟随系统（媒体查询）。
 * 两份必须一字不差，否则手动切换和跟随系统的效果会不一样。返回发现的问题。
 */
const MIRRORS = [
  { manual: ':root[data-theme="dark"]', system: ':root:not([data-theme="light"])', name: "暗色" },
  { manual: ':root[data-motion="reduced"]', system: ':root:not([data-motion="standard"])', name: "减弱动效" },
];

export function checkTokenMirrors(tokensFile: string): string[] {
  const root = postcss.parse(readFileSync(tokensFile, "utf8"));
  const rules = new Map<string, Rule[]>();
  root.walkRules((rule) => {
    rules.set(rule.selector, [...(rules.get(rule.selector) ?? []), rule]);
  });
  const problems: string[] = [];
  for (const { manual, system, name } of MIRRORS) {
    const decls = (selector: string) => {
      const found = rules.get(selector);
      if (found?.length !== 1) {
        problems.push(`${name}：${selector} 应该正好出现 1 次，实际 ${found?.length ?? 0} 次。`);
        return undefined;
      }
      const list = declsOf(found[0]!).map(({ decl }) => [decl.prop, decl.value] as const);
      const seen = new Set<string>();
      for (const [prop] of list) {
        if (seen.has(prop)) problems.push(`${name}：${selector} 里 ${prop} 写了不止一次。`);
        seen.add(prop);
      }
      return new Map(list);
    };
    const a = decls(manual);
    const b = decls(system);
    if (!a || !b) continue;
    for (const prop of new Set([...a.keys(), ...b.keys()])) {
      if (a.get(prop) !== b.get(prop)) {
        problems.push(`${name}：${prop} 在 ${manual} 里是 ${a.get(prop) ?? "（没有）"}，在 ${system} 里是 ${b.get(prop) ?? "（没有）"}。两份要一致。`);
      }
    }
  }
  return problems;
}
