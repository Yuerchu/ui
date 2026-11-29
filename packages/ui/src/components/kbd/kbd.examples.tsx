"use client";

import { Kbd } from "./kbd";

/**
 * 行内文本中嵌入组合快捷键与单个按键。
 */
export function InText() {
  return (
    <p>
      按 <Kbd keys={["⌘", "K"]} /> 打开搜索，按 <Kbd>Esc</Kbd> 关闭。
    </p>
  );
}

/**
 * 常用修饰键与方向键符号组合，视觉上显示符号，读屏自动读出按键名称。
 */
export function Symbols() {
  return (
    <>
      <Kbd keys={["⌘", "⇧", "P"]} />
      <Kbd keys={["⌥", "↑"]} />
      <Kbd keys={["Ctrl", "Enter"]} />
    </>
  );
}
