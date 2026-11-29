"use client";

import { CodeBlock } from "./code-block";

const SNIPPET = `import { UIProvider } from "@yuerchu/ui/lib/ui-provider";

export default function RootLayout({ children }) {
  return (
    <html lang="zh-CN">
      <body>
        <UIProvider>{children}</UIProvider>
      </body>
    </html>
  );
}`;

/**
 * 带文件名栏的基础用法：未传入 `html` 时展示纯文本代码，服务端高亮用法可参考上方文档示例。
 */
export function WithFilename() {
  // 示例源码里的注释也要在暗色下看得清（axe 检查对比度，曾经因为注释颜色太浅失败）
  return <CodeBlock filename="app/layout.tsx" code={SNIPPET} />;
}

/**
 * 很长的一行：代码区域横向滚动，可以用 Tab 聚焦后用方向键滚动。
 */
export function LongLine() {
  return (
    <CodeBlock
      aria-label="安装命令"
      code="pnpm add @yuerchu/ui react-aria-components @fontsource-variable/noto-sans-sc @fontsource/maple-mono shiki"
    />
  );
}
