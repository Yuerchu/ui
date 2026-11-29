"use client";

import type { Ref } from "react";
import { useFocusRing } from "react-aria";
import { CopyButton } from "../copy-button/copy-button";
import { FileIcon } from "../file-icon/file-icon";
import { useStrings } from "../../lib/i18n";
import { codeBlockStrings } from "./code-block.strings";
import "./code-block.css";

/**
 * 展示只读代码片段并内置一键复制按钮，语法高亮建议通过 `@yuerchu/ui/lib/highlight` 的 `highlight()` 在服务端预先生成。
 *
 * @packageDocumentation
 * @category 展示
 * @status 实验中
 */

export interface CodeBlockProps {
  /** 原始代码文本，既用于复制按钮写入剪贴板，也在未传入 `html` 时直接展示。 */
  code: string;
  /** 由 `highlight()` 生成的高亮 HTML，请勿传入未经处理的用户输入。 */
  html?: string;
  /** 显示在顶部栏的文件名，例如 `app/layout.tsx`。 */
  filename?: string;
  /** 代码区域的可访问名称，默认依次回退为 `filename` 与“代码”。 */
  "aria-label"?: string;
  /** 自定义类名。 */
  className?: string;
  /** 根元素的 DOM 引用。 */
  ref?: Ref<HTMLDivElement>;
}

/**
 * 可聚焦的代码展示块，支持键盘横向滚动与 1.6 秒状态自动恢复的复制反馈。
 */
export function CodeBlock({ code, html, filename, "aria-label": ariaLabel, className, ref }: CodeBlockProps) {
  const t = useStrings(codeBlockStrings);
  // 代码区域是普通 div：用 React Aria 的 useFocusRing 加上 data-focus-visible，和其他组件的焦点环规则一致
  const { focusProps, isFocusVisible } = useFocusRing();

  return (
    <div ref={ref} className={className ? `ui-code-block ${className}` : "ui-code-block"} data-has-filename={filename ? true : undefined}>
      {filename ? (
        <div className="ui-code-block__filename">
          <FileIcon name={filename} size="sm" />
          <span className="ui-code-block__filename-text">{filename}</span>
        </div>
      ) : null}
      {/* 横向滚动的区域要能用键盘聚焦，否则键盘用户看不到超出的部分 */}
      <div
        {...focusProps}
        className="ui-code-block__code"
        role="region"
        aria-label={ariaLabel ?? filename ?? t.label}
        tabIndex={0}
        data-focus-visible={isFocusVisible || undefined}
        {...(html
          ? { dangerouslySetInnerHTML: { __html: html } }
          : {
              children: (
                <pre>
                  <code>{code}</code>
                </pre>
              ),
            })}
      />
      {/* DOM 里放在代码后面（Tab 先到代码区域），视觉上在右上角：有文件名时和文件名居中对齐，没有时和第一行代码居中对齐 */}
      <div className="ui-code-block__actions">
        <CopyButton className="ui-code-block__copy" value={code} label={t.copy} copiedMessage={t.copied} iconOnly variant="ghost" />
      </div>
    </div>
  );
}
