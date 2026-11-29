import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import type sourceEmojis from "emojibase-data/en/data.json";
import type sourceMessages from "emojibase-data/en/messages.json";
import { pinyin } from "pinyin-pro";

const require = createRequire(import.meta.url);
const OUT_DIR = path.resolve(import.meta.dirname, "../../ui/src/components/emoji-picker");
const LOCALES = ["en", "zh"] as const;
// Emojibase 的 tone 从 1 到 5；messages.skinTones 按 key 排列，不是按肤色深浅排列。
const TONE_KEYS = ["light", "medium-light", "medium", "medium-dark", "dark"] as const;
type Locale = (typeof LOCALES)[number];
type SourceEmoji = (typeof sourceEmojis)[number];
type Syllables = (text: string) => readonly string[];

/** frimousse 按名称和标签做包含匹配；中文数据在生成时补全拼和首字母，英文数据不做音译。 */
export function emojiSearchTags(label: string, tags: readonly string[], syllables: Syllables | null): string[] {
  const result = new Set(tags);
  if (syllables === null) return [...result];

  for (const text of new Set([label, ...tags])) {
    if (!/\p{Script=Han}/u.test(text)) continue;
    const parts = syllables(text).map((part) => part.trim().toLowerCase()).filter((part) => part !== "");
    if (parts.length === 0) continue;
    result.add(parts.join(""));
    result.add(parts.map((part) => part.charAt(0)).join(""));
  }
  return [...result];
}

const chineseSyllables: Syllables = (text) => pinyin(text, { type: "array", toneType: "none", nonZh: "spaced" })
  .filter((part) => /[\p{L}\p{N}]/u.test(part));

function searchTags(entry: SourceEmoji, locale: Locale) {
  const tags = emojiSearchTags(entry.label, entry.tags ?? [], locale === "zh" ? chineseSyllables : null);
  if (locale === "en") return tags;
  // ü 不是声调：保留全拼 lü，同时支持中文输入法键盘上的 lv。
  const keyboardForms = tags.filter((tag) => tag.includes("ü")).map((tag) => tag.replaceAll("ü", "v"));
  return [...new Set([...tags, ...keyboardForms])];
}

function skinVariations(entry: SourceEmoji) {
  const variants = entry.skins;
  if (!variants?.length) return {};
  const skins = Object.fromEntries(TONE_KEYS.map((key, i) => {
    const variant = variants.find((skin) => skin.tone === i + 1);
    if (!variant) throw new Error(`Emojibase：${entry.hexcode} 缺少 ${key} 肤色序列。`);
    return [key, variant.emoji];
  }));
  // 双人不同肤色不能映射到一个选择器键；frimousse 用 aliases 将它们反查到同一基础表情。
  const aliases = variants.filter((skin) => Array.isArray(skin.tone)).map((skin) => skin.emoji);
  return aliases.length > 0 ? { skins, aliases } : { skins };
}

export function buildEmojiData(locale: Locale) {
  const entries = require(`emojibase-data/${locale}/data.json`) as typeof sourceEmojis;
  const messages = require(`emojibase-data/${locale}/messages.json`) as typeof sourceMessages;
  const display = (text: string) => locale === "en" ? text.charAt(0).toUpperCase() + text.slice(1) : text;
  const categories = messages.groups.filter((g) => g.key !== "component")
    .map((g) => ({ index: g.order, label: display(g.message) }));
  const groups = new Set(categories.map((c) => c.index));
  const flagSubgroups = new Set(messages.subgroups
    .filter((g) => g.key === "country-flag" || g.key === "subdivision-flag")
    .map((g) => g.order));
  const skinTones = Object.fromEntries(messages.skinTones.map((s) => [s.key, display(s.message)]));
  const emojis = entries.flatMap((entry) => {
    // 地区指示符没有分组；独立肤色和发型是组件，不是可选择的表情。
    if (entry.group == null || !groups.has(entry.group)) return [];
    return [{
      emoji: entry.emoji,
      category: entry.group,
      label: display(entry.label),
      version: entry.version,
      tags: searchTags(entry, locale),
      ...(entry.subgroup != null && flagSubgroups.has(entry.subgroup) ? { countryFlag: true as const } : {}),
      ...skinVariations(entry),
    }];
  });
  return { locale, categories, skinTones, emojis };
}

// emojibase-data 包附的是自身的 MIT LICENSE；它整理的 Unicode Emoji 与 CLDR 数据另受 Unicode-3.0 许可。
// 随每个可单独分发的语言文件保留完整通知，生成过程不从 unicode.org 或 CDN 下载任何文件。
const UNICODE_LICENSE = `UNICODE LICENSE V3

COPYRIGHT AND PERMISSION NOTICE

Copyright © 1991-2026 Unicode, Inc.

NOTICE TO USER: Carefully read the following legal agreement. BY
DOWNLOADING, INSTALLING, COPYING OR OTHERWISE USING DATA FILES, AND/OR
SOFTWARE, YOU UNEQUIVOCALLY ACCEPT, AND AGREE TO BE BOUND BY, ALL OF THE
TERMS AND CONDITIONS OF THIS AGREEMENT. IF YOU DO NOT AGREE, DO NOT
DOWNLOAD, INSTALL, COPY, DISTRIBUTE OR USE THE DATA FILES OR SOFTWARE.

Permission is hereby granted, free of charge, to any person obtaining a
copy of data files and any associated documentation (the "Data Files") or
software and any associated documentation (the "Software") to deal in the
Data Files or Software without restriction, including without limitation
the rights to use, copy, modify, merge, publish, distribute, and/or sell
copies of the Data Files or Software, and to permit persons to whom the
Data Files or Software are furnished to do so, provided that either (a)
this copyright and permission notice appear with all copies of the Data
Files or Software, or (b) this copyright and permission notice appear in
associated Documentation.

THE DATA FILES AND SOFTWARE ARE PROVIDED "AS IS", WITHOUT WARRANTY OF ANY
KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF
MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT OF
THIRD PARTY RIGHTS.

IN NO EVENT SHALL THE COPYRIGHT HOLDER OR HOLDERS INCLUDED IN THIS NOTICE
BE LIABLE FOR ANY CLAIM, OR ANY SPECIAL INDIRECT OR CONSEQUENTIAL DAMAGES,
OR ANY DAMAGES WHATSOEVER RESULTING FROM LOSS OF USE, DATA OR PROFITS,
WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR OTHER TORTIOUS ACTION,
ARISING OUT OF OR IN CONNECTION WITH THE USE OR PERFORMANCE OF THE DATA
FILES OR SOFTWARE.

Except as contained in this notice, the name of a copyright holder shall
not be used in advertising or otherwise to promote the sale, use or other
dealings in these Data Files or Software without prior written
authorization of the copyright holder.`;

function packageNotice(pkg: "emojibase-data" | "pinyin-pro") {
  const manifest = require.resolve(`${pkg}/package.json`);
  const { version } = require(manifest) as { version: string };
  const license = readFileSync(path.join(path.dirname(manifest), "LICENSE"), "utf8").replace(/\r\n/g, "\n").trimEnd();
  return { name: `${pkg}@${version}`, license };
}

function moduleSource(locale: Locale) {
  const data = buildEmojiData(locale);
  const source = packageNotice("emojibase-data");
  const notices = [
    `EmojiPicker (${locale}). Generated by pnpm emoji-data; do not edit.`,
    "SPDX-License-Identifier: MIT AND Unicode-3.0",
    `Source: ${source.name}, ${locale}/data.json and ${locale}/messages.json (https://github.com/milesj/emojibase).`,
    `Unicode Emoji (https://unicode.org/emoji/) and CLDR annotations (https://cldr.unicode.org/):`,
    `https://www.unicode.org/license.txt\n\n${UNICODE_LICENSE}`,
    `\n${source.name}:\n${source.license}`,
  ];
  if (locale === "zh") {
    const engine = packageNotice("pinyin-pro");
    notices.push(`\nSearch transliterations: ${engine.name} (https://github.com/zh-lx/pinyin-pro):\n${engine.license}`);
  }
  const header = notices.join("\n").split("\n").map((line) => ` * ${line}`.trimEnd()).join("\n");
  // Array.of 显式逐项校验，避免两千项对象字面量推导出过大的联合类型（TS2590）。
  return [
    "/*!", header, " */", 'import type { EmojiData } from "frimousse";', "",
    "const data: EmojiData = {",
    `  locale: ${JSON.stringify(locale)},`, `  categories: ${JSON.stringify(data.categories)},`,
    `  skinTones: ${JSON.stringify(data.skinTones)},`, '  emojis: Array.of<EmojiData["emojis"][number]>(',
    ...data.emojis.map((entry) => `    ${JSON.stringify(entry)},`),
    "  ),", "};", "export default data;", "",
  ].join("\n");
}

/** --check 只读；输出仅限两个固定文件，不清理同目录里的组件源码。 */
export function generateEmojiData({ check = false, outDir = OUT_DIR } = {}): string[] {
  const changed = LOCALES
    .map((locale) => ({ file: path.join(outDir, `emoji-data-${locale}.ts`), content: moduleSource(locale) }))
    .filter(({ file, content }) => !existsSync(file) || readFileSync(file, "utf8").replace(/\r\n/g, "\n") !== content);
  if (check) return changed.map(({ file }) => `表情数据：${path.basename(file)} 不是最新的。运行 pnpm emoji-data 重新生成。`);
  if (changed.length > 0) mkdirSync(outDir, { recursive: true });
  for (const { file, content } of changed) writeFileSync(file, content);
  console.log(`表情数据：${LOCALES.join(" / ")}；写入 ${changed.length} 个文件。`);
  return [];
}

if (import.meta.filename === process.argv[1]) {
  const problems = generateEmojiData({ check: process.argv.includes("--check") });
  for (const problem of problems) console.error(problem);
  process.exitCode = problems.length > 0 ? 1 : 0;
}
