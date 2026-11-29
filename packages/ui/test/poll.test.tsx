/*
 * Poll：区域命名、单选提交、失败播报、结果（比例和票数、你的选择）、多选上限禁用、已结束、对决按钮和结果。
 */
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Poll } from "../src/components/poll/poll";
import { lastAnnouncement, resetAnnouncements } from "./announcer";

afterEach(() => {
  cleanup();
  resetAnnouncements();
});

const OPTIONS = [
  { id: "a", label: "乌孙古道", votes: 3 },
  { id: "b", label: "格聂南线", votes: 1 },
];

describe("Poll", () => {
  it("单选：选了才能投；提交带选中的 id；失败播报", async () => {
    const onVote = vi.fn().mockResolvedValueOnce(false);
    render(<Poll question="想去哪条线？" options={OPTIONS} onVote={onVote} />);
    const region = screen.getByRole("region", { name: "想去哪条线？" });
    expect(within(region).getByText("单选")).toBeTruthy();
    expect(within(region).getByText("4 人参与")).toBeTruthy();
    const button = within(region).getByRole("button", { name: "投票" });
    expect(button.hasAttribute("disabled")).toBe(true);
    fireEvent.click(within(screen.getByRole("radiogroup", { name: "想去哪条线？" })).getByRole("radio", { name: "格聂南线" }));
    await act(async () => { fireEvent.submit(button.closest("form")!); });
    expect(onVote).toHaveBeenCalledWith(["b"]);
    expect(lastAnnouncement("assertive")).toBe("投票失败，请重试");
  });

  it("投过：结果列表，比例和票数，标出你的选择", () => {
    const { container } = render(<Poll question="想去哪条线？" options={OPTIONS} votedIds={["a"]} />);
    expect(screen.queryByRole("radiogroup")).toBeNull();
    const items = [...container.querySelectorAll(".ui-poll__result")];
    expect(items.map((li) => li.querySelector(".ui-poll__numbers")!.textContent)).toEqual(["75%，3 票", "25%，1 票"]);
    expect(within(items[0] as HTMLElement).getByText("你的选择")).toBeTruthy();
    expect(items[1]!.hasAttribute("data-yours")).toBe(false);
    expect(container.querySelector(".ui-poll__bar")!.getAttribute("aria-hidden")).toBe("true");
  });

  it("多选：选满上限后其余禁用；已结束只显示结果", () => {
    const options = [...OPTIONS, { id: "c", label: "贡嘎西坡", votes: 0 }];
    const { rerender } = render(<Poll question="带哪几项？" options={options} selectionMode="multiple" maxSelections={2} />);
    expect(screen.getByText("多选，最多 2 项")).toBeTruthy();
    fireEvent.click(screen.getByRole("checkbox", { name: "乌孙古道" }));
    fireEvent.click(screen.getByRole("checkbox", { name: "格聂南线" }));
    expect(screen.getByRole("checkbox", { name: "贡嘎西坡" }).hasAttribute("disabled")).toBe(true);
    rerender(<Poll question="带哪几项？" options={options} isClosed />);
    expect(screen.getByText("投票已结束")).toBeTruthy();
    expect(screen.queryByRole("checkbox")).toBeNull();
  });

  it("对决：两个按钮，点哪边投哪边；结果两段", async () => {
    const onVote = vi.fn();
    const { rerender, container } = render(<Poll variant="versus" question="双杖还是徒手？" options={OPTIONS} onVote={onVote} />);
    await act(async () => { fireEvent.click(screen.getByRole("button", { name: "格聂南线" })); });
    expect(onVote).toHaveBeenCalledWith(["b"]);
    rerender(<Poll variant="versus" question="双杖还是徒手？" options={OPTIONS} votedIds={["b"]} />);
    expect([...container.querySelectorAll(".ui-poll__versus-sides .ui-poll__numbers")].map((n) => n.textContent)).toEqual(["75%，3 票", "25%，1 票"]);
    expect(container.querySelectorAll(".ui-poll__split > span")).toHaveLength(2);
  });
});
