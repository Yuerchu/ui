"use client";

import { HoldButton } from "./hold-button";

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

/**
 * 基础用法：长按 1.2 秒后触发高风险操作，并在完成后显示结果文案。
 */
export function Basic() {
  return (
    <HoldButton size="md" actionLabel="删除项目" doneLabel="已删除" onConfirm={() => wait(600)}>
      按住删除项目
    </HoldButton>
  );
}

/**
 * 三种尺寸，针对影响范围更大的操作可通过 duration 延长长按时间。
 */
export function Sizes() {
  return (
    <div style={{ display: "flex", flexDirection: "row", alignItems: "center", gap: "var(--space-3)", flexWrap: "wrap" }}>
      <HoldButton size="sm" actionLabel="清空本地缓存" onConfirm={() => {}}>
        按住清空缓存
      </HoldButton>
      <HoldButton size="md" actionLabel="重置全部快捷键" onConfirm={() => {}}>
        按住重置快捷键
      </HoldButton>
      <HoldButton size="lg" duration={2000} actionLabel="解散当前团队" onConfirm={() => {}}>
        按住解散团队
      </HoldButton>
    </div>
  );
}
