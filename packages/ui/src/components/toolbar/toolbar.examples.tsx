"use client";

import { useState } from "react";
import { CopyIcon, LinkIcon, PenIcon, PlusIcon, SearchIcon, XIcon } from "../../lib/icons";
import { Button } from "../button/button";
import { Stack } from "../stack/stack";
import { Text } from "../text/text";
import { ToggleButton } from "../toggle-button/toggle-button";
import { Toolbar, ToolbarGroup, ToolbarSeparator } from "./toolbar";

/**
 * 行内编辑器工具栏（`variant="inline"`、`size="sm"`）：方向键在各按钮与开关间漫游焦点，整个工具栏只占一个 Tab 位置。
 */
export function Inline() {
  const [bold, setBold] = useState(true);
  const [linkMode, setLinkMode] = useState(false);
  const [lastAction, setLastAction] = useState("使用左右方向键在工具间切换焦点");

  return (
    <Stack gap={3}>
      <Toolbar aria-label="文档编辑工具栏" variant="inline" size="sm">
        <ToolbarGroup aria-label="格式开关">
          <ToggleButton variant="ghost" size="sm" icon={<PenIcon />} aria-label="批注模式" isSelected={bold} onChange={(s) => setBold(s)} />
          <ToggleButton variant="ghost" size="sm" icon={<LinkIcon />} aria-label="插入链接" isSelected={linkMode} onChange={(s) => setLinkMode(s)} />
        </ToolbarGroup>
        <ToolbarSeparator />
        <ToolbarGroup aria-label="常用操作">
          <Button icon={<CopyIcon />} aria-label="复制段落" onPress={() => setLastAction("已复制当前段落")} />
          <Button icon={<SearchIcon />} aria-label="查找替换" onPress={() => setLastAction("已打开查找替换")} />
          <Button icon={<PlusIcon />} onPress={() => setLastAction("已插入新区块")}>
            插入区块
          </Button>
        </ToolbarGroup>
        <ToolbarSeparator />
        <Button icon={<XIcon />} aria-label="删除选区" onPress={() => setLastAction("已删除当前选区")} />
      </Toolbar>
      <Text tone="secondary" size="small">
        {lastAction}
      </Text>
    </Stack>
  );
}

/**
 * 悬浮工具栏（`variant="floating"`、`size="md"`）与纵向工具条（`orientation="vertical"`），适合画布侧栏或选区浮层。
 */
export function FloatingAndVertical() {
  return (
    <Stack direction="horizontal" align="start" gap={6} wrap>
      <Toolbar aria-label="选区悬浮工具栏" variant="floating" size="md">
        <ToolbarGroup aria-label="编辑">
          <Button icon={<PenIcon />} aria-label="编辑" />
          <Button icon={<LinkIcon />} aria-label="链接" />
          <Button icon={<CopyIcon />} aria-label="复制" />
        </ToolbarGroup>
        <ToolbarSeparator />
        <Button icon={<XIcon />} aria-label="删除" />
      </Toolbar>

      <Toolbar aria-label="画布侧边工具栏" orientation="vertical" variant="floating" size="sm">
        <ToolbarGroup aria-label="绘制">
          <Button icon={<PlusIcon />} aria-label="新增节点" />
          <Button icon={<PenIcon />} aria-label="标注" />
        </ToolbarGroup>
        <ToolbarSeparator />
        <Button icon={<SearchIcon />} aria-label="缩放定位" />
      </Toolbar>
    </Stack>
  );
}
