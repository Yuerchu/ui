/*
 * 文件图标精简版（Web 场景）收录哪些。按扩展名、文件名、文件夹名列出，生成脚本取它们对应的图标；
 * 映射表里凡是指向这些图标的条目都会保留（例如 javascript 图标对应的 js、mjs、cjs 都能识别）。
 * 加了条目后运行 pnpm file-icons 重新生成。
 */

/** 扩展名（不带点；多段的写全，例如 d.ts、spec.ts） */
export const LITE_EXTENSIONS = [
  // 前端
  "ts", "tsx", "js", "jsx", "mjs", "cjs", "d.ts", "spec.ts", "test.ts", "spec.tsx", "test.tsx", "stories.tsx",
  "json", "jsonc", "md", "mdx", "css", "scss", "sass", "less", "html", "vue", "svelte", "astro", "graphql", "wasm", "js.map", "css.map",
  // 后端、脚本
  "py", "ipynb", "go", "rs", "java", "kt", "swift", "c", "h", "cpp", "hpp", "cs", "rb", "php", "lua", "dart", "r",
  "sh", "ps1", "bat", "sql", "db", "sqlite", "prisma", "proto", "tf",
  // 配置、数据
  "yaml", "yml", "toml", "ini", "env", "xml", "csv", "lock", "log", "diff", "pem", "key", "crt",
  // 办公文档
  "pdf", "txt", "doc", "docx", "xls", "xlsx", "ppt", "pptx", "epub",
  // 图片、设计
  "svg", "png", "jpg", "jpeg", "gif", "webp", "avif", "ico", "psd", "ai", "fig", "sketch",
  // 音视频、字体
  "mp4", "mov", "webm", "mkv", "mp3", "wav", "flac", "ogg", "ttf", "otf", "woff", "woff2",
  // 压缩包、安装包
  "zip", "tar", "gz", "rar", "7z", "exe", "dmg", "apk", "iso",
];

/** 特殊文件名（和 material-icon-theme 里的写法一致，多数是小写，少数大写如 CLAUDE.md；带路径的写成 .github/funding.yml）。
 *  .env 这类靠扩展名就能识别的不用列 */
export const LITE_FILE_NAMES = [
  "package.json", "package-lock.json", "pnpm-lock.yaml", "pnpm-workspace.yaml", "yarn.lock", "bun.lock",
  "tsconfig.json", "jsconfig.json", "readme.md", "license", "license.md", "changelog.md", "contributing.md",
  "agents.md", "CLAUDE.md", ".gitignore", ".gitattributes", ".editorconfig", ".npmrc", ".nvmrc",
  ".env.example", "dockerfile", "docker-compose.yml", "compose.yaml", "makefile",
  "next.config.ts", "next.config.js", "next.config.mjs", "vite.config.ts", "vitest.config.ts",
  "tailwind.config.ts", "postcss.config.mjs", "eslint.config.js", "eslint.config.mjs", ".prettierrc",
  "prettier.config.js", "turbo.json", "vercel.json", "biome.json", "go.mod",
  "requirements.txt", "pyproject.toml", "favicon.ico", "robots.txt", "playwright.config.ts", "lefthook.yml",
];

/** 文件夹名（小写，只写基本名：src 也会匹配 .src、_src、-src、__src__） */
export const LITE_FOLDER_NAMES = [
  "src", "app", "lib", "components", "public", "assets", "images", "styles", "test", "e2e", "docs",
  "scripts", "config", "utils", "hooks", "api", "pages", "node_modules", "dist", "build", "github",
  "vscode", "git", "packages", "types", "i18n", "server", "client", "database", "migrations", "prisma",
  "fonts", "icons", "layout", "routes", "store", "middleware", "templates", "temp", "logs",
];
