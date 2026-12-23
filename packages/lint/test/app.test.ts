import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import stylelint from "stylelint";
import { afterAll, describe, expect, it } from "vitest";
import { appCssRules, appRules, createAppEslintConfig, createAppStylelintConfig } from "../src/app.ts";

describe("@yuerchu/lint/app", () => {
  const dir = mkdtempSync(path.join(os.tmpdir(), "yuerchu-lint-app-"));
  const tokensFile = path.join(dir, "tokens.css");
  writeFileSync(tokensFile, ":root { --text: #111; --surface: #fff; --space-4: 16px; }\n");
  afterAll(() => rmSync(dir, { recursive: true, force: true }));

  it("createAppStylelintConfig 启用业务前缀、token 文件与 scrollbar-gutter 门禁", async () => {
    const config = createAppStylelintConfig({
      prefix: "m",
      tokenFiles: [tokensFile],
      external: ["--safe-*"],
    });

    const ok = await stylelint.lint({
      code: ".m-panel { position: relative; padding: var(--space-4) var(--safe-right); overflow-y: auto; color: var(--text); }",
      config,
    });
    expect(ok.results[0]?.warnings).toEqual([]);

    const bad = await stylelint.lint({
      code: ".bad-panel { overflow-y: auto; color: var(--missing-token); } .m-clip { overflow: hidden; scrollbar-gutter: stable; }",
      config,
    });
    const ruleIds = (bad.results[0]?.warnings ?? []).map((w) => w.rule).sort();
    expect(ruleIds).toEqual([
      "ui/css-class-naming",
      "ui/css-known-token",
      "ui/css-scroll-containing-block",
      "ui/css-scrollbar-gutter",
    ]);
  });

  it("createAppStylelintConfig 未传 prefix 时不强制类名前缀", async () => {
    const config = createAppStylelintConfig({ tokenFiles: [tokensFile] });
    const res = await stylelint.lint({
      code: ".my-box { color: var(--text); }",
      config,
    });
    expect(res.results[0]?.warnings).toEqual([]);
  });

  it("createAppStylelintConfig 包含 ui/css-scrollbar-gutter 且允许覆盖单条规则", () => {
    expect(appCssRules["ui/css-scrollbar-gutter"]).toBe(true);
    const config = createAppStylelintConfig({ rules: { "ui/css-no-vh": null } });
    expect((config.rules as Record<string, unknown>)["ui/css-no-vh"]).toBeNull();
  });

  it("createAppEslintConfig 导出完整 appRules 并默认忽略 yuerchu-ui 目录", () => {
    const cfg = createAppEslintConfig({
      rules: { "ui/no-title-attr": "off" },
    });
    expect(cfg.name).toBe("@yuerchu/lint/app");
    expect(cfg.ignores).toContain("**/yuerchu-ui/**");
    expect(cfg.plugins.ui).toBeDefined();
    expect(cfg.rules["ui/field-label"]).toBe(appRules["ui/field-label"]);
    expect(cfg.rules["ui/ime-composing-guard"]).toBe("error");
    expect(cfg.rules["ui/no-tabs-in-settings"]).toBe("warn");
    expect(cfg.rules["ui/no-title-attr"]).toBe("off");
  });
});
