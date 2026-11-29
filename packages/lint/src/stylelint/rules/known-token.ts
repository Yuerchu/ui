import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { DESIGN } from "../../meta.ts";
import { defineCssRule } from "../define-rule.ts";

/** tokens.css 里定义的全部变量（只读一次） */
let defined: Set<string> | undefined;
function tokens() {
  if (!defined) {
    const file = fileURLToPath(new URL("../../../../ui/src/styles/tokens.css", import.meta.url));
    defined = new Set(Array.from(readFileSync(file, "utf8").matchAll(/(--[\w-]+)\s*:/g), (m) => m[1]!));
  }
  return defined;
}

/** 不在 tokens.css 里、但确实存在的变量。新增时写明由谁提供 */
const EXTERNAL = new Set([
  // React Aria 在运行时写到元素上
  "--trigger-width",
  "--trigger-anchor-point",
  "--visual-viewport-height",
  "--disclosure-panel-height",
  // frimousse 的虚拟网格把实际导航列数写到 List，用同一列数布置表情格
  "--frimousse-list-columns",
  // Shiki 双主题高亮写在每个 token 的 style 上
  "--shiki-light",
  "--shiki-dark",
  // Button / TextField / Select 按尺寸设置，组合字段（NumberField、ComboBox…）从外层继承
  "--icon-size",
]);

export default defineCssRule(
  {
    id: "ui/css-known-token",
    description: "引用的变量必须存在。",
    message:
      "这个变量在 tokens.css 里没有定义，也不是本文件声明的组件层变量（--ui-*）。拼错或不存在的变量会让整条声明失效，浏览器不报错。先在 tokens.css 里找对应的 token（例如标题用 --text-title-3 / --text-headline）。",
    design: `${DESIGN} §4.1`,
    since: "0.1.0",
  },
  (root, report) => {
    const local = new Set<string>();
    root.walkDecls((decl) => {
      if (decl.prop.startsWith("--")) local.add(decl.prop);
    });
    root.walkDecls((decl) => {
      for (const m of decl.value.matchAll(/var\(\s*(--[\w-]+)/g)) {
        const name = m[1]!;
        if (name.startsWith("--ui-") || local.has(name) || tokens().has(name) || EXTERNAL.has(name)) continue;
        report(decl, `发现：${name}`, name);
      }
    });
  },
);
