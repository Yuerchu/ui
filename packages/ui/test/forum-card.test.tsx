/*
 * ForumCard / ForumHeader：卡片命名、名称链接、今日新帖、统计 dl（紧凑数字）、最新一帖；
 * 头部标题、统计、版主（头像组隐藏、名字链接）、操作。
 */
import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { ForumCard, ForumHeader } from "../src/components/forum-card/forum-card";

afterEach(cleanup);

const NOW = "2026-11-12T10:00:00+08:00";

describe("ForumCard", () => {
  it("命名、链接、今日新帖、统计、最新一帖", () => {
    const { container } = render(
      <ForumCard name="重装长线" href="/f/backpacking" description="路线攻略与水源营地实测" threads={1820} posts={46210} today={23} now={NOW}
        latest={{ title: "川西五日路线", href: "/t/1", date: "2026-11-12T09:00:00+08:00" }} />,
    );
    const card = screen.getByRole("article", { name: "重装长线" });
    expect(within(card).getByRole("heading", { level: 3 })).toBeTruthy();
    expect(within(card).getByRole("link", { name: "重装长线" }).getAttribute("href")).toBe("/f/backpacking");
    expect(within(card).getByText("今日 +23")).toBeTruthy();
    expect([...container.querySelectorAll(".ui-forum-stat")].map((s) => s.textContent)).toEqual(["主题1820", "帖子4.6万"]);
    expect(within(card).getByRole("link", { name: "川西五日路线" }).getAttribute("href")).toBe("/t/1");
  });

  it("今日为 0 不显示；没有数字不出 dl", () => {
    const { container } = render(<ForumCard name="周末轻徒步" href="/f/dayhike" today={0} />);
    expect(container.querySelector(".ui-badge")).toBeNull();
    expect(container.querySelector("dl")).toBeNull();
  });
});

describe("ForumHeader", () => {
  it("标题、统计、版主、操作", () => {
    const { container } = render(
      <ForumHeader name="重装长线" threads={1820} posts={46210} followers={12650}
        moderators={[{ name: "沈野川", href: "/u/shenyechuan" }, { name: "唐语桐" }]} actions={<button type="button">发帖</button>} />,
    );
    expect(screen.getByRole("heading", { level: 1, name: "重装长线" })).toBeTruthy();
    expect([...container.querySelectorAll(".ui-forum-stat")].map((s) => s.textContent)).toEqual(["主题1820", "帖子4.6万", "关注1.3万"]);
    expect(container.querySelector(".ui-avatar-group")!.closest("[aria-hidden]")).toBeTruthy();
    expect(screen.getByRole("link", { name: "沈野川" }).getAttribute("href")).toBe("/u/shenyechuan");
    expect(container.querySelector(".ui-forum-header__moderator-names")!.textContent).toBe("沈野川、唐语桐");
    expect(screen.getByRole("button", { name: "发帖" })).toBeTruthy();
  });
});
