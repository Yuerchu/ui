/*
 * Avatar / AvatarGroup：缩写规则、读屏名称、加载失败换成缩写、+N。
 */
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Avatar, AvatarGroup, initialsOf } from "../src/components/avatar/avatar";
import { loading } from "../src/lib/motion-tokens";

afterEach(cleanup);

describe("Avatar", () => {
  it("缩写：中文取最后两个字，英文取首尾单词首字母", () => {
    expect(initialsOf("欧阳娜娜")).toBe("娜娜");
    expect(initialsOf("欧阳娜娜", 1)).toBe("娜");
    expect(initialsOf("张三")).toBe("张三");
    expect(initialsOf("Ada Lovelace")).toBe("AL");
    expect(initialsOf("ada")).toBe("A");
    expect(initialsOf("  ")).toBe("");
  });

  it("role=img，名称是 name；isDecorative 时对读屏隐藏", () => {
    const { container } = render(
      <>
        <Avatar name="张三" />
        <Avatar name="李四" isDecorative />
      </>,
    );
    expect(screen.getAllByRole("img").map((el) => el.getAttribute("aria-label"))).toEqual(["张三"]);
    expect(container.querySelectorAll('[aria-hidden="true"].ui-avatar')).toHaveLength(1);
  });

  it("图片加载失败后去掉图片，只留缩写", () => {
    const { container } = render(<Avatar name="李四" src="/missing.png" />);
    fireEvent.error(container.querySelector("img")!);
    expect(container.querySelector("img")).toBeNull();
    expect(container.textContent).toBe("李四");
  });

  it("AvatarGroup 里中文只取一个字", () => {
    render(
      <AvatarGroup aria-label="成员">
        <Avatar name="张三" />
      </AvatarGroup>,
    );
    expect(screen.getByRole("img", { name: "张三" }).textContent).toBe("三");
  });

  it("AvatarGroup：超过 max 合成 +N，尺寸传给每个头像", () => {
    render(
      <AvatarGroup aria-label="项目成员" max={2} size="sm">
        <Avatar name="欧阳娜娜" />
        <Avatar name="李四" />
        <Avatar name="王五" />
      </AvatarGroup>,
    );
    const group = screen.getByRole("group", { name: "项目成员" });
    expect([...group.querySelectorAll(".ui-avatar")].map((a) => a.getAttribute("data-size"))).toEqual(["sm", "sm", "sm"]);
    expect(screen.getByRole("img", { name: "还有 1 人" })).toBeTruthy();
    expect(group.querySelector(".ui-avatar")!.textContent).toBe("娜");
  });

  it("isLoading：同尺寸同形状的占位，对读屏隐藏；过了延迟才出现闪光；加载完换成头像", () => {
    vi.useFakeTimers();
    try {
      const { container, rerender } = render(<Avatar name="" size="lg" shape="square" isLoading />);
      const root = container.firstElementChild as HTMLElement;
      expect(root.getAttribute("aria-hidden")).toBe("true");
      expect(root.dataset.size).toBe("lg");
      expect(root.dataset.shape).toBe("square");
      expect(root.querySelector(".ui-skeleton")).toBeNull();
      act(() => vi.advanceTimersByTime(loading.showDelay));
      expect(root.querySelector(".ui-skeleton")).not.toBeNull();
      rerender(<Avatar name="张三" size="lg" shape="square" />);
      act(() => vi.advanceTimersByTime(loading.minVisible));
      expect(screen.getByRole("img", { name: "张三" })).toBeTruthy();
    } finally {
      vi.useRealTimers();
    }
  });
});
