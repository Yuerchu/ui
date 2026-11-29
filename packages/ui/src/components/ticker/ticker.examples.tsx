"use client";

import { BellIcon } from "../../lib/icons";
import { Ticker } from "./ticker";

const NOTICES = [
  { id: "1", text: "华东干线夜间班次发车时效规则已更新", href: "#rules" },
  { id: "2", text: "本周六 02:00–04:00 运单调度系统例行维护，期间暂停批量打单", href: "#maintenance" },
  { id: "3", text: "2026 年度运营周报数据口径说明已发布", href: "#report" },
];

/**
 * 默认每 4 秒轮播一次；鼠标悬停、焦点移入或点击暂停后停止自动切换，也可通过上下箭头手动翻阅。
 */
export function Basic() {
  return (
    <div style={{ width: "min(100%, 28rem)" }}>
      <Ticker items={NOTICES} icon={<BellIcon />} />
    </div>
  );
}
