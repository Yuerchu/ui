"use client";

import type { ReactNode } from "react";
import { useLayoutEffect, useMemo, useRef, useState } from "react";
import { useFocusRing, VisuallyHidden } from "react-aria";
import type { Components, ExtraProps } from "react-markdown";
import ReactMarkdown from "react-markdown";
import { useStrings } from "../../lib/i18n";
import { CheckIcon } from "../../lib/icons";
import { baseMarkdownRemarkPlugins } from "../../lib/markdown-plugins";
import { CodeBlock } from "../code-block/code-block";
import { Link } from "../link/link";
import { Reveal } from "../reveal/reveal";
import { Skeleton } from "../skeleton/skeleton";
import { markdownStrings } from "./markdown.strings";
import "./markdown.css";

/**
 * 渲染支持 GitHub 扩展语法（表格、删除线、任务列表、自动链接）的 Markdown 正文，代码块使用 CodeBlock、链接使用 Link，并自动过滤不安全协议链接。
 *
 * @packageDocumentation
 * @category 展示
 * @status 实验中
 */

export interface MarkdownProps {
  /** Markdown 文本内容。 */
  children: string;
  /**
   * 是否处于流式生成中；开启后会暂缓显示末尾不完整标记并补全最后一段中未闭合的行内加粗、行内代码与链接。
   * @default false
   */
  isStreaming?: boolean;
  /**
   * `#` 映射的起始 HTML 标题层级（视觉样式仍按 Markdown 原生级别渲染，避免对话或卡片内出现页面级 `h1`）。
   * @default 3
   */
  headingLevel?: 1 | 2 | 3 | 4 | 5 | 6;
  /** 为渲染出的标题生成 `id` 属性；传入后可与 `TableOfContents` 配合实现页内目录定位。 */
  getHeadingId?: (text: string, depth: number) => string | undefined;
  /** 自定义代码块渲染器（可用于接入服务端语法高亮）；未传入时默认使用 CodeBlock。`ariaLabel` 为当前文档内去重后的默认区域名称。 */
  renderCode?: (code: string, language: string | undefined, ariaLabel?: string) => ReactNode;
  /** 自定义引用角标渲染函数；传入后正文中的 `[1]`、`[2]` 等引用编号（链接与代码内除外）会交由其渲染。 */
  renderCitation?: (index: number) => ReactNode;
  /**
   * 正文是否处于加载态；传入后会外包 Reveal 在骨架占位与正文间过渡，建议始终传入布尔值以避免加载切换时重新挂载。
   */
  isLoading?: boolean;
  /** 预计内容字数（如“约 3000 字”），用于结合容器宽度估算骨架占位行数；未传入时默认绘制 3 行。 */
  estimatedLength?: number;
  /**
   * 加载态供读屏播报的提示文案。
   * @default "正在加载正文"（英文界面 "Loading content"）
   */
  loadingLabel?: string;
  /** 自定义根元素类名。 */
  className?: string;
}

type HastNode = { type: string; value?: string; tagName?: string; properties?: Record<string, unknown>; children?: HastNode[] };

function textOf(node: HastNode | undefined): string {
  if (!node) return "";
  if (node.type === "text") return node.value ?? "";
  return (node.children ?? []).map(textOf).join("");
}

/**
 * 在流式生成期间仅对最后一段补全未闭合的行内反引号、加粗、删除线与半截链接，并暂缓输出仅含块级标记的末尾行；
 * 单个星号因无法区分斜体与“2 * 3”乘法表达式而保持原样。
 */
export function completePartialMarkdown(text: string): string {
  const fences = text.match(/^ {0,3}(```|~~~)/gm)?.length ?? 0;
  // 在没闭合的代码块里：只去掉结尾的换行（否则代码块底部先多出一个空行，下一个字到了又消失）
  if (fences % 2 === 1) return text.replace(/\n$/, "");
  // 最后一行只有标记（"#"、"-"、"1."、反引号）时先不显示：否则会闪出一个空标题、空列表项
  text = text.replace(/(^|\n)[ \t]*(#{1,6}|[-*+]|\d+[.)]|`{1,3})[ \t]*$/, "$1");
  const cut = text.lastIndexOf("\n\n");
  const head = cut === -1 ? "" : text.slice(0, cut + 2);
  let tail = cut === -1 ? text : text.slice(cut + 2);
  // 写到一半的链接或图片：[文字](http… → 文字
  tail = tail.replace(/!?\[([^\]]*)\]\([^)]*$/, "$1");
  // 写到一半的引用角标：[ 或 [1 先不显示（否则会闪出一个"1"）
  tail = tail.replace(/\[\d{0,2}$/, "");
  // 只有 [ 还没有 ]：[文字 → 文字（否则会把方括号露出来）
  tail = tail.replace(/\[([^\]]*)$/, "$1");
  // 刚写出开头的标记、后面还没有字（"涨到了 **"）：先不显示这个标记。补上结尾的话会变成"****"，原样露出来
  tail = tail.replace(/(\*\*|~~|`)\s*$/, (marker, _m, offset: number) => (isOpening(tail, offset, marker.trim()) ? "" : marker));
  // 结尾标记写了一半（"~~旧方案~"、"**粗*"）：先去掉这半个，下面再整个补上
  for (const marker of ["**", "~~"]) {
    const half = marker[0]!;
    const withoutCode = (t: string) => t.replace(/`[^`]*`/g, "");
    if (tail.endsWith(half) && !tail.endsWith(marker) && (withoutCode(tail.slice(0, -1)).split(marker).length - 1) % 2 === 1) {
      tail = tail.slice(0, -1);
    }
  }
  // 补的结尾标记放在末尾空白之前："**2 " 补成 "**2** "。结尾标记前面是空白时 Markdown 不认，会原样露出
  const close = (marker: string) => {
    tail = tail.replace(/(\s*)$/, `${marker}$1`);
  };
  const backticks = (tail.match(/(?<!\\)`/g) ?? []).length;
  if (backticks % 2 === 1) {
    close("`");
    return head + tail;
  }
  // 去掉行内代码再数，代码里的 ** ~~ 不算
  const outsideCode = tail.replace(/`[^`]*`/g, "");
  if ((outsideCode.match(/\*\*/g) ?? []).length % 2 === 1) close("**");
  if ((outsideCode.match(/~~/g) ?? []).length % 2 === 1) close("~~");
  return head + tail;
}

/** 结尾的这个标记是不是一个还没闭合的开头（它之前同样的标记是偶数个） */
function isOpening(text: string, offset: number, marker: string) {
  const before = text.slice(0, offset);
  const count = marker === "`" ? (before.match(/(?<!\\)`/g) ?? []).length : before.replace(/`[^`]*`/g, "").split(marker).length - 1;
  return count % 2 === 0;
}

type MdNode = { type: string; value?: string; children?: MdNode[]; data?: Record<string, unknown> };

/** rehype 插件：同一篇文档里出现多个表格或同语言代码块时追加序号，保证每个 region 地标名称唯一（WCAG landmark-unique） */
function rehypeUniqueLandmarks() {
  return (tree: HastNode) => {
    const tables: HastNode[] = [];
    const codesByLang = new Map<string, HastNode[]>();
    const walk = (node: HastNode) => {
      if (node.tagName === "table") tables.push(node);
      else if (node.tagName === "pre") {
        const code = node.children?.find((c) => c.tagName === "code");
        const classes = (code?.properties?.className as string[] | undefined) ?? [];
        const lang = classes.find((c) => c.startsWith("language-"))?.slice("language-".length) ?? "";
        const list = codesByLang.get(lang);
        if (list) list.push(node);
        else codesByLang.set(lang, [node]);
      }
      if (node.children) for (const child of node.children) walk(child);
    };
    walk(tree);
    const mark = (nodes: HastNode[]) => {
      if (nodes.length <= 1) return;
      nodes.forEach((n, idx) => {
        n.properties = { ...n.properties, dataLandmarkIndex: String(idx + 1) };
      });
    };
    mark(tables);
    for (const list of codesByLang.values()) mark(list);
  };
}

/** remark 插件：普通文字里的 [n] 拆出来，变成 cite-ref 元素（链接文字、代码不处理） */
function remarkCitations() {
  const walk = (node: MdNode) => {
    if (!node.children || node.type === "link" || node.type === "linkReference") return;
    node.children = node.children.flatMap((child) => {
      if (child.type !== "text" || !child.value || !/\[\d{1,2}\]/.test(child.value)) {
        walk(child);
        return [child];
      }
      return child.value
        .split(/(\[\d{1,2}\])/)
        .filter(Boolean)
        .map((part): MdNode => {
          const m = /^\[(\d{1,2})\]$/.exec(part);
          return m ? { type: "citation", data: { hName: "cite-ref", hProperties: { index: m[1] } } } : { type: "text", value: part };
        });
    });
  };
  return (tree: MdNode) => walk(tree);
}

/** 宽表格横向滚动：滚动区域要能用键盘聚焦（同 CodeBlock） */
function Table({ children, index }: { children?: ReactNode; index?: string }) {
  const t = useStrings(markdownStrings);
  const { focusProps, isFocusVisible } = useFocusRing();
  const label = index ? `${t.table} ${index}` : t.table;
  return (
    <div {...focusProps} className="ui-markdown__table" role="region" aria-label={label} tabIndex={0} data-focus-visible={isFocusVisible || undefined}>
      <table>{children}</table>
    </div>
  );
}

const isExternal = (href: string | undefined) => !!href && /^https?:\/\//i.test(href);

function components(
  headingLevel: number,
  getHeadingId: MarkdownProps["getHeadingId"],
  renderCode: MarkdownProps["renderCode"],
  renderCitation: MarkdownProps["renderCitation"],
  t: (typeof markdownStrings)["zh-CN"],
): Components {
  const heading =
    (depth: number) =>
    ({ children, node }: { children?: ReactNode } & ExtraProps) => {
      const Tag = `h${Math.min(6, headingLevel + depth - 1)}` as "h1";
      const id = getHeadingId?.(textOf(node as HastNode | undefined), depth);
      return (
        <Tag id={id} className="ui-markdown__heading" data-depth={depth}>
          {children}
        </Tag>
      );
    };
  return {
    h1: heading(1),
    h2: heading(2),
    h3: heading(3),
    h4: heading(4),
    h5: heading(5),
    h6: heading(6),
    a: ({ href, children }) => (
      <Link href={href} isExternal={isExternal(href)}>
        {children}
      </Link>
    ),
    pre: ({ node }) => {
      const preNode = node as HastNode | undefined;
      const code = preNode?.children?.find((c) => c.tagName === "code");
      const classes = (code?.properties?.className as string[] | undefined) ?? [];
      const language = classes.find((c) => c.startsWith("language-"))?.slice("language-".length);
      const index = preNode?.properties?.dataLandmarkIndex as string | undefined;
      const baseLabel = language ? t.codeIn({ language }) : t.code;
      const ariaLabel = index ? `${baseLabel} ${index}` : baseLabel;
      // 结尾的换行是 Markdown 语法带进来的，代码本身没有
      const text = textOf(code).replace(/\n$/, "");
      return renderCode ? <>{renderCode(text, language, ariaLabel)}</> : <CodeBlock code={text} aria-label={ariaLabel} />;
    },
    table: ({ children, node }) => {
      const index = (node as HastNode | undefined)?.properties?.dataLandmarkIndex as string | undefined;
      return <Table index={index}>{children}</Table>;
    },
    // 任务列表的勾选框：只读的状态，不是能点的控件。图标给眼睛看，文字给读屏
    input: ({ checked, type }) =>
      type === "checkbox" ? (
        <span className="ui-markdown__task" data-checked={checked || undefined}>
          <span className="ui-markdown__task-box" aria-hidden="true">
            {checked ? <CheckIcon /> : null}
          </span>
          <VisuallyHidden elementType="span">{checked ? t.done : t.todo}</VisuallyHidden>
        </span>
      ) : null,
    // remarkCitations 产生的元素
    ...({ "cite-ref": ({ index }: { index?: string }) => <>{renderCitation?.(Number(index))}</> } as Components),
    img: ({ src, alt }) => <img className="ui-markdown__image" src={typeof src === "string" ? src : undefined} alt={alt ?? ""} loading="lazy" />,
  };
}

/**
 * 基于 `react-markdown` 与 `remark-gfm` 的安全 Markdown 渲染组件，支持流式补全、自定义代码块、引用角标与加载占位过渡。
 */
export function Markdown({
  children,
  isStreaming = false,
  headingLevel = 3,
  getHeadingId,
  renderCode,
  renderCitation,
  isLoading,
  estimatedLength,
  loadingLabel: loadingLabelProp,
  className,
}: MarkdownProps) {
  const t = useStrings(markdownStrings);
  const loadingLabel = loadingLabelProp === undefined ? t.loading : loadingLabelProp;
  const map = useMemo(() => components(headingLevel, getHeadingId, renderCode, renderCitation, t), [headingLevel, getHeadingId, renderCode, renderCitation, t]);
  const plugins = useMemo(
    () => (renderCitation ? [...baseMarkdownRemarkPlugins, remarkCitations] : baseMarkdownRemarkPlugins),
    [renderCitation],
  );
  const rehypePlugins = useMemo(() => [rehypeUniqueLandmarks], []);
  const text = isStreaming ? completePartialMarkdown(children) : children;
  const body = (
    <div className={className ? `ui-markdown ${className}` : "ui-markdown"} data-streaming={isStreaming || undefined}>
      <ReactMarkdown remarkPlugins={plugins} rehypePlugins={rehypePlugins} components={map}>
        {text}
      </ReactMarkdown>
    </div>
  );
  if (isLoading === undefined) return body;
  return (
    <Reveal isLoading={isLoading} loadingLabel={loadingLabel} fallback={<BodyPlaceholder chars={estimatedLength} />}>
      {body}
    </Reveal>
  );
}

/** 服务端渲染时还量不到宽度：先按一行这么多字估计 */
const FALLBACK_CHARS_PER_LINE = 36;

/** 正文占位：按预计字数和容器宽度（一个汉字约 1em）估算行数 */
function BodyPlaceholder({ chars }: { chars?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [perLine, setPerLine] = useState(FALLBACK_CHARS_PER_LINE);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const fontSize = parseFloat(getComputedStyle(el).fontSize) || 16;
    if (el.clientWidth > 0) setPerLine(Math.max(8, Math.floor(el.clientWidth / fontSize)));
  }, []);
  const lines = chars === undefined ? 3 : Math.max(1, Math.ceil(chars / perLine));
  return (
    <div ref={ref} className="ui-markdown">
      <Skeleton lines={lines} />
    </div>
  );
}
