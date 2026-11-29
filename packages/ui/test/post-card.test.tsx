/*
 * PostCard / PostList：article 以标题链接命名、角标、元信息（作者链接、紧凑数字、读屏名称）、
 * 各排法显示哪些信息、热榜是有序列表并自动编号、单独用时名次读作“第 N 名”。
 */
import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import type { PostCardPost } from "../src/components/post-card/post-card";
import { PostCard, PostList } from "../src/components/post-card/post-card";

afterEach(cleanup);

const NOW = "2026-11-12T10:00:00+08:00";
const post: PostCardPost = {
  title: "川西五日重装攻略",
  href: "/posts/chuanxi-trail",
  excerpt: "海拔爬升、水源与下撤方案",
  cover: "/trail.png",
  author: { name: "沈野川", href: "/u/shenyechuan" },
  category: { label: "路线" },
  date: "2026-11-12T08:00:00+08:00",
  views: 12650,
  likes: 864,
  comments: 92,
  isPinned: true,
  isPaid: true,
};

describe("PostCard", () => {
  it("article 的名称是标题（不含角标）；标题链接到文章；角标、摘要、作者链接、分类、时间、数字", () => {
    const { container } = render(<PostCard post={post} now={NOW} />);
    const article = screen.getByRole("article", { name: "川西五日重装攻略" });
    const heading = within(article).getByRole("heading", { level: 3 });
    expect(heading.textContent).toBe("置顶付费川西五日重装攻略");
    expect(within(heading).getByRole("link", { name: "川西五日重装攻略" }).getAttribute("href")).toBe("/posts/chuanxi-trail");
    expect(within(article).getByText("海拔爬升、水源与下撤方案")).toBeTruthy();
    expect(within(article).getByRole("link", { name: "沈野川" }).getAttribute("href")).toBe("/u/shenyechuan");
    expect(within(article).getByText("路线")).toBeTruthy();
    expect(article.querySelector("time")!.textContent).toMatch(/^2\s?小时前/);
    // 数字采用紧凑格式，前方带有仅读屏可见的名称前缀
    const stats = [...container.querySelectorAll(".ui-post-card__stat")].map((s) => s.textContent);
    expect(stats).toEqual(["阅读 1.3万", "点赞 864", "评论 92"]);
    // 仅读屏可见的文字放在行内元素内，应使用 span（a/p 内不能嵌套 div，否则会导致服务端渲染与水合不匹配）
    expect(container.querySelector(".ui-post-card span div")).toBeNull();
    // 文字排法没有缩略图
    expect(container.querySelector("img")).toBeNull();
  });

  it("media 和 card 显示封面（装饰图，alt 为空）；mini 只留时间和阅读数；ranked 只留阅读数", () => {
    const { container, rerender } = render(<PostCard post={post} variant="media" now={NOW} />);
    expect(container.querySelector("img")!.getAttribute("alt")).toBe("");
    rerender(<PostCard post={post} variant="mini" now={NOW} />);
    expect(container.querySelector("img")).toBeTruthy();
    expect(container.querySelector(".ui-post-card__excerpt")).toBeNull();
    expect(screen.queryByRole("link", { name: "沈野川" })).toBeNull();
    expect(container.querySelector("time")).toBeTruthy();
    expect([...container.querySelectorAll(".ui-post-card__stat")].map((s) => s.textContent)).toEqual(["阅读 1.3万"]);
    rerender(<PostCard post={post} variant="ranked" rank={2} now={NOW} />);
    expect(container.querySelector("img")).toBeNull();
    expect(container.querySelector("time")).toBeNull();
    expect([...container.querySelectorAll(".ui-post-card__stat")].map((s) => s.textContent)).toEqual(["阅读 1.3万"]);
  });

  it("单独的热榜卡片：名次读作“第 N 名”，前三名标出", () => {
    const { container } = render(<PostCard post={post} variant="ranked" rank={3} headingLevel={4} />);
    const rank = container.querySelector(".ui-post-card__rank")!;
    expect(rank.textContent).toBe("3第 3 名");
    expect(rank.hasAttribute("data-top")).toBe(true);
    expect(screen.getByRole("heading", { level: 4 })).toBeTruthy();
  });
});

describe("PostList", () => {
  it("ranked 是有序列表：每项自动编号，看得见的名次对读屏隐藏，第四名起不标强调", () => {
    const posts = ["一", "二", "三", "四"].map((t, i) => ({ title: `文章${t}`, href: `/p/${i}`, views: 100 - i }));
    render(
      <PostList variant="ranked" aria-label="热榜">
        {posts.map((p) => (
          <PostCard key={p.href} post={p} />
        ))}
      </PostList>,
    );
    const list = screen.getByRole("list", { name: "热榜" });
    expect(list.tagName).toBe("OL");
    const items = within(list).getAllByRole("listitem");
    expect(items.map((li) => li.querySelector(".ui-post-card__rank")!.textContent)).toEqual(["1", "2", "3", "4"]);
    expect(items[0]!.querySelector('.ui-post-card__rank [aria-hidden="true"]')).toBeTruthy();
    expect(items[2]!.querySelector("[data-top]")).toBeTruthy();
    expect(items[3]!.querySelector("[data-top]")).toBeNull();
  });

  it("其余排法是无序列表，排法传给每张卡片", () => {
    const { container } = render(
      <PostList variant="card" aria-label="精选">
        <PostCard post={post} now={NOW} />
        <PostCard post={{ ...post, href: "/p/2", title: "第二篇" }} now={NOW} />
      </PostList>,
    );
    expect(screen.getByRole("list", { name: "精选" }).tagName).toBe("UL");
    expect([...container.querySelectorAll(".ui-post-card")].map((a) => a.getAttribute("data-variant"))).toEqual(["card", "card"]);
    expect(container.querySelectorAll("img")).toHaveLength(2);
  });
});
