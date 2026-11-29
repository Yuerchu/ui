import { defineStrings } from "../../lib/i18n";

export const forumCardStrings = defineStrings(
  {
    threads: "主题",
    posts: "帖子",
    followers: "关注",
    today: (v: { count: string }) => `今日 +${v.count}`,
    latest: "最新",
    moderators: "版主",
  },
  {
    threads: "Topics",
    posts: "Posts",
    followers: "Followers",
    today: (v: { count: string }) => `+${v.count} today`,
    latest: "Latest",
    moderators: "Moderators",
  },
);
