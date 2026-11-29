/*
 * registry 的"模拟安装"：每个条目连同依赖装进一个空目录，检查装进去的文件里每个相对导入都能找到文件、
 * 每个 npm 包都写进了 dependencies。用户 `npx shadcn add @yuerchu/<名称>` 之后能直接编译，靠的就是这个。
 */
import { readdirSync } from "node:fs";
import path from "node:path";
import ts from "typescript";
import { describe, expect, it } from "vitest";
import { extractRegistry, INSTALL_DIR, REGISTRY_NAMESPACE, type RegistryItem } from "../src/extract-registry.ts";

const uiRoot = path.resolve(import.meta.dirname, "../../ui");
const { items, problems } = extractRegistry(uiRoot);
const byName = new Map(items.map((i) => [i.name, i]));

/** 条目和它所有间接依赖 */
function closure(name: string, seen = new Set<string>()): RegistryItem[] {
  if (seen.has(name)) return [];
  seen.add(name);
  const item = byName.get(name);
  if (!item) throw new Error(`registry 里没有 ${name}`);
  return [item, ...item.registryDependencies.flatMap((d) => closure(d.replace(`${REGISTRY_NAMESPACE}/`, ""), seen))];
}

function importsOf(file: string, content: string) {
  if (file.endsWith(".css")) return [...content.matchAll(/@import\s+(?:url\()?["']([^"']+)["']/g)].map((m) => m[1]!);
  return ts.preProcessFile(content, true, true).importedFiles.map((f) => f.fileName);
}

describe("registry", () => {
  it("提取时没有问题（导入都能解析，npm 包都在 dependencies 里）", () => {
    expect(problems.map((p) => p.message)).toEqual([]);
  });

  it("每个组件目录都有条目", () => {
    const slugs = readdirSync(path.join(uiRoot, "src/components"));
    expect(slugs.filter((s) => !byName.has(s))).toEqual([]);
  });

  it("不分发文档和示例", () => {
    const shipped = items.flatMap((i) => i.files.map((f) => f.path));
    expect(shipped.filter((p) => /\.(md|examples\.tsx)$/.test(p))).toEqual([]);
  });

  it("EmojiPicker 分发两个可直接导入的语言模块，不把数据源或拼音生成工具装给使用方", () => {
    const item = byName.get("emoji-picker")!;
    const targets = item.files.map((f) => f.target);
    for (const locale of ["en", "zh"]) {
      expect(targets).toContain(`${INSTALL_DIR}/components/emoji-picker/emoji-data-${locale}.ts`);
    }
    expect(item.dependencies.some((d) => d.startsWith("frimousse@"))).toBe(true);
    expect(item.dependencies.filter((d) => /^(?:emojibase(?:-data)?|pinyin-pro)@/.test(d))).toEqual([]);
  });

  it("公开与私有可见性划分正确，且公开条目不依赖任何私有条目", () => {
    for (const name of ["button", "select", "markdown", "inline-diff", "styles", "lib-ui-provider"]) {
      expect(byName.get(name)?.visibility, name).toBe("public");
    }
    if (items.some((i) => i.visibility === "private")) {
      for (const name of ["composer", "chat-layout", "block-hero", "template-app-shell", "lib-chat-scroll"]) {
        expect(byName.get(name)?.visibility, name).toBe("private");
      }
    }
    const violations: string[] = [];
    for (const item of items) {
      if (item.visibility !== "public") continue;
      for (const dep of closure(item.name)) {
        if (dep.visibility === "private") violations.push(`${item.name} → ${dep.name}`);
      }
    }
    expect(violations).toEqual([]);
  });

  for (const item of items) {
    it(`模拟安装 ${item.name}：相对导入都能找到文件，npm 包都声明了`, () => {
      const installed = closure(item.name);
      const files = new Map(installed.flatMap((i) => i.files.map((f) => [f.target, f.content] as const)));
      const deps = new Set(installed.flatMap((i) => i.dependencies.map((d) => d.replace(/@[^@/]+$/, ""))));
      const missing: string[] = [];
      for (const [target, content] of files) {
        for (const spec of importsOf(target, content)) {
          if (spec.startsWith(".")) {
            const base = path.posix.join(path.posix.dirname(target), spec);
            if (![base, `${base}.tsx`, `${base}.ts`].some((p) => files.has(p))) missing.push(`${target} → ${spec}`);
          } else {
            const pkg = spec.startsWith("@") ? spec.split("/").slice(0, 2).join("/") : spec.split("/")[0]!;
            if (!["react", "react-dom", "next"].includes(pkg) && !deps.has(pkg)) missing.push(`${target} → npm ${pkg}`);
          }
        }
      }
      expect(missing).toEqual([]);
      expect([...files.keys()].every((t) => t.startsWith(`${INSTALL_DIR}/`))).toBe(true);
    });
  }
});
