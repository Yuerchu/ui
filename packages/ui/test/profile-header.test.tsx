/*
 * ProfileHeader：header 地标、昵称标题带角标含义、头像对读屏隐藏、封面装饰图、徽章、简介、统计 dl 和链接、操作；
 * Avatar 的 xl 尺寸。
 */
import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { Avatar } from "../src/components/avatar/avatar";
import { ProfileHeader } from "../src/components/profile-header/profile-header";

afterEach(cleanup);

describe("ProfileHeader", () => {
  it("标题、角标含义、头像隐藏、封面、徽章、简介、统计、操作", () => {
    const { container } = render(
      <ProfileHeader
        name="唐语桐"
        cover="/cover.png"
        avatarBadge={<svg />}
        avatarBadgeLabel="已认证"
        badges={<span>独立音乐人</span>}
        bio="记录编曲与巡演日常"
        meta={<span>成都</span>}
        stats={[{ label: "粉丝", value: "1.2万", href: "/followers" }, { label: "获赞", value: "4.8万" }]}
        actions={<button type="button">关注</button>}
      />,
    );
    const header = screen.getByRole("banner");
    expect(within(header).getByRole("heading", { level: 1 }).textContent).toBe("唐语桐，已认证");
    expect(container.querySelector(".ui-avatar")!.getAttribute("aria-hidden")).toBe("true");
    expect(container.querySelector(".ui-avatar")!.getAttribute("data-size")).toBe("xl");
    expect(container.querySelector(".ui-profile-header__cover img")!.getAttribute("alt")).toBe("");
    expect(within(header).getByText("独立音乐人")).toBeTruthy();
    expect(within(header).getByText("记录编曲与巡演日常")).toBeTruthy();
    expect(within(header).getByText("成都")).toBeTruthy();
    expect([...container.querySelectorAll("dt")].map((d) => d.textContent)).toEqual(["粉丝", "获赞"]);
    expect(within(header).getByRole("link", { name: "1.2万" }).getAttribute("href")).toBe("/followers");
    expect(within(header).getByRole("button", { name: "关注" })).toBeTruthy();
  });

  it("没有角标说明时标题只有昵称；没有封面时不放图；headingLevel", () => {
    const { container } = render(<ProfileHeader name="顾远" headingLevel={2} />);
    expect(screen.getByRole("heading", { level: 2 }).textContent).toBe("顾远");
    expect(container.querySelector("img")).toBeNull();
    expect(container.querySelector("dl")).toBeNull();
  });

  it("Avatar 的 xl 尺寸", () => {
    render(<Avatar name="欧阳娜娜" size="xl" />);
    expect(screen.getByRole("img", { name: "欧阳娜娜" }).getAttribute("data-size")).toBe("xl");
  });
});
