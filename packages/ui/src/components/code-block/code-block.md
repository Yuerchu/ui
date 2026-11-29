## 何时使用

- 用于展示安装命令、配置文件或示例代码等需要支持复制的代码片段。
- 语法高亮应在服务端完成，避免将 Shiki 打包进客户端脚本：

  ```tsx
  // 服务端组件
  import { highlight } from "@yuerchu/ui/lib/highlight";
  import { CodeBlock } from "@yuerchu/ui/components/code-block/code-block";

  export default async function Page() {
    const code = `pnpm add @yuerchu/ui`;
    return <CodeBlock code={code} html={await highlight(code, "bash")} />;
  }
  ```

- 传入 `filename` 时，顶部栏会显示对应的文件图标与文件名。文件图标跟随外层的 FileIconProvider 风格配置，未提供时使用通用文件图标。

## 何时不用

- 只需要在正文句子里标记函数名、属性名等简短代码时，使用 `<code>`。
- 只需要展示快捷键按键时，使用 Kbd。
- 需要用户直接编辑代码时，请使用代码编辑器，CodeBlock 仅用于只读展示。

## 键盘

- 按 `Tab` 可聚焦代码滚动区域（内容超出宽度时可用方向键横向滚动），再次按 `Tab` 移动到复制按钮。
- 聚焦复制按钮后，按 `Enter` 或空格触发复制。

## 无障碍

- 代码区域为可聚焦的 `role="region"`，可访问名称依次取 `aria-label`、`filename` 或默认的“代码”。
- 复制按钮的可访问名称始终保持为“复制代码”，不会随复制结果改变；复制结果（例如“已复制到剪贴板”或“复制失败，请手动选择文字复制”）通过 `aria-live` 区域播报。
- 复制功能基于 `lib/copy` 实现，在 HTTPS 与 localhost 下优先使用 `navigator.clipboard`，受限环境（如局域网 IP 访问的开发服务器）会回退到 `document.execCommand("copy")`，失败时按钮切换为错误状态并立即播报“复制失败，请手动选择文字复制”。
- 传入的 `html` 会直接注入页面渲染，请确保仅传入 `highlight()` 生成的结果，切勿传入未经处理的用户输入。
- 语法高亮默认使用 Shiki 的 `github-light-high-contrast` 与 `github-dark-high-contrast` 主题，随 `color-scheme` 自动切换以保证 4.5 以上对比度；高对比度模式下会统一跟随系统文字颜色。

## 动效

- 标准模式下，点击复制后按钮图标会在 `--dur-fast` 内通过透明度与缩放（`--enter-scale`）切换为成功或错误提示，1.6 秒后自动恢复。
- 开启减弱动效后，`--enter-scale` 重置为 `1`，切换过程仅保留透明度过渡而不再缩放。
