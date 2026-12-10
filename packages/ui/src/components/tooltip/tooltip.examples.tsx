"use client";

import { CopyIcon, SearchIcon } from "../../lib/icons";
import { Button } from "../button/button";
import { Tooltip, TooltipTrigger, TruncatedText } from "./tooltip";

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

/**
 * 单行截断：文本超出容器宽度出现省略号时，指针悬停或键盘聚焦会弹出完整全文。
 */
export function Truncated() {
  return (
    <div style={{ width: 200, maxWidth: "100%", minWidth: 0 }}>
      <TruncatedText>/archives/2026/q4/华东分拣中心设备巡检与能耗月度复核报告.pdf</TruncatedText>
    </div>
  );
}

/**
 * 未截断文本：内容完整显示在容器内时，不会渲染 Tooltip、不加入 Tab 顺序也不写入 aria-describedby。
 */
export function NotTruncated() {
  return (
    <div style={{ width: 260, maxWidth: "100%", minWidth: 0 }}>
      <TruncatedText>月度能耗复核报告.pdf</TruncatedText>
    </div>
  );
}

/**
 * 多行截断：设置 `lines={2}` 超出两行后截断，悬停或键盘聚焦即可查看完整段落。
 */
export function TruncatedMultiline() {
  return (
    <div style={{ width: 240, maxWidth: "100%", minWidth: 0 }}>
      <TruncatedText lines={2}>
        本批次升级将冷链车厢温湿度采样间隔由五分钟缩短为六十秒，并在异常波动连续出现三次时自动向值班调度台推送工单。
      </TruncatedText>
    </div>
  );
}
