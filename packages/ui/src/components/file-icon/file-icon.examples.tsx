"use client";

import { lazyFileIcons } from "../../lib/file-icons/lazy";
import { liteFileIcons } from "../../lib/file-icons/lite";
import { FileIcon, FileIconProvider } from "./file-icon";

const FILES = ["package.json", "tsconfig.json", "README.md", ".gitignore", "Dockerfile", "page.tsx", "utils.ts", "styles.css", "report.pdf", "photo.png", "data.xlsx", "archive.zip"];
const FOLDERS = ["src", "components", "public", ".github", "node_modules", "my-stuff"];

/**
 * 使用精简版图标集展示常见目录与文件类型，未收录的名称回退为通用图标。
 */
export function Common() {
  return (
    <FileIconProvider set={liteFileIcons}>
      <div>
      {FOLDERS.map((name) => (
        <span key={name}>
          <FileIcon name={name} type="folder" /> {name}/
        </span>
      ))}
      {FILES.map((name) => (
        <span key={name}>
          <FileIcon name={name} /> {name}
        </span>
      ))}
      </div>
    </FileIconProvider>
  );
}

/**
 * 展示文件夹展开状态及带路径的精确文件名匹配效果。
 */
export function FoldersAndPaths() {
  return (
    <FileIconProvider set={liteFileIcons}>
      <div>
      <span>
        <FileIcon name="src" type="folder" isOpen /> src/（展开）
      </span>
      <span>
        <FileIcon name=".github/FUNDING.yml" /> .github/FUNDING.yml
      </span>
      <span>
        <FileIcon name="FUNDING.yml" /> FUNDING.yml
      </span>
      </div>
    </FileIconProvider>
  );
}

/**
 * 深色品牌图标在亮色背景下自动切换为亮色专用版本。
 */
export function LightVariants() {
  return (
    <FileIconProvider set={liteFileIcons}>
      <div>
      <span>
        <FileIcon name="next.config.ts" /> next.config.ts
      </span>
      <span>
        <FileIcon name="vercel.json" /> vercel.json
      </span>
      <span>
        <FileIcon name="turbo.json" /> turbo.json
      </span>
      </div>
    </FileIconProvider>
  );
}

/**
 * 展示 `sm`、`md` 与 `lg` 三种图标尺寸。
 */
export function Sizes() {
  return (
    <FileIconProvider set={liteFileIcons}>
      <div>
      <FileIcon name="index.ts" size="sm" />
      <FileIcon name="index.ts" size="md" />
      <FileIcon name="index.ts" size="lg" />
      </div>
    </FileIconProvider>
  );
}

/**
 * 使用按需加载图标集（`lazyFileIcons`），仅在图标首次渲染时动态加载精简版之外的 SVG 资源。
 */
export function Lazy() {
  return (
    <FileIconProvider set={lazyFileIcons}>
      <div>
        {["build.zig", "flake.nix", "mix.exs", "main.odin", "Justfile", "schema.graphql"].map((name) => (
          <span key={name}>
            <FileIcon name={name} /> {name}
          </span>
        ))}
      </div>
    </FileIconProvider>
  );
}

/**
 * 未包裹 `FileIconProvider` 时仅渲染通用的文件与文件夹图标。
 */
export function WithoutProvider() {
  return (
    <div>
      <span>
        <FileIcon name="src" type="folder" /> src/
      </span>
      <span>
        <FileIcon name="package.json" /> package.json
      </span>
    </div>
  );
}
