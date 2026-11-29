"use client";

/*
 * 主题（亮色 / 暗色）和动效（标准 / 减弱）的切换。用户的选择存在 localStorage，写到 <html data-theme / data-motion> 上；
 * "跟随系统"就是去掉属性，交给 tokens.css 里的媒体查询（DESIGN.md §4.2、§5.1）。
 * 首次绘制前恢复设置的脚本在 lib/display-settings-script（服务端根布局用）。
 */
import { useEffect, useState } from "react";
import type { DisplaySettingsKeys, MotionChoice, ThemeChoice } from "./display-settings-script";
import { displaySettingsKeys as keys } from "./display-settings-script";

export type { DisplaySettingsKeys, MotionChoice, ThemeChoice } from "./display-settings-script";

function read<T extends string>(key: string, allowed: readonly T[], fallback: T): T {
  try {
    const value = localStorage.getItem(key) as T | null;
    return value && allowed.includes(value) ? value : fallback;
  } catch {
    return fallback;
  }
}

function store(key: string, value: string) {
  try {
    if (value === "system") localStorage.removeItem(key);
    else localStorage.setItem(key, value);
  } catch {
    // 隐私模式下 localStorage 不可用：只在本次会话里生效
  }
}

/**
 * 切换主题时临时关掉所有过渡：否则各组件按自己的 transition 时长慢慢变色，有的先变有的后变，下一帧恢复。
 */
function withoutTransitions(change: () => void) {
  const style = document.createElement("style");
  style.textContent = "*,*::before,*::after{transition:none!important}";
  document.head.append(style);
  change();
  // 读一次样式，让浏览器在关掉过渡的状态下算完新颜色，再恢复
  void getComputedStyle(document.documentElement).color;
  requestAnimationFrame(() => style.remove());
}

/** 立即应用并保存一个选择（不经过 React 状态，例如命令面板里的"切换主题"命令） */
export function applyDisplaySetting(kind: "theme" | "motion", value: ThemeChoice | MotionChoice, k?: DisplaySettingsKeys) {
  const root = document.documentElement;
  const set = () => {
    if (value === "system") delete root.dataset[kind];
    else root.dataset[kind] = value;
  };
  if (kind === "theme") withoutTransitions(set);
  else set();
  store(keys(k)[kind], value);
}

/**
 * 读和改主题、动效设置。服务端渲染时都是 "system"，挂载后读出用户的选择（避免水合不一致）。
 */
export function useDisplaySettings(k?: DisplaySettingsKeys) {
  const { theme: themeKey, motion: motionKey } = keys(k);
  const [theme, setThemeState] = useState<ThemeChoice>("system");
  const [motion, setMotionState] = useState<MotionChoice>("system");
  useEffect(() => {
    setThemeState(read<ThemeChoice>(themeKey, ["light", "dark", "system"], "system"));
    setMotionState(read<MotionChoice>(motionKey, ["standard", "reduced", "system"], "system"));
  }, [themeKey, motionKey]);
  return {
    theme,
    motion,
    setTheme: (value: ThemeChoice) => {
      setThemeState(value);
      applyDisplaySetting("theme", value, { theme: themeKey, motion: motionKey });
    },
    setMotion: (value: MotionChoice) => {
      setMotionState(value);
      applyDisplaySetting("motion", value, { theme: themeKey, motion: motionKey });
    },
  };
}
