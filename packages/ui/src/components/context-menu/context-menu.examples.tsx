"use client";

import { useState } from "react";
import { CopyIcon, PenIcon } from "../../lib/icons";
import { Button } from "../button/button";
import { FileIcon } from "../file-icon/file-icon";
import { Menu, MenuItem, MenuSeparator } from "../menu/menu";
import { ContextMenuTrigger } from "./context-menu";

const FILES = ["季度报告.pdf", "部署记录.csv", "logo.svg"];

/**
 * 点击文件按钮可直接打开；通过右键、触屏长按或聚焦后按 Shift + F10 可在指针位置弹出快捷菜单。
 */
export function Files() {
  const [last, setLast] = useState("");
  return (
    <div style={{ display: "grid", gap: 12, width: "100%" }}>
      <div style={{ display: "flex", flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
        {FILES.map((name) => (
          <ContextMenuTrigger key={name}>
            <Button variant="secondary" icon={<FileIcon name={name} />} onPress={() => setLast(`打开：${name}`)}>
              {name}
            </Button>
            <Menu onAction={(key) => setLast(`${String(key)}：${name}`)}>
              <MenuItem id="重命名" icon={<PenIcon />}>
                重命名
              </MenuItem>
              <MenuItem id="复制链接" icon={<CopyIcon />} shortcut="⌘L">
                复制链接
              </MenuItem>
              <MenuSeparator />
              <MenuItem id="删除" tone="danger">
                删除
              </MenuItem>
            </Menu>
          </ContextMenuTrigger>
        ))}
      </div>
      <p aria-live="polite" style={{ margin: 0 }}>
        {last ? `执行了 ${last}` : "在文件上点右键试试。"}
      </p>
    </div>
  );
}
