"use client";

import { useState } from "react";
import { ChevronLeftIcon, ChevronRightIcon, CopyIcon, MinusIcon, PlusIcon } from "../../lib/icons";
import { Button } from "../button/button";
import { ButtonGroup } from "./button-group";

/**
 * 将一组关联的记录操作拼接为按钮栏，组内按钮默认带边框并各自占用一个 Tab 焦点位。
 */
export function Basic() {
  const [log, setLog] = useState("");
  return (
    <div>
      <ButtonGroup aria-label="文档操作">
        <Button icon={<CopyIcon />} onPress={() => setLog("已复制")}>
          复制
        </Button>
        <Button onPress={() => setLog("已导出")}>导出</Button>
        <Button onPress={() => setLog("已归档")}>归档</Button>
      </ButtonGroup>
      <p aria-live="polite">{log}</p>
    </div>
  );
}

/**
 * 纯图标按钮组示例，每个仅含图标的按钮都需提供 aria-label。
 */
export function IconOnly() {
  const [page, setPage] = useState(3);
  const [zoom, setZoom] = useState(100);
  return (
    <div style={{ display: "flex", flexDirection: "row", gap: 16, alignItems: "center", flexWrap: "wrap" }}>
      <ButtonGroup aria-label="翻页" size="sm">
        <Button icon={<ChevronLeftIcon />} aria-label="上一个" isDisabled={page <= 1} onPress={() => setPage((p) => p - 1)} />
        <Button icon={<ChevronRightIcon />} aria-label="下一个" isDisabled={page >= 9} onPress={() => setPage((p) => p + 1)} />
      </ButtonGroup>
      <span>第 {page} / 9 条</span>
      <ButtonGroup aria-label="缩放" size="sm">
        <Button icon={<MinusIcon />} aria-label="缩小" onPress={() => setZoom((z) => Math.max(50, z - 10))} />
        <Button onPress={() => setZoom(100)}>{zoom}%</Button>
        <Button icon={<PlusIcon />} aria-label="放大" onPress={() => setZoom((z) => Math.min(200, z + 10))} />
      </ButtonGroup>
    </div>
  );
}

/**
 * 三种按钮尺寸及整组禁用示例。
 */
export function SizesAndDisabled() {
  return (
    <div style={{ display: "grid", gap: 12, justifyItems: "start" }}>
      <ButtonGroup aria-label="快捷编辑（小）" size="sm">
        <Button>撤销</Button>
        <Button>重做</Button>
        <Button>清空</Button>
      </ButtonGroup>
      <ButtonGroup aria-label="发票导出（中）" size="md">
        <Button>预览</Button>
        <Button>下载 PDF</Button>
        <Button>打印</Button>
      </ButtonGroup>
      <ButtonGroup aria-label="审批处理（大）" size="lg">
        <Button>通过</Button>
        <Button>退回</Button>
        <Button>转交</Button>
      </ButtonGroup>
      <ButtonGroup aria-label="已锁定的成员操作" isDisabled>
        <Button>调整角色</Button>
        <Button>移出团队</Button>
      </ButtonGroup>
    </div>
  );
}
