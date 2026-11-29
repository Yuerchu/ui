import { defineStrings } from "../../lib/i18n";

export const postCardStrings = defineStrings(
  {
    pinned: "置顶",
    paid: "付费",
    views: "阅读",
    likes: "点赞",
    comments: "评论",
    rank: (v: { rank: number }) => `第 ${v.rank} 名`,
  },
  {
    pinned: "Pinned",
    paid: "Paid",
    views: "Views",
    likes: "Likes",
    comments: "Comments",
    rank: (v: { rank: number }) => `No. ${v.rank}`,
  },
);
