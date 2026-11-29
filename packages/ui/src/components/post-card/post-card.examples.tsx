"use client";

import type { PostCardPost } from "./post-card";
import { PostCard, PostList } from "./post-card";

// 示例图片用内联 SVG 生成，不依赖外部素材
const cover = (sky: string, ground: string) =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="400" viewBox="0 0 640 400"><rect width="640" height="400" fill="${sky}"/><path d="M0 310 L150 190 L260 280 L390 150 L540 290 L640 230 L640 400 L0 400 Z" fill="${ground}"/></svg>`,
  )}`;

// 相对时间按固定的“现在”算，文档每次打开都一样
const NOW = "2026-11-12T10:00:00+08:00";

const POSTS: PostCardPost[] = [
  {
    title: "社区公约更新：发帖前请先读这一篇",
    href: "#rules",
    excerpt: "整理了最近一个月的反馈，转载、广告和求助帖的规则有调整，违规的处理方式也写得更清楚了。",
    cover: cover("#dbeafe", "#1e3a8a"),
    author: { name: "版务组", href: "#team" },
    category: { label: "公告", href: "#notice" },
    date: "2026-11-01T09:00:00+08:00",
    views: 52840,
    comments: 316,
    isPinned: true,
  },
  {
    title: "川西五日重装路线实测：营地坐标、水源与下撤点整理",
    href: "#chuanxi-trail",
    excerpt: "整理了五天行程的海拔爬升曲线、木骡子及周边营地的水源实测，以及恶劣天气下的下撤方案。",
    cover: cover("#fde68a", "#7c2d12"),
    author: { name: "沈野川", href: "#shenyechuan" },
    category: { label: "路线", href: "#trails" },
    date: "2026-11-12T08:20:00+08:00",
    views: 12650,
    likes: 864,
    comments: 92,
  },
  {
    title: "独立乐队首张全长专辑制作手记：录音室预算与发行复盘",
    href: "#indie-album",
    excerpt: "从排练房编曲到母带缩混的真实时间表，记录棚时分配、黑胶压片起订量与现场首演的成本明细。",
    cover: cover("#dcfce7", "#14532d"),
    author: { name: "唐语桐" },
    category: { label: "音乐" },
    date: "2026-11-11T21:40:00+08:00",
    views: 30210,
    likes: 2310,
    comments: 410,
    isPaid: true,
  },
  {
    title: "代码审阅中的批注清单：上线前最容易漏掉的五个边界",
    href: "#code-review-checklist",
    excerpt: "结合近期文档与接口联调的审阅记录，梳理空状态回退、键盘焦点顺序和异步竞态等高频遗漏点。",
    cover: cover("#e0e7ff", "#312e81"),
    author: { name: "顾远" },
    category: { label: "工程" },
    date: "2026-11-09T15:00:00+08:00",
    views: 4380,
    likes: 215,
    comments: 37,
  },
];

/**
 * 纯文字列表：置顶和付费内容显示对应角标，作者与分类保留独立跳转能力，点击其余区域进入文章详情。
 */
export function Basic() {
  return (
    <PostList variant="text" aria-label="最新文章">
      {POSTS.map((post) => (
        <PostCard key={post.href} post={post} now={NOW} />
      ))}
    </PostList>
  );
}

/**
 * 左文右图列表：信息流常用布局，窄屏下缩略图自动缩放而不会挤压正文排版。
 */
export function Media() {
  return (
    <PostList variant="media" aria-label="推荐">
      {POSTS.slice(1).map((post) => (
        <PostCard key={post.href} post={post} now={NOW} />
      ))}
    </PostList>
  );
}

/**
 * 封面网格卡片：随容器宽度自动换行排列，悬停时展示边框与阴影反馈。
 */
export function Cards() {
  return (
    <PostList variant="card" aria-label="精选">
      {POSTS.slice(1).map((post) => (
        <PostCard key={post.href} post={post} now={NOW} />
      ))}
    </PostList>
  );
}

/**
 * 侧栏组合：展示迷你条目（缩略图、标题、时间与阅读数）以及有序列表热榜（高亮前三名）。
 */
export function Sidebar() {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(16rem, 1fr))", gap: "var(--space-8)", width: "100%" }}>
      <section aria-labelledby="example-post-related">
        <h3 id="example-post-related" style={{ margin: "0 0 var(--space-3)" }}>相关文章</h3>
        <PostList variant="mini">
          {POSTS.slice(0, 3).map((post) => (
            <PostCard key={post.href} post={post} headingLevel={4} now={NOW} />
          ))}
        </PostList>
      </section>
      <section aria-labelledby="example-post-hot">
        <h3 id="example-post-hot" style={{ margin: "0 0 var(--space-3)" }}>本周热榜</h3>
        <PostList variant="ranked">
          {[...POSTS].sort((a, b) => (b.views ?? 0) - (a.views ?? 0)).map((post) => (
            <PostCard key={post.href} post={post} headingLevel={4} now={NOW} />
          ))}
        </PostList>
      </section>
    </div>
  );
}
