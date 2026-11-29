/*
 * 从 material-icon-theme 生成文件图标（packages/ui/src/lib/file-icons/）。
 *
 *   node packages/docgen/src/file-icons.ts            重新生成
 *   node packages/docgen/src/file-icons.ts --check    只检查生成的文件是不是最新的（docgen --check 也会调用）
 *
 * 生成的内容：
 *   icons/<图标名>.ts   每个图标一个文件（SVG 字符串）。全量 / 按需加载用全部，精简版只用一部分
 *   map-full.ts         全量映射表（扩展名、文件名、文件夹名 → 图标名）
 *   lite.ts             精简版：精简映射表 + 静态导入这些图标
 *   full.ts             完整版：全量映射表 + 静态导入全部图标
 *   lazy.ts             按需加载：全量映射表 + 显示时才 import() 对应的图标
 *
 * 映射表做了压缩：文件夹名只存基本名（src，不存 .src、_src、-src、__src__），展开状态只存图标名，
 * 加 "-open" 由 resolve.ts 推出来。这两条规则在生成时校验，上游改了规则会直接报错。
 */
import { createRequire } from "node:module";
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { optimize } from "svgo";
import { LITE_EXTENSIONS, LITE_FILE_NAMES, LITE_FOLDER_NAMES } from "./file-icons.config.ts";

const require = createRequire(import.meta.url);
const SOURCE_DIR = path.dirname(require.resolve("material-icon-theme/package.json"));
const SOURCE_VERSION = (JSON.parse(readFileSync(path.join(SOURCE_DIR, "package.json"), "utf8")) as { version: string }).version;
const OUT_DIR = path.resolve(import.meta.dirname, "../../ui/src/lib/file-icons");

type Table = Record<string, string>;
interface Manifest {
  file: string;
  folder: string;
  folderExpanded: string;
  fileExtensions: Table;
  fileNames: Table;
  folderNames: Table;
  folderNamesExpanded: Table;
  light: { fileExtensions?: Table; fileNames?: Table; folderNames?: Table; folderNamesExpanded?: Table };
  iconDefinitions: Record<string, { iconPath: string }>;
}

/** 生成到 packages/ui 里的映射表结构，和 resolve.ts 的 FileIconMap 一致 */
interface FileIconMap {
  file: string;
  folder: string;
  extensions: Table;
  fileNames: Table;
  folders: Table;
  light: { extensions: Table; fileNames: Table; folders: Table };
}

/** 展开的文件夹图标名：folder-src → folder-src-open；folder-cursor_light → folder-cursor-open_light */
export function openOf(icon: string) {
  return icon.endsWith("_light") ? `${icon.slice(0, -"_light".length)}-open_light` : `${icon}-open`;
}

/** 文件夹名的基本名：.src / _src / -src / __src__ → src */
export function folderBase(name: string) {
  const dunder = /^__(.+)__$/.exec(name);
  if (dunder) return dunder[1]!;
  return /^[._-]/.test(name) ? name.slice(1) : name;
}

/** 文件夹名表压缩成基本名表；同一个基本名指向不同图标、或者展开状态不是 "-open" 时报错 */
function compressFolders(names: Table, expanded: Table, problems: string[]): Table {
  const out: Table = Object.create(null) as Table;
  for (const [name, icon] of Object.entries(names)) {
    const base = folderBase(name);
    if (Object.hasOwn(out, base) && out[base] !== icon) problems.push(`文件夹 "${name}" 和 "${base}" 指向不同的图标，基本名压缩不成立`);
    out[base] = icon;
    if (Object.hasOwn(expanded, name) && expanded[name] !== openOf(icon)) {
      problems.push(`文件夹 "${name}" 展开后是 ${expanded[name]}，不是 ${openOf(icon)}`);
    }
  }
  return out;
}

function sortTable(t: Table): Table {
  return Object.fromEntries(Object.entries(t).sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)));
}

function pick(t: Table, keep: Set<string>): Table {
  return sortTable(Object.fromEntries(Object.entries(t).filter(([, icon]) => keep.has(icon))));
}

/** SVG 压缩；剩下的 id 加上 __UID__ 前缀，渲染时换成每个实例自己的 id，同一个图标出现多次也不冲突 */
function optimizeSvg(svg: string) {
  return optimize(svg, {
    multipass: true,
    plugins: [
      // svgo 4 的默认预设已经不删 viewBox
      "preset-default",
      "removeDimensions",
      "removeXMLNS",
      { name: "prefixIds", params: { prefix: "__UID__", delim: "-" } },
    ],
  }).data;
}

const LICENSE = readFileSync(path.join(SOURCE_DIR, "LICENSE"), "utf8").trim();
/** 文件头：第一行是这个文件的用途（registry 条目的说明取它），然后是来源和许可证 */
const header = (doc: string) => `/*
 * ${doc}
 *
 * 自动生成，不要手改：pnpm file-icons（packages/docgen/src/file-icons.ts）。
 * 图标来自 material-icon-theme@${SOURCE_VERSION}（https://github.com/material-extensions/vscode-material-icon-theme），许可证如下：
 *
${LICENSE.split("\n")
  .map((l) => ` * ${l}`.trimEnd())
  .join("\n")}
 *
 * 部分图标是第三方的商标（Docker、Python、Next.js 等），只用来表示文件类型。
 */
`;

function mapSource(name: string, doc: string, map: FileIconMap) {
  return `${header(doc)}import type { FileIconMap } from "./resolve";

export const ${name}: FileIconMap = ${JSON.stringify(map)};
`;
}

function importName(icon: string) {
  return `i_${icon.replace(/[^A-Za-z0-9]/g, "_")}`;
}

function setSource(opts: { doc: string; exportName: string; mapImport: string; mapName: string; icons: string[]; lazy?: boolean; defaults?: string[] }) {
  const statics = opts.lazy ? (opts.defaults ?? []) : opts.icons;
  const imports = statics.map((icon) => `import ${importName(icon)} from "./icons/${icon}";`).join("\n");
  const table = statics.map((icon) => `    ${JSON.stringify(icon)}: ${importName(icon)},`).join("\n");
  const load = opts.lazy
    ? `\n  // 模板字符串里的路径让打包工具把每个图标拆成单独的文件，显示到哪个才下载哪个\n  load: (icon) => import(\`./icons/\${icon}.ts\`).then((m: { default: string }) => m.default),`
    : "";
  return `${header(opts.doc)}${opts.lazy ? "/* @registry-include ./icons/*.ts */\n" : ""}import type { FileIconSet } from "./resolve";
${opts.mapImport}
${imports}

export const ${opts.exportName}: FileIconSet = {
  map: ${opts.mapName},
  icons: {
${table}
  },${load}
};
`;
}

/** 生成全部文件；check 为 true 时不写，只返回和磁盘上不一样的地方 */
export function generateFileIcons({ check = false } = {}): string[] {
  const problems: string[] = [];
  const m = JSON.parse(readFileSync(path.join(SOURCE_DIR, "dist/material-icons.json"), "utf8")) as Manifest;
  const light = m.light;

  const full: FileIconMap = {
    file: m.file,
    folder: m.folder,
    extensions: sortTable(m.fileExtensions),
    fileNames: sortTable(m.fileNames),
    folders: sortTable(compressFolders(m.folderNames, m.folderNamesExpanded, problems)),
    light: {
      extensions: sortTable(light.fileExtensions ?? {}),
      fileNames: sortTable(light.fileNames ?? {}),
      folders: sortTable(compressFolders(light.folderNames ?? {}, light.folderNamesExpanded ?? {}, problems)),
    },
  };
  if (m.folderExpanded !== openOf(m.folder)) problems.push(`默认展开文件夹是 ${m.folderExpanded}，不是 ${openOf(m.folder)}`);

  // 全量用到的图标：所有映射的值，加上文件夹的展开版本
  const folderIcons = [...Object.values(full.folders), ...Object.values(full.light.folders), m.folder];
  const allIcons = new Set([
    m.file,
    ...Object.values(full.extensions),
    ...Object.values(full.fileNames),
    ...Object.values(full.light.extensions),
    ...Object.values(full.light.fileNames),
    ...folderIcons,
    ...folderIcons.map(openOf),
  ]);

  // 精简版：配置里列出的条目对应的图标（含亮色版本、展开版本）
  const liteIcons = new Set<string>([m.file, m.folder, openOf(m.folder)]);
  const want = (table: Table, keys: string[], what: string) => {
    for (const key of keys) {
      if (Object.hasOwn(table, key)) liteIcons.add(table[key]!);
      else if (table === full.extensions || table === full.fileNames || table === full.folders) problems.push(`精简版配置里的${what} "${key}" 在 material-icon-theme 里没有对应图标`);
    }
  };
  want(full.extensions, LITE_EXTENSIONS, "扩展名");
  want(full.fileNames, LITE_FILE_NAMES, "文件名");
  want(full.folders, LITE_FOLDER_NAMES, "文件夹");
  want(full.light.extensions, LITE_EXTENSIONS, "");
  want(full.light.fileNames, LITE_FILE_NAMES, "");
  want(full.light.folders, LITE_FOLDER_NAMES, "");
  for (const icon of [...liteIcons]) if (icon.startsWith("folder")) liteIcons.add(openOf(icon));

  const lite: FileIconMap = {
    file: m.file,
    folder: m.folder,
    extensions: pick(full.extensions, liteIcons),
    fileNames: pick(full.fileNames, liteIcons),
    folders: pick(full.folders, liteIcons),
    light: {
      extensions: pick(full.light.extensions, liteIcons),
      fileNames: pick(full.light.fileNames, liteIcons),
      folders: pick(full.light.folders, liteIcons),
    },
  };

  // 输出
  const files = new Map<string, string>();
  for (const icon of [...allIcons].sort()) {
    const def = m.iconDefinitions[icon];
    if (!/^[a-z0-9_-]+$/i.test(icon)) {
      problems.push(`图标名 "${icon}" 不能直接当文件名`);
      continue;
    }
    if (!def) {
      problems.push(`映射里用到了图标 "${icon}"，但 material-icon-theme 没有定义它`);
      continue;
    }
    const svg = optimizeSvg(readFileSync(path.join(SOURCE_DIR, "dist", def.iconPath), "utf8"));
    files.set(`icons/${icon}.ts`, `// material-icon-theme@${SOURCE_VERSION}（MIT），见 map-full.ts 文件头。自动生成，不要手改。\nconst svg = ${JSON.stringify(svg)};\nexport default svg;\n`);
  }
  const sorted = (s: Set<string>) => [...s].filter((i) => allIcons.has(i)).sort();
  files.set("map-full.ts", mapSource("fullFileIconMap", "全量映射表：material-icon-theme 能识别的全部扩展名、文件名、文件夹名。", full));
  files.set(
    "lite.ts",
    setSource({
      doc: "精简版（Web）：常见的前端、后端、办公、媒体文件和文件夹，图标随页面一起打包。在 file-icons.config.ts 里增减。",
      exportName: "liteFileIcons",
      mapImport: `\nconst liteMap = ${JSON.stringify(lite)} satisfies import("./resolve").FileIconMap;\n`,
      mapName: "liteMap",
      icons: sorted(liteIcons),
    }),
  );
  files.set(
    "full.ts",
    setSource({
      doc: "完整版（Electron、Tauri 等桌面应用）：全部图标随页面一起打包，离线可用，体积约 1 MB。",
      exportName: "fullFileIcons",
      mapImport: 'import { fullFileIconMap } from "./map-full";',
      mapName: "fullFileIconMap",
      icons: sorted(allIcons),
    }),
  );
  files.set(
    "lazy.ts",
    setSource({
      doc: "按需加载（Web，覆盖全部类型）：只打包映射表，图标在第一次显示时才下载；下载完成前显示默认的文件 / 文件夹图标。",
      exportName: "lazyFileIcons",
      mapImport: 'import { fullFileIconMap } from "./map-full";',
      mapName: "fullFileIconMap",
      icons: sorted(allIcons),
      lazy: true,
      defaults: [m.file, m.folder, openOf(m.folder)],
    }),
  );

  if (problems.length) return problems;

  // 和磁盘比较 / 写入；多出来的旧图标文件删掉
  const existingIcons = existsSync(path.join(OUT_DIR, "icons")) ? readdirSync(path.join(OUT_DIR, "icons")).map((f) => `icons/${f}`) : [];
  const stale = existingIcons.filter((f) => !files.has(f));
  const changed = [...files].filter(([rel, content]) => {
    const p = path.join(OUT_DIR, rel);
    return !existsSync(p) || readFileSync(p, "utf8").replace(/\r\n/g, "\n") !== content;
  });
  if (check) {
    return [...changed.map(([rel]) => `${rel} 不是最新的`), ...stale.map((rel) => `${rel} 已经不用了`)]
      .slice(0, 5)
      .map((msg) => `文件图标：${msg}。运行 pnpm file-icons 重新生成（material-icon-theme@${SOURCE_VERSION}）。`);
  }
  mkdirSync(path.join(OUT_DIR, "icons"), { recursive: true });
  for (const rel of stale) rmSync(path.join(OUT_DIR, rel));
  for (const [rel, content] of changed) writeFileSync(path.join(OUT_DIR, rel), content);
  console.log(
    `文件图标：material-icon-theme@${SOURCE_VERSION}，全部 ${allIcons.size} 个，精简版 ${liteIcons.size} 个；写入 ${changed.length} 个文件，删除 ${stale.length} 个。`,
  );
  return [];
}

if (import.meta.filename === process.argv[1]) {
  const problems = generateFileIcons({ check: process.argv.includes("--check") });
  for (const p of problems) console.error(`✖ ${p}`);
  process.exit(problems.length ? 1 : 0);
}
