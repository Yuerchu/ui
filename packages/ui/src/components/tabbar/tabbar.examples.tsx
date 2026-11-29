"use client";

import { BellIcon, PanelLeftIcon, PlusIcon, SearchIcon } from "../../lib/icons";
import { Avatar } from "../avatar/avatar";
import { Button } from "../button/button";
import { Tabbar } from "./tabbar";

const ITEMS = [
  { id: "workbench", label: "工作台", href: "#workbench", icon: <PanelLeftIcon /> },
  { id: "samples", label: "标本查验", href: "#samples", icon: <SearchIcon />, badge: true },
  { id: "messages", label: "消息", href: "#messages", icon: <BellIcon />, badge: 3 },
  { id: "duty", label: "值班", href: "#duty", icon: <Avatar name="周明远" size="sm" isDecorative /> },
];

/**
 * 医院检验科移动端底部导航栏，包含四个页面入口、红点与数字角标及居中的扫码登记按钮。
 */
export function Basic() {
  return (
    <div style={{ width: "min(100%, 24rem)" }}>
      <Tabbar
        isFixed={false}
        items={ITEMS}
        currentId="workbench"
        centerAction={<Button size="lg" icon={<PlusIcon />} aria-label="扫码登记" />}
      />
    </div>
  );
}
