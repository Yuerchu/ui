/*
 * 提取公开设计规范（docs/design/{DESIGN,A11Y,CHECKS}.md）供文档站使用组件库自身的 Markdown、CodeBlock 与 TableOfContents 渲染。
 */
import { readFileSync } from "node:fs";
import path from "node:path";
import { highlight } from "../../ui/src/lib/highlight.ts";
import type { GuideDoc, GuideTocItem } from "./types.ts";

type HighlightLang = Parameters<typeof highlight>[1];

export const PUBLIC_GUIDES = [
  { slug: "design", file: "docs/design/DESIGN.md", navLabel: "设计规范" },
  { slug: "a11y", file: "docs/design/A11Y.md", navLabel: "无障碍" },
  { slug: "checks", file: "docs/design/CHECKS.md", navLabel: "提交检查" },
] as const;

/** 去掉标题里的常见行内 Markdown 语法，与 Markdown 组件 textOf(node) 产出的纯文本对齐 */
function stripInlineMarkdown(text: string): string {
  return text
    .replace(/`([^`]+)`/g, "$1")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/__([^_]+)__/g, "$1")
    .replace(/~~([^~]+)~~/g, "$1")
    .replace(/\\([\\`*_{}[\]()#+\-.!])/g, "$1")
    .trim();
}

export async function extractGuides(root: string): Promise<GuideDoc[]> {
  const docs: GuideDoc[] = [];

  for (const spec of PUBLIC_GUIDES) {
    const raw = readFileSync(path.join(root, spec.file), "utf8").replace(/\r\n/g, "\n");
    const lines = raw.split("\n");

    // 1. 提取一级标题
    let i = 0;
    while (i < lines.length && lines[i]!.trim() === "") i++;
    let title: string = spec.navLabel;
    const h1 = /^#\s+(.+?)\s*$/.exec(lines[i] ?? "");
    if (h1?.[1]) {
      title = stripInlineMarkdown(h1[1]);
      i++;
    }

    // 2. 提取紧跟在标题后的引用块作为页头导语
    while (i < lines.length && lines[i]!.trim() === "") i++;
    const leadLines: string[] = [];
    while (i < lines.length && /^>\s?/.test(lines[i]!)) {
      leadLines.push(lines[i]!.replace(/^>\s?/, "").trim());
      i++;
    }
    const lead = stripInlineMarkdown(leadLines.filter(Boolean).join(" · "));

    while (i < lines.length && lines[i]!.trim() === "") i++;
    const bodyLines = lines.slice(i);
    const markdown = bodyLines.join("\n").trimEnd();

    // 3. 扫描围栏代码块之外的标题与代码块
    const toc: GuideTocItem[] = [];
    const headingIds: Record<string, string> = {};
    const codeBlocks: { lang: string; code: string }[] = [];

    let fenceChar: "`" | "~" | null = null;
    let fenceLen = 0;
    let fenceLang = "";
    let fenceLines: string[] = [];
    let secIndex = 0;

    for (const line of bodyLines) {
      if (fenceChar) {
        if (new RegExp(`^ {0,3}${fenceChar}{${fenceLen},}[ \\t]*$`).test(line)) {
          codeBlocks.push({ lang: fenceLang, code: fenceLines.join("\n") });
          fenceChar = null;
          fenceLen = 0;
          fenceLang = "";
          fenceLines = [];
        } else {
          fenceLines.push(line);
        }
        continue;
      }

      const open = /^ {0,3}(`{3,}|~{3,})([^\s`]*).*$/.exec(line);
      if (open?.[1]) {
        const marker = open[1];
        fenceChar = marker[0] === "~" ? "~" : "`";
        fenceLen = marker.length;
        fenceLang = (open[2] ?? "").trim();
        fenceLines = [];
        continue;
      }

      const heading = /^(#{2,3})\s+(.+?)\s*$/.exec(line);
      if (heading?.[1] && heading[2]) {
        const depth = heading[1].length as 2 | 3;
        const label = stripInlineMarkdown(heading[2]);
        const key = `${depth}:${label}`;
        if (!headingIds[key]) {
          secIndex++;
          const id = `sec-${secIndex}`;
          headingIds[key] = id;
          toc.push({ id, label, level: depth });
        }
      }
    }

    // 4. 构建时用 Shiki 高亮有语言标注的代码块（无语言标注的目录树等保持纯等宽文本）
    const highlighted: Record<string, string> = {};
    for (const { lang, code } of codeBlocks) {
      if (!lang) continue;
      const key = `${lang}\0${code}`;
      if (highlighted[key]) continue;
      try {
        highlighted[key] = await highlight(code, lang as HighlightLang);
      } catch {
        // 非常见语言回退为 CodeBlock 纯文本渲染
      }
    }

    docs.push({
      slug: spec.slug,
      title,
      navLabel: spec.navLabel,
      lead,
      markdown,
      toc,
      headingIds,
      highlighted,
    });
  }

  return docs;
}
