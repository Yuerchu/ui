import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import rawZh from "emojibase-data/zh/data.json" with { type: "json" };
import { pinyin } from "pinyin-pro";
import { describe, expect, it, vi } from "vitest";
import en from "../../ui/src/components/emoji-picker/emoji-data-en.ts";
import zh from "../../ui/src/components/emoji-picker/emoji-data-zh.ts";
import { buildEmojiData, emojiSearchTags, generateEmojiData } from "../src/emoji-data.ts";

describe("表情搜索标签", () => {
  it("😀 的名称是嘿嘿，也要能用关键词笑脸的全拼和首字母搜到", () => {
    const words: Record<string, string[]> = { 嘿嘿: ["hei", "hei"], 笑脸: ["xiao", "lian"], 脸: ["lian"] };
    const tags = ["笑脸", "脸"];
    expect(emojiSearchTags("嘿嘿", tags, (text) => words[text]!)).toEqual([
      "笑脸", "脸", "heihei", "hh", "xiaolian", "xl", "lian", "l",
    ]);
    expect(tags).toEqual(["笑脸", "脸"]);
  });

  it("已存在的别名不重复计分，不音译英文关键词", () => {
    const syllables = vi.fn(() => ["XIAO", "LIAN"]);
    expect(emojiSearchTags("笑脸", ["lol", "笑脸", "xl", "xl"], syllables)).toEqual(["lol", "笑脸", "xl", "xiaolian"]);
    expect(syllables.mock.calls).toEqual([["笑脸"]]);
  });

  it("英文保留原标签，不把名称重复塞进较低权重的标签里", () => {
    expect(emojiSearchTags("Grinning face", ["face", "grin"], null)).toEqual(["face", "grin"]);
  });

  it("没有可用的音节时不生成空标签", () => {
    expect(emojiSearchTags("笑", [], () => ["", " "])).toEqual([]);
  });
});

describe("可分发的本地表情数据", () => {
  it("真实中文名与关键词各自生成全拼和首字母：😀 的笑脸、😂 的喜极而泣", () => {
    for (const data of [buildEmojiData("zh"), zh]) {
      expect(data.emojis.find((e) => e.emoji === "😀")).toMatchObject({
        label: "嘿嘿",
        tags: expect.arrayContaining(["heihei", "hh", "笑脸", "xiaolian", "xl", "高兴", "gaoxing", "gx"]),
      });
      expect(data.emojis.find((e) => e.emoji === "😂")).toMatchObject({
        label: "笑哭了",
        tags: expect.arrayContaining(["xiaokule", "xkl", "lol", "喜极而泣", "xijierqi", "xjeq"]),
      });
      expect(data.emojis.find((e) => e.emoji === "🇨🇳")?.tags).toEqual(expect.arrayContaining(["qizhongguo", "qzg"]));
      expect(data.emojis.find((e) => e.emoji === "🅰️")?.tags).toEqual(expect.arrayContaining(["axingxue", "axx"]));
      expect(data.emojis.find((e) => e.emoji === "💚")?.tags).toEqual(expect.arrayContaining(["lüxin", "lvxin", "lx"]));
    }
    const tears = en.emojis.find((e) => e.emoji === "😂");
    expect(tears).toMatchObject({ label: "Face with tears of joy", tags: expect.arrayContaining(["joy", "lol"]) });
    expect(tears?.tags).not.toContain("xiaokule");
  });

  it("按原始 CLDR 逐词核对：每个可选择表情的中文名称和关键词都能用全拼、首字母搜索", () => {
    const byEmoji = new Map(zh.emojis.map((e) => [e.emoji, new Set(e.tags)]));
    const missing: string[] = [];
    for (const entry of rawZh) {
      const tags = byEmoji.get(entry.emoji);
      if (!tags) continue;
      for (const text of [entry.label, ...(entry.tags ?? [])]) {
        if (!/\p{Script=Han}/u.test(text)) continue;
        for (const pattern of ["pinyin", "first"] as const) {
          const key = pinyin(text, { toneType: "none", separator: "", pattern }).toLowerCase()
            .replace(/[^\p{L}\p{N}]/gu, "");
          if (!tags.has(key) || /\p{Script=Han}/u.test(key)) missing.push(`${entry.emoji} ${text} → ${key}`);
        }
      }
    }
    expect(missing).toEqual([]);
  });

  it("保留分组编号和上游顺序，不列出独立修饰符、不截断新版本，两种语言的字符一一对应", () => {
    expect(en.locale).toBe("en");
    expect(zh.locale).toBe("zh");
    expect(zh.emojis.map((e) => e.emoji)).toEqual(en.emojis.map((e) => e.emoji));
    expect(en.emojis[0]?.emoji).toBe("😀");
    expect(en.emojis).toHaveLength(1923);
    for (const data of [en, zh]) {
      expect(data.categories.map((c) => c.index)).toEqual([0, 1, 3, 4, 5, 6, 7, 8, 9]);
      expect([...new Set(data.emojis.map((e) => e.category))]).toEqual(data.categories.map((c) => c.index));
      expect(data.emojis.some((e) => e.emoji === "🏻" || e.emoji === "🇦")).toBe(false);
      expect(data.emojis.some((e) => e.version === 18)).toBe(true);
      expect(data.emojis.find((e) => e.emoji === "🇨🇳")).toMatchObject({ category: 9, countryFlag: true });
      const scotland = "\u{1F3F4}\u{E0067}\u{E0062}\u{E0073}\u{E0063}\u{E0074}\u{E007F}";
      expect(data.emojis.find((e) => e.emoji === scotland)?.countryFlag).toBe(true);
      expect(data.emojis.find((e) => e.emoji === "🏳️‍🌈")).not.toHaveProperty("countryFlag");
    }
    expect(zh.categories[0]).toEqual({ index: 0, label: "笑脸与情感" });
    expect(en.categories[0]).toEqual({ index: 0, label: "Smileys & emotion" });
    expect(zh.skinTones["medium-dark"]).toBe("中等-深肤色");
    expect(en.skinTones["medium-dark"]).toBe("Medium-dark skin tone");
  });

  it("保留 ZWJ 内部的肤色，双人不同肤色的握手是别名而不是新的网格项", () => {
    for (const data of [en, zh]) {
      expect(data.emojis.find((e) => e.emoji === "🧑‍⚕️")?.skins?.medium).toBe("🧑🏽‍⚕️");
      const handshake = data.emojis.find((e) => e.emoji === "🤝");
      expect(handshake?.skins).toEqual({
        light: "🤝🏻", "medium-light": "🤝🏼", medium: "🤝🏽", "medium-dark": "🤝🏾", dark: "🤝🏿",
      });
      expect(handshake?.aliases).toHaveLength(20);
      expect(handshake?.aliases).toContain("🫱🏻‍🫲🏼");
      expect(handshake?.aliases).not.toContain("🤝🏼");
      expect(data.emojis.some((e) => e.emoji === "🫱🏻‍🫲🏼")).toBe(false);
    }
  });

  it("提交的两个模块与当前数据源、许可证和生成器一致", () => {
    expect(generateEmojiData({ check: true })).toEqual([]);
    for (const locale of ["en", "zh"]) {
      const file = path.resolve(import.meta.dirname, `../../ui/src/components/emoji-picker/emoji-data-${locale}.ts`);
      const source = readFileSync(file, "utf8");
      expect(source).toContain("emojibase-data@18.0.0");
      expect(source).toContain("2017-2019 Miles Johnson");
      expect(source).toContain("UNICODE LICENSE V3");
      if (locale === "zh") expect(source).toContain("pinyin-pro@3.29.5");
    }
  });

  it("--check 对缺失或过期的文件只报错，不创建、不覆盖；重新生成结果逐字节一致", () => {
    const temp = mkdtempSync(path.join(tmpdir(), "yuerchu-emoji-data-test-"));
    try {
      const outDir = path.join(temp, "emoji-picker");
      const check = () => generateEmojiData({ check: true, outDir });
      expect(check()).toEqual([
        expect.stringContaining("emoji-data-en.ts"), expect.stringContaining("emoji-data-zh.ts"),
      ]);
      expect(existsSync(outDir)).toBe(false);
      generateEmojiData({ outDir });
      expect(readdirSync(outDir).sort()).toEqual(["emoji-data-en.ts", "emoji-data-zh.ts"]);
      const english = path.join(outDir, "emoji-data-en.ts");
      const chinese = path.join(outDir, "emoji-data-zh.ts");
      const original = readFileSync(chinese);
      const mtime = statSync(english).mtimeMs;
      writeFileSync(chinese, "out of date");
      expect(check()).toEqual([expect.stringContaining("emoji-data-zh.ts")]);
      expect(readFileSync(chinese, "utf8")).toBe("out of date");
      generateEmojiData({ outDir });
      expect(readFileSync(chinese).equals(original)).toBe(true);
      expect(statSync(english).mtimeMs).toBe(mtime);
      expect(check()).toEqual([]);
    } finally {
      rmSync(temp, { recursive: true, force: true });
    }
  });
});
