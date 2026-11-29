/*
 * 结构检查：每个组件（和 block、模板）目录四个文件齐全，.md 有规定的章节。
 *
 * 用法：
 *   node packages/lint/src/structure/cli.ts                 检查全部组件
 *   node packages/lint/src/structure/cli.ts <文件...>        只检查这些文件所在的组件（提交钩子用）
 */
import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { checkComponent } from "./check.ts";

const root = path.resolve(import.meta.dirname, "../../../..");
const dirs = ["components", "blocks", "templates"].map((d) => path.join(root, "packages/ui/src", d)).filter((d) => existsSync(d));

function dirsFromArgs(args: string[]) {
  const found = new Set<string>();
  for (const arg of args) {
    for (const base of dirs) {
      const rel = path.relative(base, path.resolve(root, arg));
      const name = rel.split(path.sep)[0];
      if (name && !rel.startsWith("..") && existsSync(path.join(base, name))) found.add(path.join(base, name));
    }
  }
  return [...found];
}

const args = process.argv.slice(2);
const targets = args.length
  ? dirsFromArgs(args)
  : dirs.flatMap((base) => readdirSync(base, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => path.join(base, d.name)));

const problems = targets.flatMap((dir) => checkComponent(dir, (file) => readFileSync(file, "utf8")));

for (const p of problems) console.error(`✖ ${path.relative(root, p.file)}\n  ${p.message}\n`);
if (problems.length) {
  console.error(`结构检查发现 ${problems.length} 个问题。`);
  process.exit(1);
}
console.log(`结构检查通过（${targets.length} 个组件、block 和模板）。`);
