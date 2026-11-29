"use client";

import { useState } from "react";
import type { Selection } from "react-aria-components";
import { ListLayout, useListData, Virtualizer } from "react-aria-components";
import { MoreIcon } from "../../lib/icons";
import { Avatar } from "../avatar/avatar";
import { Button } from "../button/button";
import { EmptyState } from "../empty-state/empty-state";
import { Menu, MenuItem, MenuTrigger } from "../menu/menu";
import { SelectionBar } from "../selection-bar/selection-bar";
import { toast } from "../toast/toast";
import { GridList, GridListItem } from "./grid-list";

const FILES = [
  { id: "a", name: "季度报告.pdf", meta: "2.4 MB · 昨天" },
  { id: "b", name: "设计稿.fig", meta: "18 MB · 3 天前" },
  { id: "c", name: "合同扫描件.png", meta: "860 KB · 上周" },
];

function FileActions({ name }: { name: string }) {
  return (
    <MenuTrigger>
      <Button size="sm" variant="ghost" icon={<MoreIcon />} aria-label={`${name} 的更多操作`} />
      <Menu>
        <MenuItem id="download">下载</MenuItem>
        <MenuItem id="rename">重命名</MenuItem>
        <MenuItem id="delete" tone="danger">
          删除
        </MenuItem>
      </Menu>
    </MenuTrigger>
  );
}

/**
 * 多选列表，每行带有勾选框与行末“更多”操作菜单。
 */
export function Files() {
  const [files, setFiles] = useState(FILES);
  const [selected, setSelected] = useState<Selection>(new Set(["b"]));
  const count = selected === "all" ? files.length : selected.size;
  return (
    <div>
      <GridList
        id="grid-list-files"
        aria-label="文件"
        items={files}
        selectionMode="multiple"
        selectedKeys={selected}
        onSelectionChange={setSelected}
      >
        {(file) => (
          <GridListItem textValue={file.name} description={file.meta} actions={<FileActions name={file.name} />}>
            {file.name}
          </GridListItem>
        )}
      </GridList>
      <SelectionBar selectedCount={count} onClear={() => setSelected(new Set())} getFocusTarget={() => document.getElementById("grid-list-files")}>
        <Button
          size="sm"
          variant="destructive"
          onPress={() => {
            const keys = selected === "all" ? new Set(files.map((file) => file.id)) : selected;
            setFiles((all) => all.filter((file) => !keys.has(file.id)));
            setSelected(new Set());
            toast({ title: `已删除 ${count} 个文件` });
          }}
        >
          删除
        </Button>
      </SelectionBar>
    </div>
  );
}

const PHOTOS = Array.from({ length: 12 }, (_, i) => ({ id: `p${i + 1}`, name: `照片 ${String(i + 1).padStart(2, "0")}.jpg`, meta: `${(1.2 + i * 0.3).toFixed(1)} MB` }));
const LOGS = Array.from({ length: 80 }, (_, i) => ({ id: `log-${i + 1}`, name: `构建 #${i + 1}` }));

const count = (selection: Selection, total: number) => (selection === "all" ? total : selection.size);

/**
 * 框选：在行右边的空白处按住鼠标竖着拖，选中经过的行；按住 Ctrl / ⌘ / Shift 追加；拖到边缘自动滚动，Esc 取消。
 */
export function Marquee() {
  const [selected, setSelected] = useState<Selection>(new Set());
  return (
    <div style={{ display: "grid", gap: "var(--space-2)", width: "100%" }}>
      <div style={{ display: "grid", height: 260 }}>
        <GridList aria-label="照片" items={PHOTOS} selectionMode="multiple" allowsMarqueeSelection selectedKeys={selected} onSelectionChange={setSelected}>
          {(photo) => <GridListItem textValue={photo.name} description={photo.meta}>{photo.name}</GridListItem>}
        </GridList>
      </div>
      <p>已选 {count(selected, PHOTOS.length)} 张</p>
    </div>
  );
}

/**
 * 虚拟滚动结合框选：80 行构建记录仅渲染可视区域；传入 items 后，框选经过但已滚出视口的行也会被选中。
 */
export function MarqueeVirtual() {
  const [selected, setSelected] = useState<Selection>(new Set());
  return (
    <div style={{ display: "grid", gap: "var(--space-2)", width: "100%" }}>
      <Virtualizer layout={ListLayout} layoutOptions={{ rowHeight: 44 }}>
        <div style={{ display: "grid", height: 260 }}>
          <GridList aria-label="构建记录" items={LOGS} selectionMode="multiple" allowsMarqueeSelection selectedKeys={selected} onSelectionChange={setSelected}>
            {(log) => <GridListItem>{log.name}</GridListItem>}
          </GridList>
        </div>
      </Virtualizer>
      <p>已选 {count(selected, LOGS.length)} 条</p>
    </div>
  );
}

/**
 * 触屏或手写笔横向滑动露出快捷操作，鼠标、键盘与读屏用户可通过行末“更多操作”菜单触发。
 */
export function Swipe() {
  const [mails, setMails] = useState([
    { id: "1", from: "顾明", subject: "下周发布计划", unread: true },
    { id: "2", from: "许涛", subject: "证书续期提醒", unread: true },
    { id: "3", from: "宋佳", subject: "季度报告初稿", unread: false },
  ]);
  const remove = (id: string) => setMails((list) => list.filter((m) => m.id !== id));
  return (
    <GridList aria-label="收件箱" items={mails} renderEmptyState={() => <EmptyState size="sm" heading="收件箱空了" />}>
      {(mail) => (
        <GridListItem
          textValue={mail.subject}
          description={`${mail.from}${mail.unread ? " · 未读" : ""}`}
          swipeActions={{
            leading: [
              {
                id: "read",
                label: mail.unread ? "标为已读" : "标为未读",
                tone: "accent",
                keepsRow: true,
                onAction: () => setMails((list) => list.map((m) => (m.id === mail.id ? { ...m, unread: !m.unread } : m))),
              },
            ],
            trailing: [
              { id: "delete", label: "删除", tone: "danger", onAction: () => remove(mail.id) },
              { id: "archive", label: "归档", onAction: () => remove(mail.id) },
            ],
          }}
        >
          {mail.subject}
        </GridListItem>
      )}
    </GridList>
  );
}

/**
 * 加载状态：尚无数据时渲染骨架占位（loadingItemCount 可设为上次项数或分页大小），快速完成加载时不会闪烁，列表会自动标记 aria-busy。
 */
export function Loading() {
  const [isLoading, setLoading] = useState(true);
  return (
    <div style={{ display: "grid", gap: "var(--space-3)" }}>
      <div>
        <Button variant="secondary" size="sm" onPress={() => setLoading((v) => !v)}>
          {isLoading ? "加载完成" : "重新加载"}
        </Button>
      </div>
      <GridList aria-label="文件" items={isLoading ? [] : FILES} isLoading={isLoading} loadingItemCount={FILES.length} loadingLabel="正在加载文件">
        {(file) => (
          <GridListItem textValue={file.name} description={file.meta}>
            {file.name}
          </GridListItem>
        )}
      </GridList>
    </div>
  );
}

/**
 * 单选模式，选中项行末显示勾选标记。
 */
export function Single() {
  return (
    <GridList aria-label="课程负责人" selectionMode="single" defaultSelectedKeys={["su"]} disabledKeys={["zheng"]}>
      <GridListItem id="lu" textValue="陆川">
        <Avatar name="陆川" size="sm" isDecorative /> 陆川
      </GridListItem>
      <GridListItem id="su" textValue="苏晴">
        <Avatar name="苏晴" size="sm" isDecorative /> 苏晴
      </GridListItem>
      <GridListItem id="zheng" textValue="郑远（已调岗）">
        <Avatar name="郑远" size="sm" isDecorative /> 郑远（已调岗）
      </GridListItem>
    </GridList>
  );
}

/**
 * 网格排布，适合展示微服务模板等卡片内容。
 */
export function Grid() {
  return (
    <GridList aria-label="服务模板" layout="grid" selectionMode="single" defaultSelectedKeys={["gateway"]}>
      <GridListItem id="blank">空白服务</GridListItem>
      <GridListItem id="gateway">HTTP 网关</GridListItem>
      <GridListItem id="scheduler">定时调度</GridListItem>
      <GridListItem id="consumer">消息消费者</GridListItem>
    </GridList>
  );
}

/**
 * 使用 EmptyState 替换默认的“暂无内容”空状态提示。
 */
export function Empty() {
  return (
    <GridList
      aria-label="通知"
      items={[] as { id: string }[]}
      renderEmptyState={() => <EmptyState size="sm" headingLevel={3} heading="暂无通知" description="有新的审批提醒或系统通知时会在这里显示。" />}
    >
      {(item) => <GridListItem>{item.id}</GridListItem>}
    </GridList>
  );
}

/**
 * 传入 onReorder 启用拖动排序，支持鼠标拖拽手柄与键盘上下移动，配合 useListData 维护顺序。
 */
export function Reorder() {
  const list = useListData({
    initialItems: [
      { id: "design", name: "确认设计稿" },
      { id: "api", name: "接口联调" },
      { id: "test", name: "补测试" },
      { id: "release", name: "发布" },
    ],
  });
  return (
    <GridList
      aria-label="待办"
      items={list.items}
      onReorder={(keys, target) => (target.position === "before" ? list.moveBefore(target.key, keys) : list.moveAfter(target.key, keys))}
    >
      {(item) => <GridListItem>{item.name}</GridListItem>}
    </GridList>
  );
}
