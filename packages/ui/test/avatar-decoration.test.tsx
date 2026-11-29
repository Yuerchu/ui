import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { Avatar, AvatarGroup } from "../src/components/avatar/avatar";

afterEach(cleanup);

describe("Avatar 装饰", () => {
  it("框和角标与图片层分开，不参与独立读屏", () => {
    const { container } = render(<Avatar name="沈青" frame={<span>框</span>} badge={<span>认证</span>} badgeLabel="已认证" />);
    expect(screen.getByRole("img", { name: /沈青.*已认证/ })).toBeTruthy();
    expect(screen.getAllByRole("img")).toHaveLength(1);
    expect(container.querySelector(".ui-avatar__frame")?.getAttribute("aria-hidden")).toBe("true");
    expect(container.querySelector(".ui-avatar__badge")?.getAttribute("aria-hidden")).toBe("true");
    expect(container.querySelector(".ui-avatar__picture .ui-avatar__frame")).toBeNull();
  });

  it("没有角标时忽略 badgeLabel，不改变原来的名称", () => {
    render(<Avatar name="沈青" badgeLabel="在线" />);
    expect(screen.getByRole("img", { name: "沈青" })).toBeTruthy();
  });

  it("装饰头像仍可以完全对读屏隐藏", () => {
    render(<Avatar name="沈青" isDecorative badge={<span>认证</span>} badgeLabel="已认证" />);
    expect(screen.queryByRole("img")).toBeNull();
  });

  it("头像组传递尺寸时保留每个头像的框和角标", () => {
    const { container } = render(
      <AvatarGroup aria-label="成员" size="sm">
        <Avatar name="沈青" frame={<span>框</span>} badge={<span>认证</span>} badgeLabel="已认证" />
      </AvatarGroup>,
    );
    expect(container.querySelector(".ui-avatar")?.getAttribute("data-size")).toBe("sm");
    expect(container.querySelector(".ui-avatar__frame")).not.toBeNull();
    expect(screen.getByRole("img", { name: /沈青.*已认证/ })).toBeTruthy();
  });

  it("加载占位不画框和角标", () => {
    const { container } = render(<Avatar name="" isLoading frame={<span>框</span>} badge={<span>认证</span>} />);
    expect(container.querySelector(".ui-avatar__frame")).toBeNull();
    expect(container.querySelector(".ui-avatar__badge")).toBeNull();
  });

  it("只有框或只有角标也会打开装饰的溢出区域", () => {
    const view = render(<Avatar name="沈青" frame={<span>框</span>} />);
    expect(document.querySelector(".ui-avatar")?.getAttribute("data-decorated")).toBe("true");
    view.rerender(<Avatar name="沈青" badge={<span>在线</span>} />);
    expect(document.querySelector(".ui-avatar")?.getAttribute("data-decorated")).toBe("true");
    view.rerender(<Avatar name="沈青" />);
    expect(document.querySelector(".ui-avatar")?.hasAttribute("data-decorated")).toBe(false);
  });
});
