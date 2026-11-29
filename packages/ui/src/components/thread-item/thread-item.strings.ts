import { defineStrings } from "../../lib/i18n";

export const threadItemStrings = defineStrings(
  {
    pinned: "置顶",
    featured: "精华",
    solved: "已解决",
    poll: "投票",
    pending: "待审核",
    replies: "回复",
    views: "浏览",
    hotComment: "热评",
    lastReply: (v: { name: string }) => `${v.name} 最后回复`,
  },
  {
    pinned: "Pinned",
    featured: "Featured",
    solved: "Solved",
    poll: "Poll",
    pending: "Pending review",
    replies: "Replies",
    views: "Views",
    hotComment: "Top comment",
    lastReply: (v: { name: string }) => `Last reply by ${v.name}`,
  },
);
