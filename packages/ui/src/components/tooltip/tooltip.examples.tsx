"use client";

import { CopyIcon, SearchIcon } from "../../lib/icons";
import { Button } from "../button/button";
import { Tooltip, TooltipTrigger } from "./tooltip";

/**
 * 图标按钮的悬停提示，文字与按钮的 aria-label 保持一致。
 */
export function IconButton() {
  return (
    <TooltipTrigger>
      <Button variant="ghost" icon={<CopyIcon />} aria-label="复制链接" />
      <Tooltip>复制链接</Tooltip>
    </TooltipTrigger>
  );
}

/**
 * 在按钮旁补充快捷键说明，提示内仅放置简短文本。
 */
export function WithShortcut() {
  return (
    <TooltipTrigger>
      <Button variant="secondary" icon={<SearchIcon />}>
        查找发票
      </Button>
      <Tooltip>查找发票或税号 · ⌘K</Tooltip>
    </TooltipTrigger>
  );
}

const PLACEMENTS = [
  { placement: "top", label: "上方" },
  { placement: "bottom", label: "下方" },
  { placement: "left", label: "左侧" },
  { placement: "right", label: "右侧" },
] as const;

/**
 * 四个提示出现方向，当视口边缘空间不足时自动翻转。
 */
export function Placements() {
  return (
    <>
      {PLACEMENTS.map(({ placement, label }) => (
        <TooltipTrigger key={placement}>
          <Button variant="secondary">{label}</Button>
          <Tooltip placement={placement}>从{label}出现</Tooltip>
        </TooltipTrigger>
      ))}
    </>
  );
}
