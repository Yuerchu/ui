"use client";

import type { ThreadInfo } from "./thread-item";
import { ThreadItem, ThreadList } from "./thread-item";

// 示例图片用内联 SVG 生成，不依赖外部素材
const cover = (sky: string, ground: string) =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="320" height="240" viewBox="0 0 320 240"><rect width="320" height="240" fill="${sky}"/><path d="M0 190 L90 110 L160 170 L240 90 L320 160 L320 240 L0 240 Z" fill="${ground}"/></svg>`,
  )}`;

// 相对时间按固定的“现在”算，文档每次打开都一样
const NOW = "2026-11-12T10:00:00+08:00";

const THREADS: ThreadInfo[] = [
  {
    title: "新人必读：版规和提问模板",
    href: "#rules",
    statuses: ["pinned"],
    author: { name: "版务组", href: "#team" },
    forum: { label: "站务", href: "#site" },
    date: "2026-10-01T09:00:00+08:00",
    replies: 86,
    views: 52840,
  },
  {
    title: "十月下旬走格聂南线，夜里最低温到多少，羽绒睡袋该带几百克？",
    href: "#genie-temp",
    statuses: ["solved"],
    excerpt: "计划月底五天重装穿格聂南线，担心垭口营地夜里降到零下十度，想确认下充绒量和防潮垫 R 值。",
    author: { name: "周牧", href: "#zhoumu" },
    forum: { label: "重装长线", href: "#backpacking" },
    date: "2026-11-11T20:10:00+08:00",
    replies: 42,
    views: 3210,
    hotComment: { author: "许清", text: "刚从格聂下来，800 克充绒加 R 值 4.5 的气垫刚好够用。" },
    lastReply: { author: "陈默", date: "2026-11-12T09:20:00+08:00" },
  },
  {
    title: "雨季冲锋衣压胶条开胶了，自己用热压贴补靠谱吗？",
    href: "#shell-repair",
    statuses: ["featured", "poll"],
    author: { name: "顾远" },
    forum: { label: "装备评测" },
    date: "2026-11-09T15:00:00+08:00",
    cover: cover("#fde68a", "#7c2d12"),
    replies: 318,
    views: 12650,
    lastReply: { author: "唐宁", date: "2026-11-12T09:55:00+08:00" },
  },
  {
    title: "转让九成新 55L 轻量化徒步背包（M 码）",
    href: "#pack-swap",
    statuses: ["pending"],
    author: { name: "宋砚秋" },
    forum: { label: "闲置装备" },
    date: "2026-11-12T09:40:00+08:00",
    replies: 0,
    views: 12,
  },
];

/**
 * 版块主题列表：展示置顶、已解决、精华、投票与待审核状态徽章，以及热评摘录、统计数字、最后回复与缩略图。
 */
export function Basic() {
  return (
    <ThreadList aria-label="全部帖子">
      {THREADS.map((thread) => (
        <ThreadItem key={thread.href} thread={thread} now={NOW} />
      ))}
    </ThreadList>
  );
}

/**
 * 窄容器布局：置于 22rem 宽的侧栏内时，依据容器宽度自动切换为窄排法，回复数与浏览数排至正文下方。
 */
export function Narrow() {
  return (
    <div style={{ width: "min(100%, 22rem)" }}>
      <ThreadList aria-label="侧栏里的帖子">
        {THREADS.slice(1, 3).map((thread) => (
          <ThreadItem key={thread.href} thread={thread} now={NOW} headingLevel={4} />
        ))}
      </ThreadList>
    </div>
  );
}
