/*
 * AnnotatedDocument：引文定位（重复出现时按前后文选对的那一处）、找不到原文标“原文已改”、批注栏按文档顺序、
 * 键盘 ↓ + Enter 给整段加批注、只读时没有提示和添加入口。
 */
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { AnnotatedDocument } from "../src/components/annotated-document/annotated-document";
import type { TextQuote } from "../src/components/annotated-document/annotated-document";

afterEach(cleanup);

const DOC = (
  <div>
    <p>第一段：每分钟 60 次。</p>
    <p>第二段：每分钟 60 次，不包括内部调用。</p>
  </div>
);

describe("AnnotatedDocument", () => {
  it("找不到原文的批注标成“原文已改”，排在最后；找得到的按文档顺序", () => {
    render(
      <AnnotatedDocument
        aria-label="文档"
        annotations={[
          { id: "gone", quote: { exact: "不存在的话" }, body: "A" },
          { id: "second", quote: { exact: "不包括内部调用" }, body: "B" },
          { id: "first", quote: { exact: "第一段" }, body: "C" },
        ]}
      >
        {DOC}
      </AnnotatedDocument>,
    );
    const bodies = [...document.querySelectorAll(".ui-annotated__body")].map((e) => e.textContent);
    expect(bodies).toEqual(["C", "B", "A"]);
    expect(screen.getByText("原文已改")).toBeTruthy();
    expect(screen.getByRole("region", { name: "文档的批注" })).toBeTruthy();
  });

  it("同一句话出现两次：按前后文找到第二段那一处（排在第一段的批注后面）", () => {
    render(
      <AnnotatedDocument
        aria-label="文档"
        annotations={[
          { id: "dup", quote: { exact: "每分钟 60 次", prefix: "第二段：", suffix: "，不包括" }, body: "第二处" },
          { id: "p1", quote: { exact: "第一段" }, body: "第一段" },
        ]}
      >
        {DOC}
      </AnnotatedDocument>,
    );
    const bodies = [...document.querySelectorAll(".ui-annotated__body")].map((e) => e.textContent);
    expect(bodies).toEqual(["第一段", "第二处"]);
  });

  it("键盘：聚焦文档，↓ 两次到第二段，Enter 打开批注框，添加时带上整段的引文", () => {
    const added: [TextQuote, string][] = [];
    render(
      <AnnotatedDocument aria-label="文档" annotations={[]} onAdd={(q, b) => added.push([q, b])}>
        {DOC}
      </AnnotatedDocument>,
    );
    const doc = screen.getByRole("region", { name: "文档" });
    act(() => doc.focus());
    act(() => void fireEvent.keyDown(doc, { key: "ArrowDown" }));
    act(() => void fireEvent.keyDown(doc, { key: "ArrowDown" }));
    act(() => void fireEvent.keyDown(doc, { key: "Enter" }));
    const input = screen.getByRole("textbox", { name: "批注内容" });
    act(() => void fireEvent.change(input, { target: { value: "内部调用也要算" } }));
    act(() => void fireEvent.click(screen.getByRole("button", { name: "添加" })));
    expect(added).toHaveLength(1);
    expect(added[0]![0].exact).toBe("第二段：每分钟 60 次，不包括内部调用。");
    expect(added[0]![1]).toBe("内部调用也要算");
  });

  it("只读（没有 onAdd）：没有添加批注的提示", () => {
    render(
      <AnnotatedDocument aria-label="文档" annotations={[]}>
        {DOC}
      </AnnotatedDocument>,
    );
    expect(document.querySelector(".ui-annotated__hint")).toBeNull();
    expect(screen.getByRole("region", { name: "文档" }).getAttribute("aria-describedby")).toBeNull();
    expect(screen.getByText("暂无批注")).toBeTruthy();
  });

  it("扩展插槽：渲染 railHeader、railFooter、annotationActions，并支持 Ctrl+Enter 提交与 onDraftChange 回调", () => {
    const draftEvents: boolean[] = [];
    const added: [TextQuote, string][] = [];
    const customClicks: string[] = [];
    render(
      <AnnotatedDocument
        aria-label="文档"
        annotations={[{ id: "s1", quote: { exact: "第一段" }, body: "已提交意见", state: "submitted" }]}
        onAdd={(q, b) => added.push([q, b])}
        onDraftChange={(d) => draftEvents.push(d)}
        railHeader={<span>共 1 条</span>}
        railFooter={<button type="button">全部发送</button>}
        annotationActions={(a) => (
          <button type="button" onClick={() => customClicks.push(a.id)}>
            转发
          </button>
        )}
      >
        {DOC}
      </AnnotatedDocument>,
    );
    expect(screen.getByText("共 1 条")).toBeTruthy();
    expect(screen.getByRole("button", { name: "全部发送" })).toBeTruthy();
    act(() => void fireEvent.click(screen.getByRole("button", { name: "转发" })));
    expect(customClicks).toEqual(["s1"]);

    const doc = screen.getByRole("region", { name: "文档" });
    act(() => doc.focus());
    act(() => void fireEvent.keyDown(doc, { key: "ArrowDown" }));
    act(() => void fireEvent.keyDown(doc, { key: "Enter" }));
    expect(draftEvents).toEqual([true]);

    const input = screen.getByRole("textbox", { name: "批注内容" });
    act(() => void fireEvent.change(input, { target: { value: "快捷键提交" } }));
    act(() => void fireEvent.keyDown(input, { key: "Enter", ctrlKey: true }));
    expect(added).toHaveLength(1);
    expect(added[0]![1]).toBe("快捷键提交");
    expect(draftEvents).toEqual([true, false]);
  });
});
