"use client";

import { ScrollArea } from "./scroll-area";

const LOG = Array.from({ length: 30 }, (_, i) => `12:${String(i).padStart(2, "0")}:08  华东枢纽 ${i + 1} 号分拣口已完成装车复核`);

const CHAPTERS = [
  "第一章：立项与范围界定",
  "第二章：数据模型与接口约定",
  "第三章：离线缓存与冲突处理",
  "第四章：权限边界与审计日志",
  "第五章：性能预算与降级策略",
  "第六章：无障碍走查与键盘路径",
  "第七章：灰度发布与回滚预案",
  "第八章：值班手册与告警分级",
  "第九章：容量规划与压测结论",
  "第十章：版本归档与迁移说明",
];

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

/**
 * 开启 `fadeEdges` 后，可继续滚动的上下边缘会随溢出距离平滑渐隐，滚到顶部或底部时对应一端恢复清晰。
 */
export function FadeEdges() {
  return (
    <ScrollArea aria-label="方案章节目录" maxHeight={180} fadeEdges>
      {CHAPTERS.map((title) => (
        <p key={title}>{title}</p>
      ))}
    </ScrollArea>
  );
}
