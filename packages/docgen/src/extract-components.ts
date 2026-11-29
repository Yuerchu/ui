import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import ts from "typescript";
import type { ExportDoc, InheritedGroup, PropDoc } from "./types.ts";

export interface Problem {
  file: string;
  message: string;
}

export interface RawExample {
  name: string;
  description: string;
  code: string;
}

export interface RawComponent {
  slug: string;
  dir: string;
  /** 文件级 @packageDocumentation 注释 */
  summary: string;
  category?: string;
  status?: string;
  exports: ExportDoc[];
  examples: RawExample[];
  guide: string;
}

const PascalCase = /^[A-Z]/;
/** 变体类 prop：组件要把它写到 data-* 属性上，示例要覆盖它的全部取值（DESIGN.md §6.3） */
export const VARIANT_PROPS = new Set(["variant", "size", "tone"]);

function jsDocText(comment: ts.JSDoc["comment"]): string {
  if (!comment) return "";
  return typeof comment === "string" ? comment : comment.map((c) => c.text).join("");
}

function docOf(node: ts.Node) {
  const docs = ts.getJSDocCommentsAndTags(node).filter(ts.isJSDoc);
  const doc = docs.at(-1);
  const tags: Record<string, string> = {};
  for (const tag of doc?.tags ?? []) tags[tag.tagName.text] = jsDocText(tag.comment).trim();
  return { description: jsDocText(doc?.comment).trim(), tags };
}

/** TypeScript 的 fileName 在 Windows 上也是 `/`；path.resolve 是 `\`。 */
function toPosixPath(p: string): string {
  return p.replaceAll("\\", "/");
}

/** 声明来自哪个包：组件库自身返回 null */
export function sourcePackage(fileName: string, uiRoot: string): string | null {
  const file = toPosixPath(fileName);
  const root = toPosixPath(uiRoot);
  if (file.startsWith(root) && !file.includes("node_modules")) return null;
  const parts = file.split("node_modules/");
  const last = parts.at(-1) ?? "";
  if (parts.length === 1) return path.basename(file).startsWith("lib.") ? "DOM" : "其他";
  const segs = last.split("/");
  return segs[0]?.startsWith("@") ? `${segs[0]}/${segs[1]}` : (segs[0] ?? "其他");
}

function literalValues(type: ts.Type): string[] | undefined {
  if (!type.isUnion()) return undefined;
  const values: string[] = [];
  for (const t of type.types) {
    if (t.isStringLiteral()) values.push(t.value);
    else if (t.flags & ts.TypeFlags.Undefined) continue;
    else return undefined;
  }
  return values.length ? values : undefined;
}

function propsOf(checker: ts.TypeChecker, fn: ts.FunctionDeclaration, uiRoot: string, promote: Set<string>) {
  const param = fn.parameters[0];
  const props: PropDoc[] = [];
  const inherited = new Map<string, string[]>();
  if (!param) return { props, inherited: [] as InheritedGroup[] };

  const type = checker.getTypeAtLocation(param);
  for (const symbol of checker.getPropertiesOfType(type)) {
    const decl = symbol.declarations?.[0];
    if (!decl) continue;
    const from = sourcePackage(decl.getSourceFile().fileName, uiRoot);
    if (from && !promote.has(symbol.name)) {
      inherited.set(from, [...(inherited.get(from) ?? []), symbol.name]);
      continue;
    }
    const propType = checker.getTypeOfSymbolAtLocation(symbol, decl);
    const tags = Object.fromEntries(symbol.getJsDocTags(checker).map((t) => [t.name, ts.displayPartsToString(t.text).trim()]));
    props.push({
      name: symbol.name,
      // 自己声明的 prop 直接用源码里写的类型（保留 ReactNode 这类别名）；继承来的才让编译器展开
      type: !from && ts.isPropertySignature(decl) && decl.type ? decl.type.getText() : checker.typeToString(checker.getNonNullableType(propType)),
      values: literalValues(propType),
      required: !(symbol.flags & ts.SymbolFlags.Optional),
      description: ts.displayPartsToString(symbol.getDocumentationComment(checker)).trim(),
      default: tags.default,
      from: from ?? undefined,
    });
  }
  return {
    props,
    inherited: [...inherited].map(([from, names]) => ({ from, names: names.sort() })).sort((a, b) => a.from.localeCompare(b.from)),
  };
}

/** 文件开头带 @packageDocumentation 的 JSDoc：组件的简介、分类和状态 */
function packageDoc(text: string) {
  const block = /\/\*\*([\s\S]*?)\*\//g;
  for (const match of text.matchAll(block)) {
    const body = (match[1] ?? "").split("\n").map((l) => l.replace(/^\s*\* ?/, "")).join("\n");
    if (!body.includes("@packageDocumentation")) continue;
    const tag = (name: string) => new RegExp(`@${name}\\s+(.+)`).exec(body)?.[1]?.trim();
    return { summary: body.split(/\n\s*@/)[0]?.trim().replace(/\n/g, "") ?? "", category: tag("category"), status: tag("status") };
  }
  return undefined;
}

function exportedFunctions(sf: ts.SourceFile) {
  return sf.statements.filter(
    (s): s is ts.FunctionDeclaration & { name: ts.Identifier } =>
      ts.isFunctionDeclaration(s) && !!s.name && PascalCase.test(s.name.text) && !!s.modifiers?.some((m) => m.kind === ts.SyntaxKind.ExportKeyword),
  );
}

/** 提取组件（src/components）、block（src/blocks）或模板（src/templates）：三者文件结构一样，文档数据的形状也一样 */
export function extractComponents(uiRoot: string, kind: "components" | "blocks" | "templates" = "components"): { components: RawComponent[]; problems: Problem[] } {
  const componentsDir = path.join(uiRoot, "src", kind);
  if (!existsSync(componentsDir)) return { components: [], problems: [] };
  const slugs = readdirSync(componentsDir, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name).sort();
  const files = slugs.map((s) => path.join(componentsDir, s, `${s}.tsx`)).filter(existsSync);

  const configPath = path.join(uiRoot, "tsconfig.json");
  const config = ts.getParsedCommandLineOfConfigFile(configPath, {}, { ...ts.sys, onUnRecoverableConfigFileDiagnostic: () => {} });
  const program = ts.createProgram(files, config?.options ?? {});
  const checker = program.getTypeChecker();

  const problems: Problem[] = [];
  const components: RawComponent[] = [];

  for (const slug of slugs) {
    const dir = path.join(componentsDir, slug);
    const file = path.join(dir, `${slug}.tsx`);
    const sf = program.getSourceFile(file);
    if (!sf) continue;

    const exports: ExportDoc[] = exportedFunctions(sf).map((fn) => {
      const { description, tags } = docOf(fn);
      // @promote isPending, onPress：把常用的继承 prop 提到主表格
      const promote = new Set((tags.promote ?? "").split(/[,\s]+/).filter(Boolean));
      const { props, inherited } = propsOf(checker, fn, uiRoot, promote);
      for (const name of promote) {
        if (!props.some((p) => p.name === name)) problems.push({ file, message: `${fn.name.text} 的 @promote 里写了「${name}」，但 props 里没有这个字段。` });
      }
      if (!description) problems.push({ file, message: `导出的组件 ${fn.name.text} 没有 TSDoc 说明。（ui/props-tsdoc）` });
      for (const p of props) {
        if (!p.description) problems.push({ file, message: `${fn.name.text} 的 prop「${p.name}」没有 TSDoc 说明。（ui/props-tsdoc）` });
      }
      return { name: fn.name.text, description, category: tags.category, status: tags.status, props, inherited };
    });

    const examplesFile = path.join(dir, `${slug}.examples.tsx`);
    const examples: RawComponent["examples"] = [];
    if (existsSync(examplesFile)) {
      const text = readFileSync(examplesFile, "utf8");
      const esf = ts.createSourceFile(examplesFile, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
      for (const fn of exportedFunctions(esf)) {
        examples.push({ name: fn.name.text, description: docOf(fn).description, code: text.slice(fn.getStart(esf), fn.end) });
      }
    }

    // ui/struct-examples-cover-variants：示例要覆盖变体类 prop 的每个取值（截图测试要用）
    const exampleText = examples.map((e) => e.code).join("\n");
    for (const ex of exports) {
      for (const p of ex.props) {
        if (!VARIANT_PROPS.has(p.name) || !p.values) continue;
        const missing = p.values.filter((v) => !exampleText.includes(`${p.name}="${v}"`));
        if (missing.length) {
          problems.push({
            file: examplesFile,
            message: `示例没有覆盖 ${ex.name} 的 ${p.name}：${missing.map((v) => `"${v}"`).join("、")}。每个取值都要在示例里显式写出（${p.name}="…"），截图测试依赖它。（ui/struct-examples-cover-variants）`,
          });
        }
      }
    }

    const pkg = packageDoc(sf.text);
    if (!pkg) problems.push({ file, message: "文件开头缺少带 @packageDocumentation 的 JSDoc（组件简介、@category、@status）。（ui/props-tsdoc）" });

    const guideFile = path.join(dir, `${slug}.md`);
    components.push({
      slug,
      dir,
      summary: pkg?.summary ?? "",
      category: pkg?.category,
      status: pkg?.status,
      exports,
      examples,
      guide: existsSync(guideFile) ? readFileSync(guideFile, "utf8") : "",
    });
  }
  return { components, problems };
}
