import { describe, expect, it } from "vitest";
import { isImeComposing } from "../src/lib/ime";

describe("isImeComposing", () => {
  it("原生与合成事件的 isComposing 为 true 时返回 true", () => {
    expect(isImeComposing({ isComposing: true, keyCode: 13 })).toBe(true);
    expect(isImeComposing({ nativeEvent: { isComposing: true, keyCode: 13 }, keyCode: 13 })).toBe(true);
  });

  it("macOS Safari 场景下 isComposing 为 false 但 keyCode 为 229 时返回 true", () => {
    expect(isImeComposing({ isComposing: false, keyCode: 229 })).toBe(true);
    expect(isImeComposing({ nativeEvent: { isComposing: false, keyCode: 229 }, keyCode: 13 })).toBe(true);
    expect(isImeComposing({ nativeEvent: { isComposing: false, keyCode: 13 }, keyCode: 229 })).toBe(true);
  });

  it("常规键盘事件返回 false", () => {
    expect(isImeComposing({ isComposing: false, keyCode: 13 })).toBe(false);
    expect(isImeComposing({ nativeEvent: { isComposing: false, keyCode: 13 }, keyCode: 13 })).toBe(false);
    expect(isImeComposing({})).toBe(false);
  });
});
