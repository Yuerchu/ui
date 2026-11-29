/*
 * 主题和动效设置：首屏脚本按存的值设好 <html> 属性（无效值不理）；useDisplaySettings 改设置时写属性和 localStorage，
 * 选"跟随系统"时去掉属性和存储；自定义键名。
 */
import { act, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { useDisplaySettings } from "../src/lib/display-settings";
import { displaySettingsScript } from "../src/lib/display-settings-script";

const root = document.documentElement;

afterEach(() => {
  localStorage.clear();
  delete root.dataset.theme;
  delete root.dataset.motion;
});

describe("displaySettingsScript", () => {
  it("按存的值设好属性，无效值不理", () => {
    localStorage.setItem("ui-theme", "dark");
    localStorage.setItem("ui-motion", "fast");
    new Function(displaySettingsScript())();
    expect(root.dataset.theme).toBe("dark");
    expect(root.dataset.motion).toBeUndefined();
  });

  it("自定义键名", () => {
    localStorage.setItem("docs-motion", "reduced");
    new Function(displaySettingsScript({ theme: "docs-theme", motion: "docs-motion" }))();
    expect(root.dataset.motion).toBe("reduced");
  });
});

describe("useDisplaySettings", () => {
  it("挂载后读出存的值；改设置时写属性和 localStorage；跟随系统时去掉", () => {
    localStorage.setItem("ui-theme", "light");
    const { result } = renderHook(() => useDisplaySettings());
    expect(result.current.theme).toBe("light");
    expect(result.current.motion).toBe("system");

    act(() => result.current.setTheme("dark"));
    expect(root.dataset.theme).toBe("dark");
    expect(localStorage.getItem("ui-theme")).toBe("dark");

    act(() => result.current.setMotion("reduced"));
    expect(root.dataset.motion).toBe("reduced");

    act(() => result.current.setTheme("system"));
    expect(root.dataset.theme).toBeUndefined();
    expect(localStorage.getItem("ui-theme")).toBeNull();
    expect(result.current.theme).toBe("system");
  });

  it("切换主题时临时关掉过渡，下一帧恢复", async () => {
    const styles = () => [...document.head.querySelectorAll("style")].filter((s) => s.textContent?.includes("transition:none"));
    // 前面的测试切换过主题，它们的样式要到下一帧才删：先等一帧
    await new Promise((r) => requestAnimationFrame(() => r(null)));
    const { result } = renderHook(() => useDisplaySettings());
    act(() => result.current.setTheme("dark"));
    expect(styles()).toHaveLength(1);
    await new Promise((r) => requestAnimationFrame(() => r(null)));
    expect(styles()).toHaveLength(0);
  });
});
