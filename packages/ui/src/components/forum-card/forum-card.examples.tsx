"use client";

import { Button } from "../button/button";
import { ToggleButton } from "../toggle-button/toggle-button";
import { ForumCard, ForumHeader } from "./forum-card";

// 相对时间按固定的“现在”算，文档每次打开都一样
const NOW = "2026-11-12T10:00:00+08:00";

// 示例图标：纯色块加一个字，不依赖外部素材
const icon = (color: string, text: string) => (
  <svg viewBox="0 0 40 40" aria-hidden="true">
    <rect width="40" height="40" fill={color} />
    <text x="20" y="26" fontSize="16" textAnchor="middle" fill="#fff">{text}</text>
  </svg>
);

/**
 * 版块索引网格：展示版块图标、简介、统计、今日新帖与最新回复链接，整张卡片可跳转至对应版块。
 */
export function Cards() {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 15rem), 1fr))", gap: "var(--space-4)", width: "100%" }}>
      <ForumCard name="重装长线" href="#backpacking" icon={icon("#1d4ed8", "线")} description="高原穿越、多日重装路线攻略与水源营地实测。" threads={1820} posts={46210} today={23} now={NOW}
        latest={{ title: "鳌太禁行后，川西有哪些替代的五日重装线？", href: "#chuanxi", date: "2026-11-12T09:20:00+08:00" }} />
      <ForumCard name="周末轻徒步" href="#dayhike" icon={icon("#047857", "郊")} description="一日往返古道、近郊步道打卡与公共交通接驳。" threads={960} posts={18830} today={5} now={NOW}
        latest={{ title: "秋末银杏古道周末包车拼团攻略", href: "#ginkgo", date: "2026-11-12T07:40:00+08:00" }} />
      <ForumCard name="装备评测" href="#gear" icon={icon("#b45309", "装")} description="帐篷睡袋、冲锋衣与轻量化背负实测体验。" threads={4310} posts={120400} now={NOW}
        latest={{ title: "实测三款防风炉头在海拔四千米的烧水效率", href: "#stove", date: "2026-11-12T09:55:00+08:00" }} />
    </div>
  );
}

/**
 * 版块详情页顶部栏：展示大图标、版块名称、简介、统计、版主与关注/发帖操作。
 */
export function Header() {
  return (
    <div style={{ width: "100%" }}>
      <ForumHeader
        name="重装长线"
        headingLevel={2}
        icon={icon("#1d4ed8", "线")}
        description="高原穿越、多日重装路线攻略与水源营地实测。发帖前可先检索置顶路书汇总。"
        threads={1820}
        posts={46210}
        followers={12650}
        moderators={[{ name: "沈野川", href: "#shenyechuan" }, { name: "唐语桐", href: "#tangyutong" }]}
        actions={
          <>
            <ToggleButton>关注</ToggleButton>
            <Button>发帖</Button>
          </>
        }
      />
    </div>
  );
}
