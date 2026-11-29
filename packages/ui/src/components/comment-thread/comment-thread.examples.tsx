"use client";

import { useState } from "react";
import { Button } from "../button/button";
import type { CommentItem } from "./comment-thread";
import { CommentThread } from "./comment-thread";

// 相对时间按固定的“现在”算，文档每次打开都一样
const NOW = "2026-11-12T10:00:00+08:00";

const INITIAL: CommentItem[] = [
  {
    id: "c1",
    author: { name: "版务组", href: "#team" },
    content: <p>欢迎分享实测路况与营地坐标，发布商业带队广告将被折叠或移除。</p>,
    date: "2026-11-10T09:00:00+08:00",
    likes: 56,
    isPinned: true,
  },
  {
    id: "c2",
    author: { name: "周牧", href: "#zhoumu" },
    content: <p>五日重装线第一天在长坪沟木骡子扎营好，还是直接翻垭口到岔路口？</p>,
    date: "2026-11-12T08:10:00+08:00",
    likes: 23,
    replyCount: 3,
    replies: [
      { id: "c2-1", author: { name: "许清", href: "#xuqing" }, isByAuthor: true, content: "新手建议先在木骡子扎营适应海拔，次日清晨轻装翻垭口更稳妥。", date: "2026-11-12T08:40:00+08:00", likes: 12, isLiked: true },
      { id: "c2-2", author: { name: "顾远" }, replyTo: "许清", content: "同意，第一天少爬升能省下很多体力。", date: "2026-11-12T09:05:00+08:00", likes: 2 },
    ],
  },
  {
    id: "c3",
    author: { name: "陈默" },
    content: <p>请问第二天营地海拔大概多少，秋冬枯水期水源稳定吗？</p>,
    date: "2026-11-11T22:30:00+08:00",
    likes: 4,
  },
];

const MORE_REPLY: CommentItem = { id: "c2-3", author: { name: "周牧" }, replyTo: "顾远", content: "收到，那第一晚就定在木骡子营地。", date: "2026-11-12T09:30:00+08:00", likes: 0 };

/**
 * 徒步路线评论区：支持发表、内联回复、点赞、操作菜单、只看作者、排序切换、展开其余回复与分页。
 */
export function Basic() {
  const [comments, setComments] = useState(INITIAL);
  const [sort, setSort] = useState<"latest" | "hot">("latest");
  const [onlyAuthor, setOnlyAuthor] = useState(false);
  const [page, setPage] = useState(1);
  const [last, setLast] = useState("");
  const shown = [...comments]
    .filter((c) => !onlyAuthor || c.isByAuthor || c.replies?.some((r) => r.isByAuthor))
    .sort((a, b) => Number(!!b.isPinned) - Number(!!a.isPinned) || (sort === "hot" ? (b.likes ?? 0) - (a.likes ?? 0) : new Date(b.date).getTime() - new Date(a.date).getTime()));
  return (
    <div style={{ display: "grid", gap: "var(--space-3)", width: "100%" }}>
      <CommentThread
        comments={shown}
        total={128}
        sort={sort}
        onSortChange={setSort}
        onlyAuthor={onlyAuthor}
        onOnlyAuthorChange={setOnlyAuthor}
        now={NOW}
        composerTools={
          <>
            <Button variant="ghost" size="sm">表情</Button>
            <Button variant="ghost" size="sm">图片</Button>
          </>
        }
        onSubmit={(text, { replyTo }) => {
          const item: CommentItem = { id: `n${Date.now()}`, author: { name: "我" }, content: text, date: NOW, likes: 0 };
          setComments((list) =>
            replyTo
              ? list.map((c) => (c.id === replyTo.id || c.replies?.some((r) => r.id === replyTo.id)
                ? { ...c, replies: [...(c.replies ?? []), { ...item, replyTo: c.id === replyTo.id ? undefined : replyTo.author.name }], replyCount: (c.replyCount ?? c.replies?.length ?? 0) + 1 }
                : c))
              : [item, ...list],
          );
        }}
        menuItems={(c) => (c.author.name === "我" ? [{ id: "delete", label: "删除", tone: "danger" }] : [{ id: "report", label: "举报" }])}
        onMenuAction={(c, action) => setLast(`${action === "delete" ? "删除了" : "举报了"}${c.author.name}的评论`)}
        onLoadReplies={(c) => setComments((list) => list.map((x) => (x.id === c.id ? { ...x, replies: [...(x.replies ?? []), MORE_REPLY] } : x)))}
        page={page}
        totalPages={5}
        onPageChange={setPage}
      />
      <p>{last || `第 ${page} 页`}</p>
    </div>
  );
}

const ANSWERS: CommentItem[] = [
  { id: "a1", author: { name: "顾远" }, content: <p>营地东侧约两百米有常流溪水，建议携带滤水器再烧开饮用。</p>, date: "2026-11-12T08:30:00+08:00", likes: 8 },
  { id: "a2", author: { name: "许清", href: "#xuqing" }, content: <p>十月下旬夜间零下五度左右，溪边容易结冰，最好提前接水放进睡袋旁保温。</p>, date: "2026-11-12T09:10:00+08:00", likes: 21 },
];

/**
 * 问答帖采纳流程：采纳某条回答后，该条标记为“已采纳”并置顶到列表首位，其余回答的“采纳”按钮隐藏。
 */
export function Accept() {
  const [answers, setAnswers] = useState(ANSWERS);
  return (
    <div style={{ width: "100%" }}>
      <CommentThread
        heading="回答"
        headingLevel={3}
        comments={answers}
        total={answers.length}
        now={NOW}
        onSubmit={() => {}}
        onAccept={(c) => setAnswers((list) => [{ ...c, isAccepted: true }, ...list.filter((x) => x.id !== c.id)])}
      />
    </div>
  );
}

/**
 * 不同用户状态：游客需补充昵称（邮箱选填），未登录状态展示登录入口，禁言状态展示解禁说明。
 */
export function Viewers() {
  return (
    <div style={{ display: "grid", gap: "var(--space-8)", width: "100%" }}>
      <CommentThread viewer="guest" heading="游客" comments={[]} headingLevel={3} onSubmit={() => {}} />
      <CommentThread viewer="signedOut" heading="没登录" comments={INITIAL.slice(2)} total={1} headingLevel={3} now={NOW} signIn={<Button size="sm">登录</Button>} />
      <CommentThread viewer="muted" heading="被禁言" comments={[]} headingLevel={3} mutedMessage="你已被禁言，11月15日 10:00 解除。" />
    </div>
  );
}
