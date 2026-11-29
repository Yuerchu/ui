/*
 * TextArea：标签关联、字数计数（aria-describedby）、rows；行内补全（停顿后取建议、Tab / Ctrl + → / Esc、照着打字、中止）。
 */
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { TextArea } from "../src/components/text-area/text-area";
import { lastAnnouncement } from "./announcer";

afterEach(cleanup);

const describedText = (el: HTMLElement) =>
  (el.getAttribute("aria-describedby") ?? "")
    .split(" ")
    .map((id) => (id ? document.getElementById(id)?.textContent : ""))
    .join(" ");

describe("TextArea", () => {
  it("是带标签的 textarea，最少行数写在 rows 上", () => {
    render(<TextArea label="项目描述" rows={4} />);
    const el = screen.getByRole("textbox", { name: "项目描述" });
    expect(el.tagName).toBe("TEXTAREA");
    expect(el.getAttribute("rows")).toBe("4");
  });

  it("写了 maxLength 时显示计数，并关联到 aria-describedby", () => {
    render(<TextArea label="反馈" maxLength={200} description="请写清复现步骤。" />);
    const el = screen.getByRole("textbox", { name: "反馈" });
    expect(describedText(el)).toContain("0 / 200");
    expect(describedText(el)).toContain("请写清复现步骤。");
    fireEvent.change(el, { target: { value: "页面打不开" } });
    expect(describedText(el)).toContain("5 / 200");
  });

  it("没写 maxLength 时没有计数", () => {
    render(<TextArea label="备注" />);
    expect(screen.getByRole("textbox").hasAttribute("aria-describedby")).toBe(false);
  });
});

describe("TextArea 行内补全", () => {
  type GetCompletion = (text: string, signal: AbortSignal) => Promise<string | null | undefined>;
  const setup = (getCompletion: ReturnType<typeof vi.fn<GetCompletion>> = vi.fn<GetCompletion>(async () => "之后缓存一直没有命中")) => {
    vi.useFakeTimers();
    const onChange = vi.fn();
    render(<TextArea label="说明" getCompletion={getCompletion} onChange={onChange} />);
    const box = screen.getByRole("textbox", { name: "说明" }) as HTMLTextAreaElement;
    act(() => box.focus());
    return { box, onChange, getCompletion };
  };
  const type = async (box: HTMLTextAreaElement, value: string) => {
    fireEvent.change(box, { target: { value } });
    await act(async () => {
      vi.advanceTimersByTime(500);
    });
  };
  afterEach(() => vi.useRealTimers());

  it("停顿后显示建议并播报；Tab 接受全部", async () => {
    const { box, onChange, getCompletion } = setup();
    await type(box, "周三");
    expect(getCompletion).toHaveBeenCalledWith("周三", expect.any(AbortSignal));
    expect(document.querySelector(".ui-text-area__ghost-text")!.textContent).toBe("之后缓存一直没有命中");
    expect(lastAnnouncement()).toBe("有续写建议：之后缓存一直没有命中。按 Tab 接受");
    expect(box.getAttribute("aria-describedby")).toBeTruthy();
    fireEvent.keyDown(box, { key: "Tab" });
    expect(onChange).toHaveBeenLastCalledWith("周三之后缓存一直没有命中");
    expect(box.value).toBe("周三之后缓存一直没有命中");
  });

  it("Ctrl + → 接受一个词；照着建议打字时建议缩短，不重新请求", async () => {
    const { box, getCompletion } = setup(vi.fn<GetCompletion>(async () => " cache misses again"));
    await type(box, "the");
    fireEvent.keyDown(box, { key: "ArrowRight", ctrlKey: true });
    expect(box.value).toBe("the cache");
    expect(document.querySelector(".ui-text-area__ghost-text")!.textContent).toBe(" misses again");
    fireEvent.change(box, { target: { value: "the cache mi" } });
    expect(document.querySelector(".ui-text-area__ghost-text")!.textContent).toBe("sses again");
    expect(getCompletion).toHaveBeenCalledTimes(1);
  });

  it("Esc 收起且不往外传（外层对话框不会跟着关）", async () => {
    vi.useFakeTimers();
    const outer = vi.fn();
    render(
      // 模拟外层用 React 事件监听 Esc 的对话框
      <div onKeyDown={outer}>
        <TextArea label="说明" getCompletion={async () => "后续"} />
      </div>,
    );
    const box = screen.getByRole("textbox", { name: "说明" }) as HTMLTextAreaElement;
    act(() => box.focus());
    await type(box, "开头");
    expect(document.querySelector(".ui-text-area__ghost")).toBeTruthy();
    fireEvent.keyDown(box, { key: "Escape" });
    expect(document.querySelector(".ui-text-area__ghost")).toBeNull();
    expect(outer).not.toHaveBeenCalled();
    fireEvent.keyDown(box, { key: "Escape" });
    expect(outer).toHaveBeenCalledTimes(1);
  });

  it("请求还没回来时继续输入：中止上一次请求，结果不显示", async () => {
    const signals: AbortSignal[] = [];
    const { box } = setup(
      vi.fn<GetCompletion>((_t, s) => {
        signals.push(s);
        return new Promise<string>((resolve) => setTimeout(() => resolve("太晚了"), 300));
      }),
    );
    await type(box, "开头");
    expect(signals).toHaveLength(1);
    fireEvent.change(box, { target: { value: "开头x" } });
    expect(signals[0]!.aborted).toBe(true);
    await act(async () => {
      vi.advanceTimersByTime(300);
    });
    expect(document.querySelector(".ui-text-area__ghost")).toBeNull();
  });

  it("没有建议时 Tab 照常；没有 getCompletion 时不受控", () => {
    render(<TextArea label="备注" defaultValue="原样" />);
    const box = screen.getByRole("textbox", { name: "备注" }) as HTMLTextAreaElement;
    fireEvent.keyDown(box, { key: "Tab" });
    expect(box.value).toBe("原样");
  });
});
