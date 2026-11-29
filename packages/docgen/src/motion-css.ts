/*
 * 从 packages/ui/src/lib/motion-tokens.ts 生成 tokens.css 里的动效 token。
 *
 * tokens.css 里有三段由这里生成，用一对注释圈起来：
 *   /* @generated motion *\/ … /* @end motion *\/                  :root 里的"动效"一段
 *   /* @generated motion-reduced *\/ … /* @end motion-reduced *\/  两份减弱动效覆盖（手动切换、跟随系统）
 * 每行行尾的注释取自 motion-tokens.ts 里对应字段的 TSDoc，文档站的 token 页显示的就是它。
 */
import { readFileSync } from "node:fs";
import path from "node:path";
import { spring as springEasing } from "motion";
import * as tokens from "../../ui/src/lib/motion-tokens.ts";

const sourceFile = path.resolve(import.meta.dirname, "../../ui/src/lib/motion-tokens.ts");

/**
 * 读 motion-tokens.ts 里字段前的单行 TSDoc，去掉"CSS 里是 --x。"这类说明。
 * 传 object 时只读那个对象里的字段（duration 和 ease 都有 standard），不传时读顶层常量。
 */
function readNotes(object?: string): Map<string, string> {
  let source = readFileSync(sourceFile, "utf8");
  if (object) {
    const start = source.indexOf(`export const ${object} = {`);
    source = start < 0 ? "" : source.slice(start, source.indexOf("\n}", start));
  }
  const re = object ? /\/\*\*\s*(.+?)\s*\*\/\s*\n\s*(\w+):/g : /\/\*\*\s*(.+?)\s*\*\/\s*\nexport const (\w+)\s*=/g;
  const notes = new Map<string, string>();
  for (const m of source.matchAll(re)) {
    const text = m[1]!.replace(/\s*CSS 里是 [^。]+。/, "").replace(/，px。?$/, "").replace(/。$/, "").trim();
    if (text) notes.set(m[2]!, text);
  }
  return notes;
}

const ms = (v: number) => `${v}ms`;
const px = (v: number) => `${v}px`;
const bezier = (p: readonly number[]) => `cubic-bezier(${p.join(", ")})`;

/** Motion 的弹簧采样成 CSS：总时长（含回弹余震）和 linear() 曲线 */
function springCss() {
  const css = String(springEasing(tokens.spring.visualDuration, tokens.spring.bounce));
  const match = /^(\d+)ms (linear\(.+\))$/.exec(css);
  if (!match) throw new Error(`Motion 的 spring() 输出格式变了：${css.slice(0, 60)}…`);
  return { duration: `${match[1]}ms`, easing: match[2]! };
}

type Line = [name: string, value: string, note?: string];

function render(lines: Line[], indent: string, eol: string) {
  return lines.map(([name, value, note]) => `${indent}${name}: ${value};${note ? ` /* ${note} */` : ""}`).join(eol);
}

export function motionLines(): { motion: Line[]; reduced: Line[] } {
  const notes = readNotes();
  const durNotes = readNotes("duration");
  const easeNotes = readNotes("ease");
  const s = springCss();
  const springNote = `弹簧（visualDuration ${tokens.spring.visualDuration}s，bounce ${tokens.spring.bounce}）`;
  const motion: Line[] = [
    ...Object.entries(tokens.duration).map(([k, v]): Line => [`--dur-${k}`, ms(v), durNotes.get(k)]),
    ["--dur-spring", s.duration, `${springNote}的总时长，配合 --ease-spring`],
    ...Object.entries(tokens.ease).map(([k, v]): Line => [`--ease-${k}`, bezier(v), easeNotes.get(k)]),
    ["--ease-linear", "linear", "只用于循环动画"],
    ["--ease-spring", s.easing, `${springNote}的采样`],
    ["--press-scale", String(tokens.pressScale), notes.get("pressScale")],
    ["--enter-distance", px(tokens.enterDistance), notes.get("enterDistance")],
    ["--enter-scale", String(tokens.enterScale), notes.get("enterScale")],
    ["--swap-blur", px(tokens.swapBlur), notes.get("swapBlur")],
    ["--swap-distance", px(tokens.swapDistance), notes.get("swapDistance")],
    ["--swap-scale", String(tokens.swapScale), notes.get("swapScale")],
  ];
  const r = tokens.reduced;
  const reduced: Line[] = [
    ["--press-scale", String(r.pressScale)],
    ...Object.entries(r.duration).map(([k, v]): Line => [`--dur-${k}`, ms(v)]),
    ["--dur-spring", "0ms"],
    ["--enter-distance", px(r.enterDistance)],
    ["--enter-scale", String(r.enterScale)],
    ["--swap-blur", px(r.swapBlur)],
    ["--swap-distance", px(r.swapDistance)],
    ["--swap-scale", String(r.swapScale)],
  ];
  return { motion, reduced };
}

/**
 * 返回替换好生成段的 tokens.css 内容，以及发现的问题（标记缺失、数量不对）。
 * 只替换标记之间的内容，标记本身和缩进保留。
 */
export function renderMotionCss(css: string): { css: string; problems: string[] } {
  const problems: string[] = [];
  const { motion, reduced } = motionLines();
  const expected = { motion: 1, "motion-reduced": 2 } as const;
  // Windows 上检出的文件可能是 CRLF：按文件原来的换行符生成，否则 --check 会一直报不一致
  const eol = css.includes("\r\n") ? "\r\n" : "\n";
  let out = css;
  for (const [name, lines] of [
    ["motion", motion],
    ["motion-reduced", reduced],
  ] as const) {
    const re = new RegExp(String.raw`([ \t]*)/\* @generated ${name} \*/\r?\n[\s\S]*?/\* @end ${name} \*/`, "g");
    let count = 0;
    out = out.replace(re, (_all, indent: string) => {
      count++;
      return `${indent}/* @generated ${name} */${eol}${render(lines, indent, eol)}${eol}${indent}/* @end ${name} */`;
    });
    if (count !== expected[name]) {
      problems.push(`tokens.css 里 "/* @generated ${name} */ … /* @end ${name} */" 应该有 ${expected[name]} 段，实际 ${count} 段。`);
    }
  }
  return { css: out, problems };
}
