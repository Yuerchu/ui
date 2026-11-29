import type { Node, Root } from "postcss";
import stylelint from "stylelint";
import { formatMessage, type RuleMeta } from "../meta.ts";

export type Report = (node: Node, extra?: string, word?: string) => void;

/** 统一的规则外壳：报错信息由 meta 生成，规则实现只管找出违规的节点。 */
export function defineCssRule(meta: RuleMeta, check: (root: Root, report: Report) => void) {
  const ruleFunction = ((primary: unknown) => (root: Root, result: stylelint.PostcssResult) => {
    const valid = stylelint.utils.validateOptions(result, meta.id, { actual: primary, possible: [true] });
    if (!valid) return;
    check(root, (node, extra, word) =>
      stylelint.utils.report({ ruleName: meta.id, result, node, message: formatMessage(meta, extra), word }),
    );
  }) as unknown as stylelint.Rule;
  ruleFunction.ruleName = meta.id;
  ruleFunction.messages = stylelint.utils.ruleMessages(meta.id, { violation: meta.message });
  return Object.assign(stylelint.createPlugin(meta.id, ruleFunction), { yuerchu: meta });
}

/** 节点是否位于 @media (forced-colors: active) 里（允许使用系统色） */
export function inForcedColors(node: Node) {
  for (let p = node.parent; p; p = p.parent) {
    if (p.type === "atrule" && "name" in p && p.name === "media" && String((p as { params?: string }).params).includes("forced-colors")) return true;
  }
  return false;
}
