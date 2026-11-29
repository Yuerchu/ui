/*
 * PostActions：只显示写了的操作；点赞切换和计数；打赏对话框的收款码随付款方式切换；
 * 分享对话框里的平台链接（新窗口）、复制链接、文章二维码和海报插槽。
 */
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { PostActions } from "../src/components/post-actions/post-actions";

// jsdom 无法更新 NumberFlow 自定义元素；真实数字动画由浏览器测试覆盖。
vi.mock("@number-flow/react", () => ({ default: ({ value }: { value: number }) => <span>{value}</span> }));

afterEach(cleanup);

const press = (el: HTMLElement) => {
  fireEvent.keyDown(el, { key: "Enter" });
  fireEvent.keyUp(el, { key: "Enter" });
};

describe("PostActions", () => {
  it("名为“文章操作”的 group；只显示写了的操作，children 放在最后", () => {
    render(
      <PostActions like={{ defaultCount: 3 }}>
        <button type="button">举报</button>
      </PostActions>,
    );
    const group = screen.getByRole("group", { name: "文章操作" });
    expect(within(group).getAllByRole("button").map((b) => b.getAttribute("aria-label") ?? b.textContent)).toEqual(["点赞", "举报"]);
  });

  it("点赞：aria-pressed 切换，计数加一", async () => {
    render(<PostActions like={{ defaultCount: 3 }} favorite={{}} />);
    const like = screen.getByRole("button", { name: "点赞" });
    expect(like.getAttribute("aria-pressed")).toBe("false");
    await act(async () => { press(like); });
    expect(like.getAttribute("aria-pressed")).toBe("true");
    // 计数作为说明读出（看得见的数字对读屏隐藏）
    expect(document.getElementById(like.getAttribute("aria-describedby")!)!.textContent).toBe("共 4 次");
    expect(screen.getByRole("button", { name: "收藏" }).getAttribute("aria-pressed")).toBe("false");
  });

  it("打赏：对话框里是第一种付款方式的收款码，切换后换成另一种", () => {
    render(
      <PostActions
        tip={{
          description: "请作者喝杯咖啡",
          methods: [
            { id: "a", label: "微信", value: "pay-a" },
            { id: "b", label: "支付宝", value: "pay-b" },
          ],
        }}
      />,
    );
    press(screen.getByRole("button", { name: "打赏" }));
    const dialog = screen.getByRole("dialog", { name: "打赏作者" });
    expect(within(dialog).getByText("请作者喝杯咖啡")).toBeTruthy();
    expect(within(dialog).getByRole("img", { name: "微信收款码" })).toBeTruthy();
    fireEvent.click(within(dialog).getByRole("radio", { name: "支付宝" }));
    expect(within(dialog).getByRole("img", { name: "支付宝收款码" })).toBeTruthy();
    expect(within(dialog).getByText("打开支付宝扫一扫")).toBeTruthy();
  });

  it("只有一种付款方式时不出切换", () => {
    render(<PostActions tip={{ methods: [{ id: "a", label: "微信", value: "pay-a" }] }} />);
    press(screen.getByRole("button", { name: "打赏" }));
    expect(screen.queryByRole("radiogroup")).toBeNull();
    expect(screen.getByRole("img", { name: "微信收款码" })).toBeTruthy();
  });

  it("分享：平台链接在新窗口打开，复制链接、文章二维码、海报插槽", () => {
    render(
      <PostActions
        share={{
          url: "https://example.com/p/1",
          platforms: [{ label: "微博", href: "https://example.com/share?u=1" }],
          poster: <button type="button">生成分享海报</button>,
        }}
      />,
    );
    press(screen.getByRole("button", { name: "分享" }));
    const dialog = screen.getByRole("dialog", { name: "分享这篇文章" });
    const list = within(dialog).getByRole("region", { name: "分享到" });
    const weibo = within(list).getByRole("link", { name: /^微博\s?（在新窗口打开）$/ });
    expect(weibo.getAttribute("target")).toBe("_blank");
    expect(weibo.getAttribute("rel")).toBe("noopener noreferrer");
    // 链接内仅读屏可见的提示应使用 span（a 内不能嵌套 div）
    expect(weibo.querySelector("div")).toBeNull();
    expect(within(dialog).getByText("https://example.com/p/1")).toBeTruthy();
    expect(within(dialog).getByRole("button", { name: "复制链接" })).toBeTruthy();
    expect(within(dialog).getByRole("img", { name: "文章二维码" })).toBeTruthy();
    expect(within(dialog).getByRole("button", { name: "生成分享海报" })).toBeTruthy();
  });
});
