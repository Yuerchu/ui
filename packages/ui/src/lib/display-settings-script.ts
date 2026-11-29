/*
 * 首次绘制前恢复主题和动效设置的脚本（服务端根布局用；切换用 lib/display-settings 的 useDisplaySettings）。
 * 这个文件不写 "use client"、不导入 React：服务端的根布局要直接调用 displaySettingsScript() 拿到脚本字符串。
 *
 * 用法：
 * - Next.js：根布局的 <body> 开头用 next/script（strategy="beforeInteractive"）执行 displaySettingsScript()，
 *   <html> 上写 suppressHydrationWarning（属性和服务端渲染的不同是预期的）。
 * - Vite（含 Tauri）：vite.config 里用 transformIndexHtml 把它作为内联 <script> 放进 index.html 的 <head> 开头（安装页有完整写法）。
 */

export type ThemeChoice = "light" | "dark" | "system";
export type MotionChoice = "standard" | "reduced" | "system";

export interface DisplaySettingsKeys {
  /**
   * 存主题的 localStorage 键。
   * @default "ui-theme"
   */
  theme?: string;
  /**
   * 存动效模式的 localStorage 键。
   * @default "ui-motion"
   */
  motion?: string;
}

export const displaySettingsKeys = (k: DisplaySettingsKeys = {}) => ({ theme: k.theme ?? "ui-theme", motion: k.motion ?? "ui-motion" });

/** 在 <head> 或 <body> 开头执行的脚本（字符串）：首次绘制前恢复用户的选择 */
export function displaySettingsScript(k?: DisplaySettingsKeys) {
  const { theme, motion } = displaySettingsKeys(k);
  return `try{var d=document.documentElement,t=localStorage.getItem(${JSON.stringify(theme)}),m=localStorage.getItem(${JSON.stringify(motion)});if(t==="light"||t==="dark")d.dataset.theme=t;if(m==="standard"||m==="reduced")d.dataset.motion=m}catch(e){}`;
}
