"use client";

import { ScrollArea } from "./scroll-area";

const LOG = Array.from({ length: 30 }, (_, i) => `12:${String(i).padStart(2, "0")}:08  华东枢纽 ${i + 1} 号分拣口已完成装车复核`);

/**
 * 固定高度的干线追踪日志，因内容不含可聚焦元素而传入 `aria-label`，以便键盘用户聚焦后使用方向键滚动。
 */
export function Log() {
  return (
    <ScrollArea aria-label="华东干线分拣节点追踪日志" maxHeight={200}>
      {LOG.map((line) => (
        <p key={line}>{line}</p>
      ))}
    </ScrollArea>
  );
}
