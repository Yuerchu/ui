/*
 * 按需加载（Web，覆盖全部类型）：只打包映射表，图标在第一次显示时才下载；下载完成前显示默认的文件 / 文件夹图标。
 *
 * 自动生成，不要手改：pnpm file-icons（packages/docgen/src/file-icons.ts）。
 * 图标来自 material-icon-theme@5.41.0（https://github.com/material-extensions/vscode-material-icon-theme），许可证如下：
 *
 * The MIT License (MIT)
 * Copyright (c) 2025 Material Extensions
 *
 * Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:
 *
 * The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.
 *
 * THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
 *
 * 部分图标是第三方的商标（Docker、Python、Next.js 等），只用来表示文件类型。
 */
/* @registry-include ./icons/*.ts */
import type { FileIconSet } from "./resolve";
import { fullFileIconMap } from "./map-full";
import i_file from "./icons/file";
import i_folder from "./icons/folder";
import i_folder_open from "./icons/folder-open";

export const lazyFileIcons: FileIconSet = {
  map: fullFileIconMap,
  icons: {
    "file": i_file,
    "folder": i_folder,
    "folder-open": i_folder_open,
  },
  // 模板字符串里的路径让打包工具把每个图标拆成单独的文件，显示到哪个才下载哪个
  load: (icon) => import(`./icons/${icon}.ts`).then((m: { default: string }) => m.default),
};
