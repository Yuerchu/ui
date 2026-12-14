import remarkCjkFriendly from "remark-cjk-friendly";
import remarkCjkFriendlyGfmStrikethrough from "remark-cjk-friendly-gfm-strikethrough";
import remarkGfm from "remark-gfm";

type MdNode = { type: string; value?: string; children?: MdNode[] };

const BR_HTML_RE = /^<br\s*\/?>$/i;

/**
 * remark 插件：仅把不含任何属性的纯 `<br>` / `<br/>` / `<br />` 原始 HTML 节点转为 mdast 原生 `break` 节点。
 * 不启用 rehype-raw，其他任意 HTML 标签（含带属性的 `<br onclick=...>`）保持原样由 react-markdown 逃逸，零 XSS 风险。
 */
export function remarkBr() {
  const walk = (node: MdNode) => {
    if (node.type === "html" && typeof node.value === "string" && BR_HTML_RE.test(node.value.trim())) {
      node.type = "break";
      delete node.value;
      return;
    }
    if (node.children) for (const child of node.children) walk(child);
  };
  return (tree: MdNode) => walk(tree);
}

/**
 * GFM 删除线选项：关闭单波浪号 `~text~`，只认双波浪号 `~~删除线~~`，
 * 避免中文技术文档中频繁出现的 `~15`、`~1 μs`、`0.16~0.37 ms` 被误划删除线。
 * 注意 remark-gfm 与 remark-cjk-friendly-gfm-strikethrough 必须同时传入此选项（后者会覆盖前者的词法扩展）。
 */
export const markdownGfmOptions = { singleTilde: false } as const;

/**
 * 标准 Markdown 基础 remark 插件组合（GFM + CJK 标点友好加粗/斜体/删除线 + 安全 `<br>` 换行）。
 * 纯 AST 逻辑、无 React 依赖，组件与下游 CLI/运行时可直接复用。
 */
export const baseMarkdownRemarkPlugins: [
  [typeof remarkGfm, typeof markdownGfmOptions],
  typeof remarkCjkFriendly,
  [typeof remarkCjkFriendlyGfmStrikethrough, typeof markdownGfmOptions],
  typeof remarkBr,
] = [
  [remarkGfm, markdownGfmOptions],
  remarkCjkFriendly,
  [remarkCjkFriendlyGfmStrikethrough, markdownGfmOptions],
  remarkBr,
];

export { remarkCjkFriendly, remarkCjkFriendlyGfmStrikethrough, remarkGfm };
