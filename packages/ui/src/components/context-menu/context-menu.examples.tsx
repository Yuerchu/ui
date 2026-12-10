"use client";

import { useState } from "react";
import { CopyIcon, PenIcon } from "../../lib/icons";
import { Button } from "../button/button";
import { FileIcon } from "../file-icon/file-icon";
import { Menu, MenuItem, MenuSeparator } from "../menu/menu";
import { TextArea } from "../text-area/text-area";
import { ContextMenuTrigger } from "./context-menu";
import { Grid } from "../grid/grid";
import { Stack } from "../stack/stack";

const FILES = ["季度报告.pdf", "部署记录.csv", "logo.svg"];

/**
 * 点击文件按钮可直接打开；通过右键、触屏长按或聚焦后按 Shift + F10 可在指针位置弹出快捷菜单。
 */
export function Files() {
  const [last, setLast] = useState("");
  return (
    <Grid style={{ width: "100%" }}>
      <Stack direction="horizontal" gap={2} wrap>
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
      </Stack>
      <p aria-live="polite" style={{ margin: 0 }}>
        {last ? `执行了 ${last}` : "在文件上点右键试试。"}
      </p>
    </Grid>
  );
}

/**
 * 任意容器触发区（`render`）、条件否决与触屏让位：容器本身不加 `tabIndex`，桌面端划选文字后右键仍保留选区；在输入框上右键时由调用方 `preventDefault()` 否决打开或通过 `touchBehavior="native"` 让给原生长按菜单。
 */
export function ContainerAndVeto() {
  const [status, setStatus] = useState("划选下方文字后右键可复制选中内容；在备注框内右键会被否决。");
  const [selected, setSelected] = useState("");
  return (
    <Grid style={{ width: "100%" }}>
      <ContextMenuTrigger
        touchBehavior="native"
        render={(props) => (
          <Grid
            {...props}
            onContextMenu={(event) => {
              if ((event.target as Element).closest("textarea, input")) {
                event.preventDefault();
                setStatus("已否决自定义菜单（输入框区域）");
                return;
              }
              setSelected(window.getSelection()?.toString().trim() ?? "");
              props.onContextMenu(event);
            }}
            style={{ padding: "var(--space-4)", border: "1px solid var(--border)", borderRadius: "var(--radius-panel)", background: "var(--surface)" }}
          >
            <p style={{ margin: 0 }}>冷链 3 号仓于 09:42 完成例行巡检，温湿度曲线平稳，无异常告警。</p>
            <TextArea label="巡检备注" defaultValue="复核传感器校准记录" rows={2} />
          </Grid>
        )}
      >
        <Menu
          aria-label="消息操作"
          onAction={(key) => {
            if (key === "copy") setStatus(selected ? `已复制选中内容：${selected}` : "已复制整条消息");
            else setStatus("已引用该巡检记录");
          }}
        >
          <MenuItem id="copy" icon={<CopyIcon />}>
            复制文字
          </MenuItem>
          <MenuItem id="quote">引用回复</MenuItem>
        </Menu>
      </ContextMenuTrigger>
      <p aria-live="polite" style={{ margin: 0 }}>
        {status}
      </p>
    </Grid>
  );
}
