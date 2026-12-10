/* docgen 的输出格式。文档站只读这些类型，不直接读源码。 */

export interface PropDoc {
  name: string;
  /** TypeScript 显示的类型 */
  type: string;
  /** 联合类型的全部字面量取值（用于变体矩阵和调试面板） */
  values?: string[];
  required: boolean;
  description: string;
  default?: string;
  /** 继承来、但用 @promote 提到主表格的 prop：来源包 */
  from?: string;
}

export interface InheritedGroup {
  /** 来源包，例如 react-aria-components */
  from: string;
  names: string[];
}

export interface ExportDoc {
  /** 导出名，例如 Label */
  name: string;
  description: string;
  category?: string;
  status?: string;
  props: PropDoc[];
  inherited: InheritedGroup[];
}

export type DocVisibility = "public" | "showcase";

export interface ExampleDoc {
  name: string;
  description: string;
  /** 示例函数的源码（仅公开组件输出，showcase 模式剥离） */
  code?: string;
  /** Shiki 高亮后的 HTML（亮色、暗色双主题；仅公开组件输出） */
  html?: string;
}

export interface ComponentDoc {
  /** 目录名，例如 field */
  slug: string;
  /** 公开（含源码、属性表、文档与免令牌安装）或仅官网展示 */
  visibility: DocVisibility;
  /** 第一个导出的说明，作为组件的一句话简介 */
  summary: string;
  category?: string;
  status?: string;
  exports: ExportDoc[];
  examples: ExampleDoc[];
  /** .md 渲染后的 HTML（showcase 模式为空字符串） */
  guideHtml: string;
}

export interface TokenDoc {
  name: string;
  light: string;
  dark?: string;
  comment?: string;
  /** 解析后的最终颜色（仅颜色 token），用于色块显示 */
  resolvedLight?: string;
  resolvedDark?: string;
}

export interface TokenGroup {
  title: string;
  tokens: TokenDoc[];
}

export interface ContrastDoc {
  fg: string;
  bg: string;
  label: string;
  /** 正文（≥ 4.5）、图形 / 大字（≥ 3），或豁免（禁用态，只展示不强制） */
  kind: "text" | "graphic" | "exempt";
  /** 半透明的 bg 叠在哪个底色上（默认 --surface）。例如状态浅底放在选中 / 悬停的行（--surface-muted）里 */
  over?: string;
  light: number;
  dark: number;
}

export interface TokensDoc {
  groups: TokenGroup[];
  contrast: ContrastDoc[];
}

export interface GuideTocItem {
  id: string;
  label: string;
  level: 2 | 3;
}

export interface GuideDoc {
  slug: "design" | "a11y" | "checks";
  /** 文档主标题（来自一级标题 #） */
  title: string;
  /** 侧边栏与命令面板显示的短名称 */
  navLabel: string;
  /** 紧跟在一级标题后的说明文字（来自开头的引用块） */
  lead: string;
  /** 剥离一级标题与顶部元信息引用块后的 Markdown 正文 */
  markdown: string;
  /** 右侧目录条目（二级、三级标题） */
  toc: GuideTocItem[];
  /** `${depth}:${plainText}` → 标题 id，供 Markdown 的 getHeadingId 查询 */
  headingIds: Record<string, string>;
  /** `${lang}\0${code}` → Shiki 高亮后的 HTML（亮暗双主题） */
  highlighted: Record<string, string>;
}
