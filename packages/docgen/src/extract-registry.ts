/*
 * 从组件库源码生成 shadcn registry（DESIGN.md §12.4）：每个组件、lib 文件、样式各是一个条目，
 * 依赖从 import 语句解析，不手写。
 *
 * 安装位置：使用方项目的 components/yuerchu-ui/ 下，目录结构和 packages/ui/src 一样，
 * 所以组件里的相对导入（../../lib/class-name、../field/field）不用改写。
 */
import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import ts from "typescript";

export const REGISTRY_NAMESPACE = "@yuerchu";
/** 安装到使用方项目的哪个目录 */
export const INSTALL_DIR = "components/yuerchu-ui";

/** 使用方项目本来就有的包，不写进 dependencies */
const PEER_PACKAGES = new Set(["react", "react-dom", "next"]);

/** 对外公开的 lib 入口（即使没有组件直接导入，也是使用方集成组件库所需的工具） */
export const PUBLIC_ENTRY_LIBS = new Set([
  "lib-ui-provider",
  "lib-next-ui-provider",
  "lib-fonts",
  "lib-display-settings",
  "lib-display-settings-script",
  "lib-file-icons-lite",
  "lib-file-icons-full",
  "lib-file-icons-lazy",
  "lib-file-icons-map-full",
  "lib-highlight",
  "lib-markdown-plugins",
]);

export type RegistryVisibility = "public" | "private";

/** 哪些组件分类属于不公开的私有/仅供展示层 */
export function isPrivateComponentCategory(category?: string): boolean {
  return category === "AI";
}

export interface RegistryFile {
  /** 在 packages/ui/src 里的路径 */
  path: string;
  type: "registry:file";
  /** 安装到使用方项目的位置 */
  target: string;
  content: string;
}

export interface RegistryItem {
  $schema: string;
  name: string;
  type: "registry:ui" | "registry:lib" | "registry:style" | "registry:block";
  visibility: RegistryVisibility;
  title: string;
  description: string;
  dependencies: string[];
  registryDependencies: string[];
  files: RegistryFile[];
}

export interface RegistryProblem {
  file: string;
  message: string;
}

/**
 * 文件属于哪个条目：components/<slug>/* → slug；blocks/<slug>/* → block-<slug>；templates/<slug>/* → template-<slug>；lib/<name>.* → lib-<name>；lib/<dir>/<name>.ts → lib-<dir>-<name>；styles/* → styles。
 * 更深的文件（lib/file-icons/icons/*.ts）不单独成为条目：哪个条目导入了它，就装进哪个条目（见 isAsset）。
 */
function itemOf(rel: string): string | undefined {
  const parts = rel.split("/");
  if (parts[0] === "components" && parts.length === 3) return parts[1];
  // block 和组件可能同名（站点顶栏 block 和 SiteHeader 组件），加前缀区分
  if (parts[0] === "blocks" && parts.length === 3) return `block-${parts[1]}`;
  if (parts[0] === "templates" && parts.length === 3) return `template-${parts[1]}`;
  // lib/x.strings.ts（文案表）和 lib/x.ts 是同一个条目
  if (parts[0] === "lib" && parts.length === 2) return `lib-${parts[1]!.replace(/(\.strings)?\.(tsx?|LICENSE)$/, "")}`;
  if (parts[0] === "lib" && parts.length === 3) return `lib-${parts[1]}-${parts[2]!.replace(/\.tsx?$/, "")}`;
  if (parts[0] === "styles") return "styles";
  return undefined;
}

/** 跟着导入方安装的文件：lib/<dir>/<子目录>/…（例如文件图标的 SVG），数量多，不各自成为条目 */
function isAsset(rel: string) {
  const parts = rel.split("/");
  return parts[0] === "lib" && parts.length > 3;
}

/** 文件头里的 @registry-include ./icons/*.ts：模板字符串里的动态 import() 静态分析看不到，用它声明要一起安装的文件 */
function declaredIncludes(rel: string, content: string, srcDir: string): string[] {
  return [...content.matchAll(/@registry-include\s+(\S+)/g)].flatMap((m) => {
    const pattern = path.posix.join(path.posix.dirname(rel), m[1]!);
    const dir = path.posix.dirname(pattern);
    const re = new RegExp(`^${path.posix.basename(pattern).replace(/[.+^${}()|[\]\\]/g, "\\$&").replace(/\*/g, "[^/]*")}$`);
    const abs = path.join(srcDir, dir);
    return existsSync(abs) ? readdirSync(abs).filter((f) => re.test(f)).map((f) => `${dir}/${f}`) : [];
  });
}

/** 要分发的文件：文档（.md）、示例、类型声明不装进使用方项目 */
function isShipped(rel: string) {
  return !/\.(md|examples\.tsx|d\.ts)$/.test(rel);
}

function walk(dir: string, base = dir): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? walk(path.join(dir, e.name), base) : [path.relative(base, path.join(dir, e.name)).split(path.sep).join("/")],
  );
}

/** 一个文件里的 import（TypeScript 自己的扫描，字符串里的 import 字样不算）；CSS 里的 @import 用正则 */
function importsOf(file: string, content: string): string[] {
  if (file.endsWith(".css")) return [...content.matchAll(/@import\s+(?:url\()?["']([^"']+)["']/g)].map((m) => m[1]!);
  return ts.preProcessFile(content, true, true).importedFiles.map((f) => f.fileName);
}

function resolveRelative(fromRel: string, spec: string, srcDir: string): string | undefined {
  const base = path.posix.join(path.posix.dirname(fromRel), spec);
  for (const candidate of [base, `${base}.tsx`, `${base}.ts`]) {
    if (existsSync(path.join(srcDir, candidate)) && !candidate.endsWith("/")) return candidate;
  }
  return undefined;
}

function packageName(spec: string) {
  const parts = spec.split("/");
  return spec.startsWith("@") ? parts.slice(0, 2).join("/") : parts[0]!;
}

/** 条目的标题和说明：组件取 @packageDocumentation 的第一段，lib 取文件头注释的第一行 */
function describe(content: string): string {
  // 文件里的第一段注释（组件的 @packageDocumentation、lib 的文件头）
  const doc = /\/\*\*?([\s\S]*?)\*\//.exec(content);
  if (!doc) return "";
  const lines = doc[1]!
    .split("\n")
    .map((l) => l.replace(/^\s*\*\s?/, "").trim())
    .filter((l) => l && !l.startsWith("@"));
  return lines.join("").split("。")[0]! + (lines.length ? "。" : "");
}

/** 读取组件主文件 @packageDocumentation 中的 @category 标记 */
function categoryOf(content: string): string | undefined {
  for (const match of content.matchAll(/\/\*\*([\s\S]*?)\*\//g)) {
    const body = (match[1] ?? "").split("\n").map((l) => l.replace(/^\s*\* ?/, "")).join("\n");
    if (!body.includes("@packageDocumentation")) continue;
    return /@category\s+(.+)/.exec(body)?.[1]?.trim();
  }
  return undefined;
}

export function extractRegistry(uiRoot: string): { items: RegistryItem[]; problems: RegistryProblem[] } {
  const srcDir = path.join(uiRoot, "src");
  const pkg = JSON.parse(readFileSync(path.join(uiRoot, "package.json"), "utf8")) as {
    dependencies?: Record<string, string>;
    devDependencies?: Record<string, string>;
  };
  const problems: RegistryProblem[] = [];
  const items = new Map<string, RegistryItem>();
  const privateComponents = new Set<string>();

  for (const rel of walk(srcDir).sort()) {
    if (!isShipped(rel)) continue;
    const name = itemOf(rel);
    if (!name) continue;
    const content = readFileSync(path.join(srcDir, rel), "utf8");
    let item = items.get(name);
    if (!item) {
      item = {
        $schema: "https://ui.shadcn.com/schema/registry-item.json",
        name,
        type: name === "styles" ? "registry:style" : name.startsWith("lib-") ? "registry:lib" : (name.startsWith("block-") || name.startsWith("template-")) ? "registry:block" : "registry:ui",
        visibility: "public",
        title: name,
        description: "",
        dependencies: [],
        registryDependencies: [],
        files: [],
      };
      items.set(name, item);
    }
    item.files.push({ path: rel, type: "registry:file", target: `${INSTALL_DIR}/${rel}`, content });
    // 说明取主文件（components/x/x.tsx、lib/x.ts、lib/dir/x.ts）的头注释
    const isMain =
      rel === `components/${name}/${name}.tsx` || rel === `blocks/${name.slice("block-".length)}/${name.slice("block-".length)}.tsx` ||
      rel === `templates/${name.slice("template-".length)}/${name.slice("template-".length)}.tsx` || /^lib\/[^/]+(\/[^/]+)?\.tsx?$/.test(rel);
    if (isMain && !item.description) item.description = describe(content);
    if (rel === `components/${name}/${name}.tsx` && isPrivateComponentCategory(categoryOf(content))) {
      privateComponents.add(name);
    }

    const assets = new Set(declaredIncludes(rel, content, srcDir));
    for (const spec of importsOf(rel, content)) {
      if (spec.startsWith(".")) {
        const target = resolveRelative(rel, spec, srcDir);
        if (target && isAsset(target)) {
          assets.add(target);
          continue;
        }
        const targetItem = target && itemOf(target);
        if (!target || !targetItem || !isShipped(target)) {
          problems.push({ file: path.join(srcDir, rel), message: `导入 "${spec}" 找不到要分发的文件（ui/struct-registry）。` });
          continue;
        }
        if (targetItem !== name) item.registryDependencies.push(`${REGISTRY_NAMESPACE}/${targetItem}`);
        continue;
      }
      const pkgName = packageName(spec);
      if (PEER_PACKAGES.has(pkgName)) continue;
      const version = pkg.dependencies?.[pkgName];
      if (!version) {
        const hint = pkg.devDependencies?.[pkgName] ? "它只在 devDependencies 里，使用方安装时不会装上" : " packages/ui/package.json 里没有它";
        problems.push({ file: path.join(srcDir, rel), message: `导入了 "${pkgName}"，但${hint}。把它加进 dependencies（ui/struct-registry）。` });
        continue;
      }
      item.dependencies.push(`${pkgName}@${version}`);
    }
    for (const asset of assets) {
      if (item.files.some((f) => f.path === asset)) continue;
      item.files.push({ path: asset, type: "registry:file", target: `${INSTALL_DIR}/${asset}`, content: readFileSync(path.join(srcDir, asset), "utf8") });
    }
  }

  for (const item of items.values()) {
    // 组件都依赖样式（token、base.css）
    if (item.type === "registry:ui" || item.type === "registry:block") item.registryDependencies.push(`${REGISTRY_NAMESPACE}/styles`);
    item.dependencies = [...new Set(item.dependencies)].sort();
    item.registryDependencies = [...new Set(item.registryDependencies)].sort();
    if (item.name === "styles") item.description = "token（颜色、圆角、间距、字号、动效）和全局样式（焦点环、选区、等宽字体），所有组件都依赖它。";
    if (!item.description) item.description = item.title;
  }

  // 划分公开 / 私有可见性：AI 组件、blocks、templates 为私有；从公开入口不可达的 lib 也归为私有
  const isDirectlyPrivate = (item: RegistryItem) =>
    item.type === "registry:block" || (item.type === "registry:ui" && privateComponents.has(item.name));

  const publicReachable = new Set<string>();
  const queue: string[] = [];
  for (const item of items.values()) {
    if (
      item.name === "styles" ||
      (item.type === "registry:ui" && !privateComponents.has(item.name)) ||
      (item.type === "registry:lib" && PUBLIC_ENTRY_LIBS.has(item.name))
    ) {
      publicReachable.add(item.name);
      queue.push(item.name);
    }
  }
  while (queue.length) {
    const current = items.get(queue.pop()!);
    if (!current) continue;
    for (const dep of current.registryDependencies) {
      const depName = dep.replace(`${REGISTRY_NAMESPACE}/`, "");
      const depItem = items.get(depName);
      if (!depItem || isDirectlyPrivate(depItem) || publicReachable.has(depName)) continue;
      publicReachable.add(depName);
      queue.push(depName);
    }
  }

  for (const item of items.values()) {
    item.visibility = isDirectlyPrivate(item) || !publicReachable.has(item.name) ? "private" : "public";
  }

  // 校验边界：公开条目不能直接依赖私有条目
  for (const item of items.values()) {
    if (item.visibility !== "public") continue;
    for (const dep of item.registryDependencies) {
      const depName = dep.replace(`${REGISTRY_NAMESPACE}/`, "");
      const depItem = items.get(depName);
      if (depItem?.visibility === "private") {
        const mainFile = item.files[0]?.path ?? item.name;
        problems.push({
          file: path.join(srcDir, mainFile),
          message: `公开条目 "${item.name}" 依赖了私有条目 "${depName}"。公开层不能依赖 AI 组件、block、模板或私有工具（ui/struct-registry）。`,
        });
      }
    }
  }

  return { items: [...items.values()].sort((a, b) => a.name.localeCompare(b.name)), problems };
}
