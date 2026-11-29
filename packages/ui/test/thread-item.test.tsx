/*
 * ThreadItem / ThreadList：article 以标题命名、状态徽章顺序、标题链接、作者和版块链接、热评、最后回复、
 * 回复和浏览的 dl（紧凑数字）、待审核标记、缩略图装饰、列表。
 */
import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import type { ThreadInfo } from "../src/components/thread-item/thread-item";
import { ThreadItem, ThreadList } from "../src/components/thread-item/thread-item";

afterEach(cleanup);

const NOW = "2026-11-12T10:00:00+08:00";
const thread: ThreadInfo = {
  title: "格聂南线装备咨询",
  href: "/t/1",
  statuses: ["featured", "solved"],
  excerpt: "垭口夜间气温确认",
  cover: "/c.png",
  author: { name: "周牧", href: "/u/zhoumu" },
  forum: { label: "重装长线", href: "/f/backpacking" },
  date: "2026-11-12T08:00:00+08:00",
  replies: 42,
  views: 53210,
  hotComment: { author: "许清", text: "带 800 克羽绒睡袋" },
  lastReply: { author: "陈默", date: "2026-11-12T09:30:00+08:00" },
};

describe("ThreadItem", () => {
  it("命名、状态、链接、热评、最后回复、数字", () => {
    const { container } = render(<ThreadItem thread={thread} now={NOW} />);
    const article = screen.getByRole("article", { name: "格聂南线装备咨询" });
    const heading = within(article).getByRole("heading", { level: 3 });
    expect([...heading.querySelectorAll(".ui-badge")].map((b) => b.textContent)).toEqual(["精华", "已解决"]);
    expect(within(heading).getByRole("link", { name: "格聂南线装备咨询" }).getAttribute("href")).toBe("/t/1");
    expect(within(article).getByRole("link", { name: "周牧" }).getAttribute("href")).toBe("/u/zhoumu");
    expect(within(article).getByRole("link", { name: "重装长线" }).getAttribute("href")).toBe("/f/backpacking");
    expect(container.querySelector(".ui-thread-item__hot")!.textContent).toBe("热评许清：带 800 克羽绒睡袋");
    expect(container.querySelector(".ui-thread-item__last")!.textContent).toMatch(/^陈默 最后回复，30\s?分钟前/);
    expect([...container.querySelectorAll(".ui-thread-item__stat")].map((s) => s.textContent)).toEqual(["回复42", "浏览5.3万"]);
    expect(container.querySelector("img")!.getAttribute("alt")).toBe("");
    expect(article.hasAttribute("data-pending")).toBe(false);
  });

  it("待审核整行标记；没有数字时不出 dl", () => {
    const { container } = render(<ThreadItem thread={{ title: "转让徒步背包", href: "/t/2", statuses: ["pending"], author: { name: "宋砚秋" }, date: NOW }} now={NOW} headingLevel={2} />);
    expect(screen.getByRole("article", { name: "转让徒步背包" }).hasAttribute("data-pending")).toBe(true);
    expect(screen.getByRole("heading", { level: 2 })).toBeTruthy();
    expect(container.querySelector("dl")).toBeNull();
  });

  it("ThreadList：有名称的 ul，每项一个 li", () => {
    render(
      <ThreadList aria-label="全部帖子">
        <ThreadItem thread={thread} now={NOW} />
        <ThreadItem thread={{ ...thread, href: "/t/3", title: "第二帖" }} now={NOW} />
      </ThreadList>,
    );
    const list = screen.getByRole("list", { name: "全部帖子" });
    expect(within(list).getAllByRole("listitem")).toHaveLength(2);
  });
});
