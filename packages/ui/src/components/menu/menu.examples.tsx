"use client";

import { useState } from "react";
import type { Selection } from "react-aria-components";
import { CopyIcon, SearchIcon, XIcon } from "../../lib/icons";
import { Button } from "../button/button";
import { Menu, MenuItem, MenuSection, MenuSeparator, MenuTrigger, SubmenuTrigger } from "./menu";

/**
 * 基础操作菜单，包含常规条目与末尾的危险操作。
 */
export function Basic() {
  const [last, setLast] = useState("");
  return (
    <>
      <MenuTrigger>
        <Button variant="secondary">项目操作</Button>
        <Menu variant="popover" onAction={(key) => setLast(String(key))}>
          <MenuItem id="rename" tone="default">
            重命名
          </MenuItem>
          <MenuItem id="duplicate">创建副本</MenuItem>
          <MenuItem id="archive">归档</MenuItem>
          <MenuSeparator />
          <MenuItem id="delete" tone="danger">
            删除项目
          </MenuItem>
        </Menu>
      </MenuTrigger>
      <p aria-live="polite">{last ? `执行了：${last}` : ""}</p>
    </>
  );
}

/**
 * 发票票面编辑菜单，展示图标、快捷键提示、说明文字与禁用态。
 */
export function WithIconsAndShortcuts() {
  return (
    <MenuTrigger>
      <Button variant="secondary">票面操作</Button>
      <Menu>
        <MenuItem icon={<CopyIcon />} shortcut="⌘C">
          复制纳税人识别号
        </MenuItem>
        <MenuItem icon={<SearchIcon />} shortcut="⌘F" description="在往来单位名录中快速检索">
          查找购方抬头
        </MenuItem>
        <MenuItem icon={<XIcon />} isDisabled>
          清空备注栏
        </MenuItem>
      </Menu>
    </MenuTrigger>
  );
}

/**
 * 分组单选与多选菜单，选择后保持菜单打开以便继续勾选。
 */
export function Selection() {
  const [sort, setSort] = useState<Selection>(new Set(["issuedAt"]));
  const [show, setShow] = useState<Selection>(new Set(["taxId"]));
  return (
    <MenuTrigger>
      <Button variant="secondary">台账视图</Button>
      <Menu>
        <MenuSection header="排序方式" selectionMode="single" selectedKeys={sort} onSelectionChange={setSort}>
          <MenuItem id="issuedAt">按开票日期</MenuItem>
          <MenuItem id="amount">按不含税金额</MenuItem>
          <MenuItem id="buyer">按购方名称</MenuItem>
        </MenuSection>
        <MenuSeparator />
        <MenuSection header="显示字段" selectionMode="multiple" selectedKeys={show} onSelectionChange={setShow}>
          <MenuItem id="taxId">纳税人识别号</MenuItem>
          <MenuItem id="voided">已作废发票</MenuItem>
        </MenuSection>
      </Menu>
    </MenuTrigger>
  );
}

/**
 * 带二级子菜单与链接条目的分享菜单。
 */
export function Submenu() {
  return (
    <MenuTrigger>
      <Button variant="secondary">分享</Button>
      <Menu>
        <MenuItem>复制链接</MenuItem>
        <SubmenuTrigger>
          <MenuItem>导出为</MenuItem>
          <Menu>
            <MenuItem>PDF</MenuItem>
            <MenuItem>OFD 电子发票</MenuItem>
            <MenuItem>Excel 明细</MenuItem>
          </Menu>
        </SubmenuTrigger>
        <MenuItem href="/components/menu">在新页面打开</MenuItem>
      </Menu>
    </MenuTrigger>
  );
}

/** 内联菜单：不弹第二层，行尾显示当前值。适合放进抽屉里的操作面板。 */
export function Inline() {
  const [effort, setEffort] = useState("高");
  return (
    <Menu variant="inline" aria-label="操作面板" onAction={(key) => { if (key === "low" || key === "high") setEffort(key === "low" ? "低" : "高"); }}>
      <MenuItem id="high" trailing={effort}>思考强度</MenuItem>
      <MenuItem id="low">改成低</MenuItem>
    </Menu>
  );
}
