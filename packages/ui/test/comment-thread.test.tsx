/*
 * CommentThread：区域和总数、评论 article 命名、作者和置顶徽章、回复列表、展开其余回复；
 * 发表（成功清空、失败保留）、回复框打开聚焦和收起回到按钮、游客必填昵称、没登录和禁言的说明、菜单。
 */
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { CommentItem } from "../src/components/comment-thread/comment-thread";
import { CommentThread } from "../src/components/comment-thread/comment-thread";
import { lastAnnouncement, resetAnnouncements } from "./announcer";

// jsdom 无法更新 NumberFlow 自定义元素
vi.mock("@number-flow/react", () => ({ default: ({ value }: { value: number }) => <span>{value}</span> }));

afterEach(() => {
  cleanup();
  resetAnnouncements();
});

const NOW = "2026-11-12T10:00:00+08:00";
const COMMENTS: CommentItem[] = [
  { id: "a", author: { name: "版务组" }, content: "欢迎讨论", date: NOW, isPinned: true, likes: 5 },
  {
    id: "b",
    author: { name: "周牧" },
    content: "第一晚在木骡子扎营还是翻垭口？",
    date: NOW,
    replyCount: 3,
    replies: [{ id: "b1", author: { name: "许清" }, isByAuthor: true, content: "建议先在木骡子扎营适应海拔", date: NOW, replyTo: "周牧" }],
  },
];

const formOf = (name: string) => screen.getByRole("textbox", { name }).closest("form")!;

const press = (el: HTMLElement) => {
  fireEvent.keyDown(el, { key: "Enter" });
  fireEvent.keyUp(el, { key: "Enter" });
};

describe("CommentThread", () => {
  it("区域、总数、评论 article、徽章、回复列表、展开其余回复", () => {
    const onLoadReplies = vi.fn();
    render(<CommentThread comments={COMMENTS} total={1280} now={NOW} onLoadReplies={onLoadReplies} />);
    const region = screen.getByRole("region", { name: /^评论/ });
    expect(within(region).getByRole("heading", { level: 2 }).textContent).toBe("评论1,280");
    const list = within(region).getByRole("list", { name: "评论列表" });
    expect(within(list).getAllByRole("article").map((a) => a.getAttribute("aria-labelledby") && document.getElementById(a.getAttribute("aria-labelledby")!)!.textContent)).toEqual([
      "版务组的评论",
      "周牧的评论",
      "许清的评论",
    ]);
    expect(within(screen.getByRole("article", { name: "版务组的评论" })).getByText("置顶")).toBeTruthy();
    const replies = screen.getByRole("list", { name: "对周牧评论的回复" });
    const reply = within(replies).getByRole("article", { name: "许清的评论" });
    expect(within(reply).getByText("作者")).toBeTruthy();
    expect(within(reply).getByText("周牧").className).toBe("ui-comment__reply-target");
    fireEvent.click(within(replies).getByRole("button", { name: "展开其余 2 条回复" }));
    expect(onLoadReplies).toHaveBeenCalledWith(COMMENTS[1]);
  });

  it("发表：空时不能发；成功后清空并播报；失败保留输入并播报", async () => {
    const onSubmit = vi.fn().mockResolvedValueOnce(false).mockResolvedValueOnce(undefined);
    render(<CommentThread comments={[]} onSubmit={onSubmit} />);
    expect(screen.getByText("还没有评论，来说两句吧")).toBeTruthy();
    const form = formOf("写评论");
    const box = within(form).getByRole("textbox", { name: "写评论" }) as HTMLTextAreaElement;
    const post = within(form).getByRole("button", { name: "发表" });
    expect(post.hasAttribute("disabled")).toBe(true);
    fireEvent.change(box, { target: { value: " 写得好 " } });
    await act(async () => { fireEvent.submit(form); });
    expect(onSubmit).toHaveBeenLastCalledWith("写得好", { guest: undefined });
    expect(box.value).toBe(" 写得好 ");
    expect(lastAnnouncement("assertive")).toBe("发表失败，内容已保留，请重试");
    await act(async () => { fireEvent.submit(form); });
    expect(box.value).toBe("");
    expect(lastAnnouncement()).toBe("已发表");
  });

  it("回复：打开回复框并聚焦，aria-expanded；Esc 收起；发送带 replyTo", async () => {
    const onSubmit = vi.fn();
    render(<CommentThread comments={COMMENTS} now={NOW} onSubmit={onSubmit} />);
    const article = screen.getByRole("article", { name: "周牧的评论" });
    const replyButton = within(article).getAllByRole("button", { name: "回复" })[0]!;
    press(replyButton);
    expect(replyButton.getAttribute("aria-expanded")).toBe("true");
    const box = screen.getByRole("textbox", { name: "回复 周牧" });
    expect(document.activeElement).toBe(box);
    fireEvent.keyDown(box, { key: "Escape" });
    expect(screen.queryByRole("textbox", { name: "回复 周牧" })).toBeNull();
    press(replyButton);
    const again = formOf("回复 周牧");
    fireEvent.change(within(again).getByRole("textbox"), { target: { value: "+1" } });
    await act(async () => { fireEvent.submit(again); });
    expect(onSubmit).toHaveBeenCalledWith("+1", { replyTo: COMMENTS[1], guest: undefined });
    expect(screen.queryByRole("textbox", { name: "回复 周牧" })).toBeNull();
  });

  it("游客：昵称必填，发表时带上昵称和邮箱", async () => {
    const onSubmit = vi.fn();
    render(<CommentThread viewer="guest" comments={[]} onSubmit={onSubmit} />);
    const form = formOf("写评论");
    fireEvent.change(within(form).getByRole("textbox", { name: "写评论" }), { target: { value: "你好" } });
    expect(within(form).getByRole("button", { name: "发表" }).hasAttribute("disabled")).toBe(true);
    fireEvent.change(within(form).getByRole("textbox", { name: /^昵称/ }), { target: { value: "路人" } });
    fireEvent.change(within(form).getByRole("textbox", { name: "邮箱（不公开）" }), { target: { value: "a@b.c" } });
    await act(async () => { fireEvent.submit(form); });
    expect(onSubmit).toHaveBeenCalledWith("你好", { guest: { name: "路人", email: "a@b.c" } });
  });

  it("没登录：说明和登录入口，没有发表框和回复；禁言：说明", () => {
    const { rerender } = render(<CommentThread viewer="signedOut" comments={COMMENTS} now={NOW} signIn={<button type="button">登录</button>} />);
    expect(screen.getByText("登录后参与评论")).toBeTruthy();
    expect(screen.getByRole("button", { name: "登录" })).toBeTruthy();
    expect(document.querySelector("form")).toBeNull();
    expect(screen.queryByRole("button", { name: "回复" })).toBeNull();
    rerender(<CommentThread viewer="muted" comments={[]} mutedMessage="禁言到明天" heading="讨论" />);
    expect(screen.getByText("禁言到明天")).toBeTruthy();
    expect(document.querySelector("form")).toBeNull();
    expect(screen.getByRole("region", { name: "讨论" })).toBeTruthy();
  });

  it("排序和只看作者是受控的；更多操作菜单", () => {
    const onSortChange = vi.fn();
    const onOnlyAuthorChange = vi.fn();
    const onMenuAction = vi.fn();
    render(
      <CommentThread comments={COMMENTS.slice(0, 1)} now={NOW} sort="latest" onSortChange={onSortChange} onOnlyAuthorChange={onOnlyAuthorChange}
        menuItems={() => [{ id: "report", label: "举报" }]} onMenuAction={onMenuAction} />,
    );
    fireEvent.click(screen.getByRole("radio", { name: "最热" }));
    expect(onSortChange).toHaveBeenCalledWith("hot");
    fireEvent.click(screen.getByRole("checkbox", { name: "只看作者" }));
    expect(onOnlyAuthorChange).toHaveBeenCalledWith(true);
    press(screen.getByRole("button", { name: "更多操作" }));
    fireEvent.click(screen.getByRole("menuitem", { name: "举报" }));
    expect(onMenuAction).toHaveBeenCalledWith(COMMENTS[0], "report");
  });

  it("采纳：第一层评论有“采纳”，回复没有；失败播报；有已采纳的之后按钮消失，那条标出", async () => {
    const onAccept = vi.fn().mockResolvedValueOnce(false).mockResolvedValueOnce(undefined);
    const { rerender } = render(<CommentThread comments={COMMENTS} now={NOW} onAccept={onAccept} />);
    expect(screen.getAllByRole("button", { name: "采纳" })).toHaveLength(2);
    const reply = screen.getByRole("article", { name: "许清的评论" });
    expect(within(reply).queryByRole("button", { name: "采纳" })).toBeNull();
    const button = within(screen.getByRole("article", { name: "周牧的评论" })).getByRole("button", { name: "采纳" });
    await act(async () => { press(button); });
    expect(onAccept).toHaveBeenCalledWith(COMMENTS[1]);
    expect(lastAnnouncement("assertive")).toBe("采纳失败，请重试");
    await act(async () => { press(button); });
    expect(lastAnnouncement()).toBe("已采纳周牧的回答");
    const accepted = [{ ...COMMENTS[1]!, isAccepted: true }, COMMENTS[0]!];
    rerender(<CommentThread comments={accepted} now={NOW} onAccept={onAccept} />);
    expect(screen.queryByRole("button", { name: "采纳" })).toBeNull();
    const article = screen.getByRole("article", { name: "周牧的评论" });
    expect(article.hasAttribute("data-accepted")).toBe(true);
    expect(within(article).getByText("已采纳")).toBeTruthy();
  });
});
