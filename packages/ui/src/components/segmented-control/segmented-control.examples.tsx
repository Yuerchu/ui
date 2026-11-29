"use client";

import { useState } from "react";
import type { Key } from "react-aria-components";
import { SearchIcon } from "../../lib/icons";
import { Segment, SegmentedControl } from "./segmented-control";

/**
 * 基础视图切换，选中项切换后立即生效并伴随指示块移动。
 */
export function Basic() {
  const [view, setView] = useState<Key>("list");
  return (
    <div>
      <SegmentedControl aria-label="视图" selectedKey={view} onSelectionChange={setView}>
        <Segment id="list">列表</Segment>
        <Segment id="board">看板</Segment>
        <Segment id="calendar">日历</Segment>
      </SegmentedControl>
      <p>当前视图：{String(view)}</p>
    </div>
  );
}

/**
 * 小号与中号两种尺寸，用于统计周期切换。
 */
export function Sizes() {
  return (
    <>
      <SegmentedControl size="sm" aria-label="开票汇总周期（小）" defaultSelectedKey="week">
        <Segment id="day">按日</Segment>
        <Segment id="week">按周</Segment>
        <Segment id="month">按月</Segment>
      </SegmentedControl>
      <SegmentedControl size="md" aria-label="开票汇总周期" defaultSelectedKey="week">
        <Segment id="day">按日</Segment>
        <Segment id="week">按周</Segment>
        <Segment id="month">按月</Segment>
      </SegmentedControl>
    </>
  );
}

/**
 * 桌面端外观主题切换，展示带图标选项与禁用选项。
 */
export function AccentWithIcon() {
  return (
    <SegmentedControl aria-label="界面主题" defaultSelectedKey="system">
      <Segment id="light">亮色</Segment>
      <Segment id="dark">暗色</Segment>
      <Segment id="system" icon={<SearchIcon />}>
        跟随系统
      </Segment>
      <Segment id="contrast" isDisabled>
        高对比度
      </Segment>
    </SegmentedControl>
  );
}

/**
 * 容器宽度不足时控件内部支持横向滚动与两端渐隐，使用方向键移动焦点时选中项会自动滚入可视范围。
 */
export function Overflow() {
  return (
    <div style={{ width: 240, maxWidth: "100%" }}>
      <SegmentedControl aria-label="发票类型筛选" size="sm" defaultSelectedKey="all">
        <Segment id="all">全部发票</Segment>
        <Segment id="special">增值税专票</Segment>
        <Segment id="normal">电子普通发票</Segment>
        <Segment id="red">待红冲发票</Segment>
        <Segment id="voided">已作废记录</Segment>
      </SegmentedControl>
    </div>
  );
}
