import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { motionLines, renderMotionCss } from "../src/motion-css.ts";

const tokensFile = path.resolve(import.meta.dirname, "../../ui/src/styles/tokens.css");

describe("动效 token 生成", () => {
  it("tokens.css 已经是最新生成的结果", () => {
    const css = readFileSync(tokensFile, "utf8");
    const out = renderMotionCss(css);
    expect(out.problems).toEqual([]);
    expect(out.css).toBe(css);
  });

  it("手改生成段里的值会被改回来", () => {
    const css = readFileSync(tokensFile, "utf8");
    const tampered = css.replace("--dur-fast: 160ms;", "--dur-fast: 150ms;");
    expect(tampered).not.toBe(css);
    expect(renderMotionCss(tampered).css).toBe(css);
  });

  it("CRLF 换行（Windows 检出）也能找到标记，生成结果保持 CRLF", () => {
    const css = readFileSync(tokensFile, "utf8").replace(/\r\n/g, "\n");
    const crlf = css.replace(/\n/g, "\r\n");
    const out = renderMotionCss(crlf);
    expect(out.problems).toEqual([]);
    expect(out.css).toBe(crlf);
    expect(renderMotionCss(crlf.replace("--dur-fast: 160ms;", "--dur-fast: 150ms;")).css).toBe(crlf);
  });

  it("标记缺了或多了会报告", () => {
    const one = "  /* @generated motion */\n  /* @end motion */\n  /* @generated motion-reduced */\n  /* @end motion-reduced */\n";
    expect(renderMotionCss(one).problems).toHaveLength(1);
    expect(renderMotionCss("").problems).toHaveLength(2);
  });

  it("同名字段的注释按对象区分（时长和缓动都有 standard）", () => {
    const { motion } = motionLines();
    const note = (name: string) => motion.find(([n]) => n === name)?.[2];
    expect(note("--dur-standard")).toBe("进场");
    expect(note("--ease-standard")).not.toBe("进场");
    expect(note("--press-scale")).toBe("按下时缩小到的比例");
  });

  it("减弱动效：位移、缩放、弹簧都归零，加载图标放慢", () => {
    const { reduced } = motionLines();
    const value = (name: string) => reduced.find(([n]) => n === name)?.[1];
    expect(value("--press-scale")).toBe("1");
    expect(value("--dur-spring")).toBe("0ms");
    expect(value("--enter-distance")).toBe("0px");
    expect(value("--dur-spin")).toBe("1600ms");
  });
});
