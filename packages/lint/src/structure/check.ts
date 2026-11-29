import { existsSync } from "node:fs";
import path from "node:path";
import { DESIGN, formatMessage, type RuleMeta } from "../meta.ts";

export interface Problem {
  file: string;
  message: string;
}

export const structFiles: RuleMeta = {
  id: "ui/struct-files",
  description: "每个组件目录必须有 .tsx、.css、.md、.examples.tsx 四个文件。",
  message: "组件目录缺少文件。每个组件需要：<名称>.tsx（组件）、<名称>.css（样式）、<名称>.md（使用说明）、<名称>.examples.tsx（示例，同时用于文档和测试）。",
  design: `${DESIGN} §12.2`,
  since: "0.1.0",
};

export const structMdSections: RuleMeta = {
  id: "ui/struct-md-sections",
  description: "组件 .md 必须包含规定的必填章节。",
  message: "组件说明缺少必填章节。必须包含 ## 何时使用 和 ## 无障碍；## 何时不用、## 键盘、## 动效只在有实际内容时再写，没有就省去，不要硬填“无”。",
  design: `${DESIGN} §10.1`,
  since: "0.1.0",
};

export const structMdNoInternalRef: RuleMeta = {
  id: "ui/struct-md-no-internal-ref",
  description: "面向使用者的 .md 不得写入内部参考库名和竞品调研备忘。",
  message: "组件说明里出现了内部参考库或调研备忘用语。面向使用者的文档只写组件自身的行为，竞品对照与取舍请记在 docs/design/ROADMAP.md 或 PR 描述里。",
  design: `${DESIGN} §10.2`,
  since: "0.1.0",
};

export const structMdCnQuotes: RuleMeta = {
  id: "ui/struct-md-cn-quotes",
  description: "组件 .md 中文正文不得使用英文直引号 \"。",
  message: "组件说明的正文里出现了英文直引号 \"。中文正文请统一使用全角弯引号“…”（嵌套用‘…’），代码片段或属性名请放进反引号内。",
  design: `${DESIGN} §10.3`,
  since: "0.1.0",
};

export const structMdNoEmptySection: RuleMeta = {
  id: "ui/struct-md-no-empty-section",
  description: "组件 .md 不得保留空章节或只写“无 / 没有自己的动效”的凑数小节。",
  message: "组件说明里有空章节或只写了“无 / 没有 / 同各自组件”等凑数内容。## 何时不用、## 键盘、## 动效等可选小节没有实质内容时请直接省去，不要硬填占位句。",
  design: `${DESIGN} §10.1`,
  since: "0.1.0",
};

export const REQUIRED_SECTIONS = ["何时使用", "无障碍"];

const INTERNAL_REF_RE = /只借决定|设计参考|(?:^|[\s-*])(?:不学|不做)[：:]/i;

const FILLER_CLAUSE_RE = new RegExp(
  "^(?:" +
    "(?:暂无|无|没有|不适用|略|不涉及)(?:特别|特殊)?(?:需要说明的)?(?:内容|事项|场景|说明|要求|限制|动效|动画|交互|键盘(?:操作|交互|行为)?|快捷键)?|" +
    "(?:(?:本|该)?组件)?(?:自身|本身)?(?:无|没有)(?:什么)?(?:自己的|额外的?|独立的?|特殊的?)?(?:动效|动画|交互|键盘操作|键盘交互|快捷键|键盘行为|特殊处理|补充说明|其他说明)|" +
    "(?:(?:动效|动画|交互|键盘(?:操作|交互|行为)?|按键)?(?:同各自组件|沿用各自组件|由各自组件处理|由子组件处理))|" +
    "(?:[^\\s]+(?:同各自组件|沿用各自组件|(?:由|交由)\\s*[\\w\\u4e00-\\u9fff、]+\\s*(?:各自)?处理))" +
  ")$",
);

/** 剥离围栏代码块（``` 与 ~~~），保留空行以便准确定位行号 */
function stripFences(markdown: string): string {
  const lines = markdown.split(/\r?\n/);
  let fenceChar: "`" | "~" | null = null;
  let fenceLen = 0;

  return lines
    .map((line) => {
      if (fenceChar) {
        const close = new RegExp(`^ {0,3}${fenceChar}{${fenceLen},}[ \\t]*$`);
        if (close.test(line)) {
          fenceChar = null;
          fenceLen = 0;
        }
        return "";
      }
      const open = /^ {0,3}(`{3,}|~{3,})(.*)$/.exec(line);
      if (open?.[1]) {
        const marker = open[1];
        const info = open[2] ?? "";
        if (marker[0] === "~" || !info.includes("`")) {
          fenceChar = marker[0] === "~" ? "~" : "`";
          fenceLen = marker.length;
          return "";
        }
      }
      return line;
    })
    .join("\n");
}

/** 剥离单行中的行内代码片段（支持单反引号与多反引号包裹，如 `` ` ``） */
function stripInlineCodeLine(line: string): string {
  let out = "";
  let i = 0;
  while (i < line.length) {
    if (line[i] === "\\") {
      out += line.slice(i, i + 2);
      i += 2;
      continue;
    }
    if (line[i] !== "`") {
      out += line[i] ?? "";
      i++;
      continue;
    }
    let len = 0;
    while (i + len < line.length && line[i + len] === "`") len++;
    let j = i + len;
    let closed = -1;
    while (j < line.length) {
      if (line[j] === "`") {
        let closeLen = 0;
        while (j + closeLen < line.length && line[j + closeLen] === "`") closeLen++;
        if (closeLen === len) {
          closed = j + closeLen;
          break;
        }
        j += closeLen;
      } else {
        j++;
      }
    }
    if (closed !== -1) {
      i = closed;
    } else {
      out += line.slice(i, i + len);
      i += len;
    }
  }
  return out;
}

/** 剥离围栏代码块和行内代码（保留换行以便准确定位行号） */
function stripCode(markdown: string): string {
  return stripFences(markdown).split("\n").map(stripInlineCodeLine).join("\n");
}

interface Section {
  heading: string;
  line: number;
  bodyLines: string[];
}

/** 提取围栏代码块之外的二级标题及其正文 */
function parseSections(markdown: string): Section[] {
  const lines = markdown.split(/\r?\n/);
  const sections: Section[] = [];
  let fenceChar: "`" | "~" | null = null;
  let fenceLen = 0;
  let current: Section | null = null;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i] ?? "";
    if (fenceChar) {
      if (new RegExp(`^ {0,3}${fenceChar}{${fenceLen},}[ \\t]*$`).test(line)) {
        fenceChar = null;
        fenceLen = 0;
      }
      if (current) current.bodyLines.push(line);
      continue;
    }
    const open = /^ {0,3}(`{3,}|~{3,})(.*)$/.exec(line);
    if (open?.[1]) {
      const marker = open[1];
      const info = open[2] ?? "";
      if (marker[0] === "~" || !info.includes("`")) {
        fenceChar = marker[0] === "~" ? "~" : "`";
        fenceLen = marker.length;
        if (current) current.bodyLines.push(line);
        continue;
      }
    }
    const headingMatch = /^##\s+(.+?)\s*$/.exec(line);
    if (headingMatch?.[1]) {
      if (current) sections.push(current);
      current = { heading: headingMatch[1], line: i + 1, bodyLines: [] };
      continue;
    }
    if (current) current.bodyLines.push(line);
  }
  if (current) sections.push(current);
  return sections;
}

/** 线性时间剥离 HTML 注释（可选保留换行以维持行号） */
function stripHtmlComments(text: string, preserveNewlines: boolean): string {
  let out = "";
  let i = 0;
  while (i < text.length) {
    const start = text.indexOf("<!--", i);
    if (start === -1) {
      out += text.slice(i);
      break;
    }
    const end = text.indexOf("-->", start + 4);
    if (end === -1) {
      out += text.slice(i);
      break;
    }
    out += text.slice(i, start);
    if (preserveNewlines) {
      let nl = text.indexOf("\n", start);
      while (nl !== -1 && nl < end + 3) {
        out += "\n";
        nl = text.indexOf("\n", nl + 1);
      }
    }
    i = end + 3;
  }
  return out;
}

function isHorizWs(ch: string): boolean {
  return ch === " " || ch === "\t";
}

function findClosingQuote(line: string, openQuote: number): number {
  let q = openQuote + 1;
  while (q < line.length) {
    const ch = line[q]!;
    if (ch === "\\" && q + 1 < line.length) {
      q += 2;
      continue;
    }
    if (ch === '"') return q;
    q++;
  }
  return -1;
}

/** 线性时间剥离单行内 Markdown 链接/图片及引用定义中的 title 引号 */
function stripMarkdownLinkTitlesLine(line: string): string {
  // 引用定义：^ {0,3}[id]: url "title" [ws]$
  let p = 0;
  while (p < 3 && p < line.length && line[p] === " ") p++;
  if (line[p] === "[") {
    const refClose = line.indexOf("]", p + 1);
    if (refClose > p + 1 && line[refClose + 1] === ":") {
      let q = refClose + 2;
      const sp1 = q;
      while (q < line.length && isHorizWs(line[q]!)) q++;
      if (q > sp1) {
        const urlStart = q;
        while (q < line.length && !/\s/.test(line[q]!)) q++;
        if (q > urlStart) {
          const sp2 = q;
          while (q < line.length && isHorizWs(line[q]!)) q++;
          if (q > sp2 && line[q] === '"') {
            const titleStart = q;
            const titleEnd = findClosingQuote(line, titleStart);
            if (titleEnd !== -1) {
              let tail = titleEnd + 1;
              while (tail < line.length && isHorizWs(line[tail]!)) tail++;
              if (tail === line.length) {
                return line.slice(0, titleStart) + line.slice(titleEnd + 1);
              }
            }
          }
        }
      }
    }
  }

  // 行内链接/图片：[text](url "title")，单趟栈匹配保证严格 O(N)，支持嵌套方括号与 URL 内成对圆括号
  const bracketStack: number[] = [];
  const parenStack: number[] = [];
  const isMatchedLinkClose = new Uint8Array(line.length);
  const removals: Array<[number, number]> = [];

  let k = 0;
  while (k < line.length) {
    const ch = line[k]!;
    if (ch === "\\" && k + 1 < line.length) {
      k += 2;
      continue;
    }
    if (ch === "[") {
      bracketStack.push(k);
      k++;
      continue;
    }
    if (ch === "]") {
      if (bracketStack.length > 0) {
        bracketStack.pop();
        isMatchedLinkClose[k] = 1;
      }
      k++;
      continue;
    }
    if (ch === "(") {
      parenStack.push(k);
      k++;
      continue;
    }
    if (ch === ")") {
      if (parenStack.length > 0) parenStack.pop();
      k++;
      continue;
    }
    if (/\s/.test(ch)) {
      const wsStart = k;
      while (k < line.length && isHorizWs(line[k]!)) k++;
      const openParen = parenStack.length > 0 ? parenStack[parenStack.length - 1]! : -1;
      parenStack.length = 0;

      if (
        openParen > 0 &&
        isMatchedLinkClose[openParen - 1] === 1 &&
        wsStart > openParen + 1 &&
        k > wsStart &&
        k < line.length &&
        line[k] === '"'
      ) {
        const titleEnd = findClosingQuote(line, k);
        if (titleEnd === -1) {
          // 后续再无未转义引号，不可能形成完整 title
          break;
        }
        if (titleEnd + 1 < line.length && line[titleEnd + 1] === ")") {
          removals.push([wsStart, titleEnd + 1]);
          k = titleEnd + 2;
          continue;
        }
        // 闭合引号后不是 )，跳过开引号继续扫描以便后续嵌套链接仍可匹配
        k++;
        continue;
      }
      if (k === wsStart) k++;
      continue;
    }
    k++;
  }

  if (removals.length === 0) return line;
  let out = "";
  let last = 0;
  for (const [start, end] of removals) {
    out += line.slice(last, start);
    last = end;
  }
  out += line.slice(last);
  return out;
}

function isAsciiLetter(ch: string): boolean {
  return (ch >= "a" && ch <= "z") || (ch >= "A" && ch <= "Z");
}

function isTagNameChar(ch: string): boolean {
  return isAsciiLetter(ch) || (ch >= "0" && ch <= "9") || ch === "-";
}

function isAttrStart(ch: string): boolean {
  return isAsciiLetter(ch) || ch === "_" || ch === ":";
}

function isAttrChar(ch: string): boolean {
  return isTagNameChar(ch) || ch === "_" || ch === "." || ch === ":";
}

function isUnquotedForbidden(ch: string): boolean {
  return /\s/.test(ch) || ch === '"' || ch === "'" || ch === "=" || ch === "<" || ch === ">" || ch === "`";
}

/** 线性时间剥离单行内的合法 HTML 标签（严格校验属性语法，不误吞比较表达式中的英文引号） */
function stripHtmlTagsLine(line: string): string {
  let out = "";
  let i = 0;
  while (i < line.length) {
    const start = line.indexOf("<", i);
    if (start === -1) {
      out += line.slice(i);
      break;
    }
    out += line.slice(i, start);
    let p = start + 1;
    const isClosing = line[p] === "/";
    if (isClosing) p++;
    if (p >= line.length || !isAsciiLetter(line[p]!)) {
      out += "<";
      i = start + 1;
      continue;
    }
    p++;
    while (p < line.length && isTagNameChar(line[p]!)) p++;

    let valid = false;
    if (isClosing) {
      while (p < line.length && isHorizWs(line[p]!)) p++;
      if (line[p] === ">") {
        p++;
        valid = true;
      }
    } else if (
      p < line.length &&
      (isHorizWs(line[p]!) || line[p] === ">" || (line[p] === "/" && line[p + 1] === ">"))
    ) {
      while (p < line.length) {
        const wsStart = p;
        while (p < line.length && isHorizWs(line[p]!)) p++;
        if (p >= line.length) break;
        if (line[p] === ">") {
          p++;
          valid = true;
          break;
        }
        if (line[p] === "/" && line[p + 1] === ">") {
          p += 2;
          valid = true;
          break;
        }
        if (p === wsStart || !isAttrStart(line[p]!)) break;
        p++;
        while (p < line.length && isAttrChar(line[p]!)) p++;

        let eqPos = p;
        while (eqPos < line.length && isHorizWs(line[eqPos]!)) eqPos++;
        if (line[eqPos] === "=") {
          p = eqPos + 1;
          while (p < line.length && isHorizWs(line[p]!)) p++;
          if (p >= line.length) break;
          const q = line[p]!;
          if (q === '"' || q === "'") {
            const closeQ = line.indexOf(q, p + 1);
            if (closeQ === -1) break;
            p = closeQ + 1;
          } else {
            const valStart = p;
            while (p < line.length && !isUnquotedForbidden(line[p]!)) p++;
            if (p === valStart) break;
          }
        }
      }
    }

    if (valid) {
      i = p;
    } else {
      out += "<";
      i = start + 1;
    }
  }
  return out;
}

function findStraightQuoteLines(codeStripped: string): string[] {
  const lines = stripHtmlComments(codeStripped, true).split("\n");
  const hits: string[] = [];
  for (let i = 0; i < lines.length; i++) {
    const cleaned = stripHtmlTagsLine(stripMarkdownLinkTitlesLine(lines[i] ?? ""));
    if (cleaned.includes('"')) hits.push(`第 ${i + 1} 行`);
  }
  return hits;
}

/** 迭代剥离行首的引用标记（>）与列表标记（- / * / + / 1.） */
function stripLinePrefix(raw: string): string {
  let s = raw.trim();
  while (s.length > 0) {
    if (s[0] === ">") {
      s = s.slice(1).trimStart();
      continue;
    }
    if ((s[0] === "-" || s[0] === "*" || s[0] === "+") && (s.length === 1 || /\s/.test(s[1]!))) {
      s = s.slice(1).trimStart();
      continue;
    }
    const ordered = /^\d+\.(?:\s+|$)/.exec(s);
    if (ordered) {
      s = s.slice(ordered[0].length).trimStart();
      continue;
    }
    break;
  }
  return s;
}

function findEmptyOrFillerSections(sections: Section[]): string[] {
  const hits: string[] = [];
  for (const sec of sections) {
    const body = stripHtmlComments(sec.bodyLines.join("\n"), false).trim();
    const meaningfulLines = body
      ? body
          .split("\n")
          .map(stripLinePrefix)
          .filter((l) => !/^[-*_\s]*$/.test(l))
      : [];
    if (meaningfulLines.length === 0) {
      hits.push(`第 ${sec.line} 行“## ${sec.heading}”（空章节）`);
      continue;
    }
    if (REQUIRED_SECTIONS.includes(sec.heading)) continue;
    const plain = meaningfulLines.join(" ");
    const clauses = plain
      .split(/[。；;，,.!！?？]+/)
      .map((c) => c.trim())
      .filter(Boolean);
    if (clauses.length > 0 && clauses.every((c) => FILLER_CLAUSE_RE.test(c))) {
      hits.push(`第 ${sec.line} 行“## ${sec.heading}”`);
    }
  }
  return hits;
}

export function checkComponent(dir: string, read: (file: string) => string): Problem[] {
  const name = path.basename(dir);
  const problems: Problem[] = [];
  const files = ["tsx", "css", "md", "examples.tsx"].map((ext) => path.join(dir, `${name}.${ext}`));
  const missing = files.filter((f) => !existsSync(f));
  if (missing.length) {
    problems.push({ file: dir, message: formatMessage(structFiles, `缺少：${missing.map((f) => path.basename(f)).join("、")}`) });
  }

  const md = path.join(dir, `${name}.md`);
  if (existsSync(md)) {
    const content = read(md);
    const sections = parseSections(content);
    const headings = new Set(sections.map((s) => s.heading));
    const absent = REQUIRED_SECTIONS.filter((s) => !headings.has(s));
    if (absent.length) problems.push({ file: md, message: formatMessage(structMdSections, `缺少：${absent.join("、")}`) });

    const codeStripped = stripCode(content);
    const lines = codeStripped.split("\n");
    const internalHits: string[] = [];
    for (let i = 0; i < lines.length; i++) {
      const m = INTERNAL_REF_RE.exec(lines[i] ?? "");
      if (m) internalHits.push(`第 ${i + 1} 行“${m[0].trim()}”`);
    }
    if (internalHits.length) {
      problems.push({ file: md, message: formatMessage(structMdNoInternalRef, `发现：${internalHits.join("、")}`) });
    }

    const quoteHits = findStraightQuoteLines(codeStripped);
    if (quoteHits.length) {
      problems.push({ file: md, message: formatMessage(structMdCnQuotes, `发现：${quoteHits.join("、")}`) });
    }

    const emptyHits = findEmptyOrFillerSections(sections);
    if (emptyHits.length) {
      problems.push({ file: md, message: formatMessage(structMdNoEmptySection, `发现：${emptyHits.join("、")}`) });
    }
  }
  return problems;
}
