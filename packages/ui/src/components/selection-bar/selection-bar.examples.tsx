"use client";

import { useState } from "react";
import type { Selection } from "react-aria-components";
import { ListLayout, Virtualizer } from "react-aria-components";
import { Button } from "../button/button";
import { GridList, GridListItem } from "../grid-list/grid-list";
import { toast } from "../toast/toast";
import { SelectionBar } from "./selection-bar";

interface FileItem {
  id: string;
  name: string;
  meta: string;
}

const FILES: FileItem[] = Array.from({ length: 80 }, (_, i) => ({
  id: `file-${i + 1}`,
  name: `项目文件 ${String(i + 1).padStart(2, "0")}.zip`,
  meta: `${(1.2 + i * 0.3).toFixed(1)} MB`,
}));

const selectionCount = (selection: Selection, total: number) => (selection === "all" ? total : selection.size);

/**
 * 底部吸底浮栏置于 80 行虚拟列表滚动容器之外，支持全选以及批量移动、导出、删除和清除选择。
 */
export function Bottom() {
  const [files, setFiles] = useState(FILES);
  const [selected, setSelected] = useState<Selection>(new Set());
  const count = selectionCount(selected, files.length);
  const clear = () => setSelected(new Set());
  return (
    <div style={{ display: "grid", width: "100%" }}>
      <Virtualizer layout={ListLayout} layoutOptions={{ rowHeight: 44 }}>
        <div style={{ display: "grid", height: 260 }}>
          <GridList
            id="selection-bar-files"
            aria-label="项目文件"
            items={files}
            selectionMode="multiple"
            selectedKeys={selected}
            onSelectionChange={setSelected}
          >
            {(file) => (
              <GridListItem textValue={file.name} description={file.meta}>
                {file.name}
              </GridListItem>
            )}
          </GridList>
        </div>
      </Virtualizer>
      <SelectionBar
        placement="bottom"
        selectedCount={count}
        onClear={clear}
        getFocusTarget={() => document.getElementById("selection-bar-files")}
      >
        <Button size="sm" variant="secondary" onPress={() => toast({ title: `已移动 ${count} 个文件`, tone: "success" })}>
          移动
        </Button>
        <Button size="sm" variant="secondary" onPress={() => toast({ title: `正在导出 ${count} 个文件` })}>
          导出
        </Button>
        <Button
          size="sm"
          variant="destructive"
          onPress={() => {
            const keys = selected === "all" ? new Set(files.map((file) => file.id)) : selected;
            setFiles((all) => all.filter((file) => !keys.has(file.id)));
            clear();
            toast({ title: `已删除 ${count} 个文件` });
          }}
        >
          删除
        </Button>
      </SelectionBar>
    </div>
  );
}

/**
 * 内联工具栏位于集合上方固定槽位，未选中任何项目时仍保留原高度，避免列表上下跳动。
 */
export function Inline() {
  const [selected, setSelected] = useState<Selection>(new Set(["file-1"]));
  const files = FILES.slice(0, 4);
  return (
    <div style={{ display: "grid", gap: "var(--space-3)", width: "100%" }}>
      <SelectionBar
        placement="inline"
        selectedCount={selectionCount(selected, files.length)}
        onClear={() => setSelected(new Set())}
        getFocusTarget={() => document.getElementById("selection-bar-inline-files")}
      >
        <Button size="sm" variant="secondary" onPress={() => toast({ title: "已标为已读", tone: "success" })}>
          标为已读
        </Button>
      </SelectionBar>
      <GridList
        id="selection-bar-inline-files"
        aria-label="待处理文件"
        items={files}
        selectionMode="multiple"
        selectedKeys={selected}
        onSelectionChange={setSelected}
      >
        {(file) => <GridListItem textValue={file.name}>{file.name}</GridListItem>}
      </GridList>
    </div>
  );
}
