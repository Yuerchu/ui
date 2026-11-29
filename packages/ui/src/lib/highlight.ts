/*
 * 代码高亮（Shiki）。只在服务端用：在服务端组件或构建时调用，把结果交给 CodeBlock 的 html。
 * 不要在客户端组件里 import 这个文件，Shiki 的语法和主题会被打进页面的 JS。
 */
import type { BundledLanguage, HighlighterGeneric } from "shiki";
import { createHighlighter } from "shiki";

/**
 * 亮色、暗色都用高对比度版本：普通的 github-light 有几种颜色在 --surface-sunken 上不到 4.5，
 * github-dark 的注释（#6a737d）在暗色背景上也不到 4.5（都是浏览器测试里 axe 查出来的）。
 * 文档站的示例代码（docgen）也调用这里，主题只在这一处选。
 */
const THEMES = { light: "github-light-high-contrast", dark: "github-dark-high-contrast" } as const;

let highlighter: Promise<HighlighterGeneric<BundledLanguage, (typeof THEMES)[keyof typeof THEMES]>> | undefined;

/**
 * 把代码高亮成 HTML。亮色、暗色两套颜色都写成 CSS 变量（--shiki-light / --shiki-dark），由 CodeBlock 按当前配色选用。
 */
export async function highlight(code: string, lang: BundledLanguage): Promise<string> {
  highlighter ??= createHighlighter({ themes: [THEMES.light, THEMES.dark], langs: [] });
  const h = await highlighter;
  if (!h.getLoadedLanguages().includes(lang)) await h.loadLanguage(lang);
  return h.codeToHtml(code, { lang, themes: THEMES, defaultColor: false });
}
