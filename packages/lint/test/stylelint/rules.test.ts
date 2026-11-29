import stylelint from "stylelint";
import { describe, expect, it } from "vitest";
import plugins from "../../src/stylelint/index.ts";

/** 只开一条规则检查一段 CSS，返回报错数 */
async function count(rule: string, code: string, codeFilename?: string) {
  const result = await stylelint.lint({ code, codeFilename, config: { plugins, rules: { [rule]: true } } });
  return result.results[0]?.warnings.filter((w) => w.rule === rule).length ?? 0;
}

/** 组件 CSS 片段都包在 @layer components 里，避免和 css-in-layer 互相干扰 */
const layer = (body: string) => `@layer components { ${body} }`;

function suite(rule: string, cases: { valid: string[]; invalid: string[] }) {
  describe(rule, () => {
    it.each(cases.valid)("合法：%s", async (code) => expect(await count(rule, code)).toBe(0));
    it.each(cases.invalid)("违规：%s", async (code) => expect(await count(rule, code)).toBeGreaterThan(0));
  });
}

suite("ui/css-no-literal-color", {
  valid: [
    layer(".ui-a { color: var(--text); }"),
    layer(".ui-a { border: 1px solid transparent; background: currentColor; }"),
    layer("@media (forced-colors: active) { .ui-a { outline-color: Highlight; background: Canvas; } }"),
    layer(".ui-a { --ui-a-bg: var(--surface); }"),
    // 遮罩只看透明度
    layer(".ui-a { mask-image: linear-gradient(to right, transparent, black 24px); }"),
    layer(".ui-a { -webkit-mask-image: linear-gradient(to left, transparent, #000 24px); }"),
    layer(".ui-a { mask: linear-gradient(black, transparent); }"),
  ],
  invalid: [
    layer(".ui-a { color: #fff; }"),
    layer(".ui-a { background-image: linear-gradient(to right, transparent, black); }"),
    layer(".ui-a { background: oklch(50% 0.1 250); }"),
    layer(".ui-a { border-color: red; }"),
    layer(".ui-a { box-shadow: 0 1px 2px rgb(0 0 0 / 0.1); }"),
  ],
});

suite("ui/css-no-primitive-token", {
  valid: [layer(".ui-a { color: var(--text-secondary); }"), layer(".ui-a { background: var(--accent-subtle); }"), layer(".ui-a { color: var(--danger-fg); }")],
  invalid: [layer(".ui-a { color: var(--neutral-500); }"), layer(".ui-a { background: var(--blue-500); }"), layer(".ui-a { color: var(--white); }")],
});

suite("ui/css-state-data-attr", {
  valid: [
    layer(".ui-a[data-hovered]:not([data-disabled]) { color: var(--text); }"),
    layer(".ui-a[data-pressed] { color: var(--text); }"),
    layer(".ui-a:not([data-disabled]) { color: var(--text); }"),
  ],
  invalid: [layer(".ui-a:hover { color: var(--text); }"), layer(".ui-a:active { color: var(--text); }"), layer(".ui-a:disabled { color: var(--text); }"), layer(".ui-a:focus-visible { color: var(--text); }")],
});

suite("ui/css-hover-not-disabled", {
  valid: [
    layer(".ui-a[data-hovered]:not([data-disabled]) { color: var(--text); }"),
    layer(".ui-a[data-variant=\"ghost\"][data-pressed]:not([data-disabled]) .ui-a__icon { color: var(--text); }"),
    layer(".ui-a[data-selected] { color: var(--text); }"),
    layer(".ui-a[data-pressed]:not([data-disabled], [aria-expanded]) { transform: scale(var(--press-scale)); }"),
  ],
  invalid: [
    layer(".ui-a[data-hovered] { color: var(--text); }"),
    layer(".ui-a[data-pressed]:not([aria-expanded]) { transform: scale(var(--press-scale)); }"),
    layer(".ui-a[data-pressed] .ui-a__icon { color: var(--text); }"),
    layer(".ui-a:not([data-disabled]) .ui-b[data-hovered] { color: var(--text); }"),
  ],
});

suite("ui/css-in-layer", {
  valid: [layer(".ui-a { color: var(--text); }"), "/* 注释 */\n" + layer(".ui-a { color: var(--text); }"), layer("@media (pointer: coarse) { .ui-a { color: var(--text); } }")],
  invalid: [".ui-a { color: var(--text); }", "@layer base { .ui-a { color: var(--text); } }", "@media (pointer: coarse) { .ui-a { color: var(--text); } }"],
});

suite("ui/css-class-naming", {
  valid: [layer(".ui-button { color: var(--text); }"), layer(".ui-button__icon { color: var(--text); }"), layer(".ui-field-error { color: var(--text); }")],
  invalid: [layer(".button { color: var(--text); }"), layer(".ui-button--primary { color: var(--text); }"), layer(".uiButton { color: var(--text); }")],
});

suite("ui/css-no-important", {
  valid: [layer(".ui-a { color: var(--text); }"), layer(".ui-a { --x: 1; }"), layer(".ui-a { content: \"!important\"; }")],
  invalid: [layer(".ui-a { color: var(--text) !important; }"), layer(".ui-a { margin: 0 !important; }"), layer(".ui-a { transform: none !important; }")],
});

suite("ui/css-known-token", {
  valid: [
    layer(".ui-a { font: var(--text-title-3); color: var(--text-secondary); }"),
    layer(".ui-a { --ui-a-size: var(--control-md); width: var(--ui-a-size); }"),
    layer(".ui-a { --local: 1px; } .ui-b { height: var(--local); }"),
    layer(".ui-a { width: calc(100% / var(--frimousse-list-columns)); }"),
  ],
  invalid: [
    layer(".ui-a { width: calc(100% / var(--frimousse-list-column)); }"),
    layer(".ui-a { font: var(--text-h4); }"),
    layer(".ui-a { color: var(--text-secondery); }"),
    layer(".ui-a { padding: calc(var(--space-3) + var(--gap-large)); }"),
  ],
});

suite("ui/css-focus-ring", {
  valid: [
    layer(".ui-a[data-focus-visible] { outline: var(--focus-ring); outline-offset: var(--focus-ring-offset); }"),
    layer(".ui-a[data-focused] { box-shadow: var(--focus-glow); }"),
    layer("@media (forced-colors: active) { .ui-a { outline: 2px solid Highlight; } }"),
  ],
  invalid: [
    layer(".ui-a[data-focus-visible] { outline: 2px solid var(--accent); }"),
    layer(".ui-a[data-focused] { box-shadow: 0 0 0 3px var(--accent-subtle); }"),
    layer(".ui-a { outline-color: var(--accent-strong); }"),
  ],
});

suite("ui/css-z-index-token", {
  valid: [layer(".ui-a { z-index: var(--z-overlay); }"), layer(".ui-a { z-index: 1; }"), layer(".ui-a { z-index: -1; }")],
  invalid: [layer(".ui-a { z-index: 100; }"), layer(".ui-a { z-index: 9999; }"), layer(".ui-a { z-index: 3; }")],
});

suite("ui/css-container-width", {
  valid: [
    layer(".ui-a { container-type: inline-size; width: 100%; }"),
    layer(".ui-a { container: ui-a / inline-size; inline-size: 100%; }"),
    layer(".ui-a { container-type: normal; }"),
  ],
  invalid: [
    layer(".ui-a { container-type: inline-size; display: flex; }"),
    layer(".ui-a { container: ui-a / inline-size; }"),
    layer(".ui-a { container-type: size; min-width: 0; }"),
  ],
});

suite("ui/css-no-outline-none", {
  valid: [layer(".ui-a { outline-offset: -2px; }"), layer(".ui-a { outline: 2px solid var(--accent); }"), layer(".ui-a { outline-color: var(--accent); }")],
  invalid: [layer(".ui-a { outline: none; }"), layer(".ui-a { outline: 0; }"), layer(".ui-a { outline-style: none; }")],
});

suite("ui/css-no-border-none", {
  valid: [layer(".ui-a { border: 1px solid transparent; }"), layer(".ui-a { border-width: 1px; }"), layer(".ui-a { border: 1px solid var(--border); }")],
  invalid: [layer(".ui-a { border: none; }"), layer(".ui-a { border: 0; }"), layer(".ui-a { border: 0px; }")],
});

suite("ui/css-motion-token", {
  valid: [
    layer(".ui-a { transition: background var(--dur-fast) var(--ease-standard); }"),
    layer(".ui-a { animation: ui-a-in var(--dur-standard) var(--ease-enter); }"),
    layer(".ui-a { transition-duration: 0s; }"),
  ],
  invalid: [
    layer(".ui-a { transition: background 160ms ease; }"),
    layer(".ui-a { animation-duration: 0.3s; }"),
    layer(".ui-a { transition-timing-function: cubic-bezier(.2, 1, .3, 1); }"),
  ],
});

suite("ui/css-spacing-token", {
  valid: [
    layer(".ui-a { padding: var(--space-2) var(--space-3); }"),
    layer(".ui-a { margin: 0; gap: var(--space-1); }"),
    layer(".ui-a { padding: calc(var(--space-2) - 1px); }"),
    layer(".ui-a { margin-block: calc((1lh - var(--icon-md)) / 2); }"),
    layer(".ui-a { padding-block-start: 0.5rlh; }"),
    layer(".ui-a { padding: 15dvh var(--space-4) var(--space-4); }"),
    layer(".ui-a { margin-block-start: 10vh; }"),
  ],
  invalid: [
    layer(".ui-a { padding: 10px; }"),
    layer(".ui-a { gap: 0.5rem; }"),
    layer(".ui-a { margin-inline-start: 6px; }"),
    layer(".ui-a { margin-block: calc((1lh - 16px) / 2); }"),
    layer(".ui-a { padding: 15dvh 18px; }"),
  ],
});

suite("ui/css-radius-token", {
  valid: [
    layer(".ui-a { border-radius: var(--radius-control); }"),
    layer(".ui-a { border-radius: calc(var(--radius-control) - 2px); }"),
    layer(".ui-a { border-radius: 50%; }"),
  ],
  invalid: [layer(".ui-a { border-radius: 8px; }"), layer(".ui-a { border-top-left-radius: 4px; }"), layer(".ui-a { border-radius: 0.5rem; }")],
});

suite("ui/css-font-token", {
  valid: [
    layer(".ui-a { font: var(--text-body); }"),
    layer(".ui-a { font: inherit; }"),
    layer(".ui-a { font-variant-numeric: tabular-nums; }"),
    // 行内代码按周围文字缩小
    layer(".ui-a code { font-size: var(--text-code-scale); }"),
  ],
  invalid: [
    layer(".ui-a { font-size: 0.92em; }"),
    layer(".ui-a { font-size: var(--text-body); }"),
    layer(".ui-a { font-size: 14px; }"), layer(".ui-a { font-weight: 600; }"), layer(".ui-a { font: 500 14px/22px sans-serif; }")],
});

suite("ui/css-no-negative-tracking", {
  valid: [layer(".ui-a { letter-spacing: var(--tracking-tight); }"), layer(".ui-a { letter-spacing: var(--tracking-label); }"), layer(".ui-a { letter-spacing: 0; }")],
  invalid: [layer(".ui-a { letter-spacing: -0.01em; }"), layer(".ui-a { letter-spacing: -1px; }"), layer(".ui-a { letter-spacing: -.02em; }")],
});

suite("ui/css-no-reduced-motion-query", {
  valid: [layer("@media (pointer: coarse) { .ui-a { color: var(--text); } }"), layer("@media (forced-colors: active) { .ui-a { color: var(--text); } }"), layer(".ui-a { color: var(--text); }")],
  invalid: [
    layer("@media (prefers-reduced-motion: reduce) { .ui-a { transition: none; } }"),
    layer("@media (prefers-reduced-motion: no-preference) { .ui-a { color: var(--text); } }"),
    "@media (prefers-reduced-motion) { .ui-a { color: var(--text); } }",
  ],
});

suite("ui/css-scrollbar", {
  valid: [
    layer(".ui-a { overflow-y: auto; }"),
    layer(".ui-a { overflow: auto hidden; scrollbar-gutter: stable; }"),
    layer(".ui-a { overscroll-behavior: contain; }"),
  ],
  invalid: [
    layer(".ui-a { overflow-x: auto; scrollbar-width: none; }"),
    layer(".ui-a { scrollbar-color: var(--border) transparent; }"),
    layer(".ui-a::-webkit-scrollbar { width: 6px; }"),
    layer(".ui-a::-webkit-scrollbar-thumb { background: var(--border); }"),
  ],
});

suite("ui/css-block-layout", {
  valid: [
    layer(".ui-block-hero { display: grid; gap: var(--space-6); padding-block: var(--section-lg); }"),
    layer(".ui-block-hero__inner { max-width: var(--content-default); margin-inline: auto; padding-inline: var(--page-gutter); }"),
    layer("@media (width >= 768px) { .ui-block-pricing__plans { grid-template-columns: repeat(3, minmax(0, 1fr)); } }"),
    layer(".ui-block-faq { --ui-block-faq-columns: 2; text-align: center; }"),
    layer(".ui-block-auth-card__identity-value { min-width: 0; overflow-wrap: anywhere; }"),
    layer(".ui-block-links__url { word-break: break-all; }"),
    layer(".ui-block-cta__lead { overflow-wrap: break-word; text-wrap: pretty; }"),
  ],
  invalid: [
    layer(".ui-block-hero .ui-button { width: 100%; }"),
    layer(".ui-block-hero__title { font: var(--text-hero); }"),
    layer(".ui-block-pricing__plan { background: var(--surface); border-radius: var(--radius-surface); }"),
    layer(".ui-block-cta { color: var(--text-secondary); }"),
  ],
});

// 模板（packages/ui/src/templates）：同样只写布局，类名前缀是 ui-template-
describe("ui/css-block-layout（模板）", () => {
  const file = "packages/ui/src/templates/auth-layout/auth-layout.css";
  const valid = [
    layer(".ui-template-auth-layout { display: grid; min-height: 100dvh; place-items: center; }"),
    layer(".ui-template-auth-layout__card { width: 100%; max-width: 400px; }"),
    layer(".ui-template-shell { --ui-template-shell-sidebar: 240px; grid-template-columns: var(--ui-template-shell-sidebar) 1fr; }"),
  ];
  const invalid = [
    layer(".ui-block-hero { display: grid; }"),
    layer(".ui-template-auth-layout .ui-card { padding: 0; }"),
    layer(".ui-template-auth-layout { background: var(--surface-sunken); }"),
    layer(".ui-template-shell { --ui-block-x: 1; }"),
  ];
  it.each(valid)("合法：%s", async (code) => expect(await count("ui/css-block-layout", code, file)).toBe(0));
  it.each(invalid)("违规：%s", async (code) => expect(await count("ui/css-block-layout", code, file)).toBeGreaterThan(0));
});

suite("ui/css-no-hover-grow", {
  valid: [
    layer(".ui-a[data-hovered]:not([data-disabled]) { box-shadow: var(--shadow-raised); }"),
    // 按下缩小是允许的
    layer(".ui-a[data-pressed]:not([data-disabled]) { transform: scale(var(--press-scale)); }"),
    // 不是悬停态的放大（例如图片查看器的缩放）不管
    layer(".ui-a__image[data-zoomed] { transform: scale(2); }"),
    layer(".ui-a[data-hovered]:not([data-disabled]) .ui-a__icon { transform: scale(0.9) rotate(90deg); }"),
    layer(".ui-a[data-hovered]:not([data-disabled]) { scale: 1; }"),
  ],
  invalid: [
    layer(".ui-a[data-hovered]:not([data-disabled]) { transform: scale(1.05); }"),
    layer(".ui-a[data-hovered]:not([data-disabled]) { transform: translateY(-2px) scale(1.02, 1.02); }"),
    layer(".ui-card:hover { scale: 1.03; }"),
    layer(".ui-a:has(.ui-a__trigger[data-hovered]) .ui-a__thumb { transform: scaleX(110%); }"),
  ],
});

suite("ui/css-no-vh", {
  valid: [
    layer(".ui-a { min-height: 100dvh; }"),
    layer(".ui-a { max-height: min(70dvh, 520px); }"),
    layer(".ui-a { height: var(--visual-viewport-height, 100svh); }"),
    // 别的单位里含 vh 字样不算
    layer(".ui-a { width: 100vw; inline-size: 50vmin; }"),
  ],
  invalid: [
    layer(".ui-a { height: 100vh; }"),
    layer(".ui-a { max-height: min(70vh, 520px); }"),
    layer(".ui-a { padding: calc(15vh + var(--space-4)) var(--space-4); }"),
    layer(".ui-a { --ui-a-h: 80VH; }"),
  ],
});
