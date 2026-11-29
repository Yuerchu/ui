/*
 * InlineDiff：按词合成改动、读屏名称、Y / N / Enter / Backspace、焦点移到下一处、全部接受 / 拒绝、撤销、onChange / onDone、换输入重新开始；生成中（不把没写到的原文当成删除）；splitWords。
 */
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { InlineDiff } from "../src/components/inline-diff/inline-diff";
import { splitWords } from "../src/lib/words";
import { lastAnnouncement } from "./announcer";

afterEach(cleanup);

const changes = () => screen.queryAllByRole("button", { name: /^(删除|新增)/ });

describe("splitWords", () => {
  it("拼回去和原文一样；英文按单词、空白并成一段", () => {
    for (const text of ["构建时间从十二分钟降到了四分钟。", "The cache  misses, again 🚀!", ""]) expect(splitWords(text).join("")).toBe(text);
    expect(splitWords("The cache  misses")).toEqual(["The", " ", "cache", "  ", "misses"]);
  });
});

describe("InlineDiff", () => {
  it("英文按词比较；两处改动之间只隔空白时并成一处；读屏名称写清删了什么、加了什么", () => {
    render(<InlineDiff original="the quick brown fox jumps" suggested="the slow red fox jumps high" />);
    expect(changes().map((c) => c.getAttribute("aria-label"))).toEqual(["删除“quick brown”，新增“slow red”", "新增“high”"]);
    expect(screen.getByText("还剩 2 处")).toBeTruthy();
    expect(changes()[0]!.querySelector("del")!.textContent).toBe("quick brown");
    expect(changes()[0]!.querySelector("ins")!.textContent).toBe("slow red");
  });

  it("Y 接受、N 拒绝；焦点移到下一处；全部处理完调用 onDone，播报", () => {
    const onChange = vi.fn();
    const onDone = vi.fn();
    render(<InlineDiff original="a b c d e" suggested="a X c Y e" onChange={onChange} onDone={onDone} />);
    const [first, second] = changes();
    act(() => first!.focus());
    fireEvent.keyDown(first!, { key: "y" });
    expect(onChange).toHaveBeenLastCalledWith("a X c d e");
    expect(lastAnnouncement()).toBe("已接受，还剩 1 处");
    expect(document.activeElement).toBe(changes()[0]);
    expect(changes()[0]).toBe(second);
    fireEvent.keyDown(second!, { key: "Backspace" });
    expect(onChange).toHaveBeenLastCalledWith("a X c d e");
    expect(onDone).toHaveBeenCalledWith("a X c d e");
    expect(screen.getByText("审阅完成")).toBeTruthy();
    expect(lastAnnouncement()).toBe("已拒绝，已审阅全部修改");
    expect(changes()).toHaveLength(0);
    expect(document.querySelector(".ui-inline-diff__text")!.textContent).toBe("a X c d e");
  });

  it("全部接受是一批，撤销一次全部撤回；焦点回到被撤回的那一处", () => {
    const onChange = vi.fn();
    render(<InlineDiff original="a b c d" suggested="a B c D" onChange={onChange} />);
    const toolbar = screen.getByRole("toolbar", { name: "审阅操作" });
    fireEvent.click(within(toolbar).getByRole("button", { name: "全部接受" }));
    expect(onChange).toHaveBeenLastCalledWith("a B c D");
    expect(screen.getByText("审阅完成")).toBeTruthy();
    fireEvent.click(within(toolbar).getByRole("button", { name: "撤销" }));
    expect(onChange).toHaveBeenLastCalledWith("a b c d");
    expect(changes()).toHaveLength(2);
    expect(document.activeElement).toBe(changes()[0]);
    expect(lastAnnouncement()).toBe("已撤销，还剩 2 处");
  });

  it("修饰键和其他按键不处理；中文按词切", () => {
    const onChange = vi.fn();
    render(<InlineDiff original="构建时间从十二分钟降到了四分钟。" suggested="构建时间从 12 分钟降到了 4 分钟。" onChange={onChange} />);
    const first = changes()[0]!;
    fireEvent.keyDown(first, { key: "y", ctrlKey: true });
    fireEvent.keyDown(first, { key: "x" });
    expect(onChange).not.toHaveBeenCalled();
    expect(first.textContent).not.toContain("构建");
  });

  it("没有改动时写暂无修改；换了输入重新开始", () => {
    const { rerender } = render(<InlineDiff original="一样" suggested="一样" />);
    expect(screen.getByText("暂无修改")).toBeTruthy();
    rerender(<InlineDiff original="a b" suggested="a c" />);
    fireEvent.keyDown(changes()[0]!, { key: "n" });
    expect(screen.getByText("审阅完成")).toBeTruthy();
    rerender(<InlineDiff original="a b" suggested="a d" />);
    expect(screen.getByText("还剩 1 处")).toBeTruthy();
  });
});

describe("InlineDiff 生成中", () => {
  const ORIGINAL = "构建时间从十二分钟降到了四分钟，下一步拆分测试。";
  it("还没写到的原文原样显示，不当成删除；改动不能聚焦", () => {
    render(<InlineDiff original={ORIGINAL} suggested="构建时间从 12" isStreaming />);
    const text = document.querySelector(".ui-inline-diff__text")!;
    expect(text.querySelector(".ui-inline-diff__rest")!.textContent).toContain("下一步拆分测试。");
    expect([...text.querySelectorAll("del")].map((d) => d.textContent).join("")).not.toContain("下一步");
    expect(changes()).toHaveLength(0);
    expect(screen.getByText("正在改写…")).toBeTruthy();
    expect(screen.getByRole("group", { name: "修改建议" }).getAttribute("aria-busy")).toBe("true");
  });

  it("刚写出的一个词对上后面的原文时，不把中间闪成删除", () => {
    render(<InlineDiff original="我们上线了新的缓存策略，构建时间缩短了。" suggested="我们上线了，" isStreaming />);
    const text = document.querySelector(".ui-inline-diff__text")!;
    expect(text.querySelectorAll("del")).toHaveLength(0);
    expect(text.querySelector(".ui-inline-diff__rest")!.textContent).toBe("新的缓存策略，构建时间缩短了。");
    expect(text.querySelector("ins")!.textContent).toBe("，");
  });

  it("生成结束后变成逐处审阅，播报有几处修改", () => {
    const { rerender } = render(<InlineDiff original="a b c" suggested="a X" isStreaming />);
    rerender(<InlineDiff original="a b c" suggested="a X c" />);
    expect(changes()).toHaveLength(1);
    expect(screen.getByText("还剩 1 处")).toBeTruthy();
    expect(lastAnnouncement()).toBe("改写完成，共 1 处修改");
  });
});
