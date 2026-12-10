/*
 * ScrollArea：纵向 / 横向边缘渐隐状态（data-overflow-* 与 --ui-scroll-overflow-*）、动态开关清理与 ref 透传。
 */
import { cleanup, fireEvent, render } from "@testing-library/react";
import { createRef } from "react";
import { afterEach, describe, expect, it } from "vitest";
import { ScrollArea } from "../src/components/scroll-area/scroll-area";

afterEach(cleanup);

function mockScrollMetrics(
  el: HTMLElement,
  { scrollHeight = 400, clientHeight = 200, scrollTop = 0, scrollWidth = 200, clientWidth = 200, scrollLeft = 0 },
) {
  Object.defineProperty(el, "scrollHeight", { configurable: true, value: scrollHeight });
  Object.defineProperty(el, "clientHeight", { configurable: true, value: clientHeight });
  Object.defineProperty(el, "scrollTop", { configurable: true, writable: true, value: scrollTop });
  Object.defineProperty(el, "scrollWidth", { configurable: true, value: scrollWidth });
  Object.defineProperty(el, "clientWidth", { configurable: true, value: clientWidth });
  Object.defineProperty(el, "scrollLeft", { configurable: true, writable: true, value: scrollLeft });
}

describe("ScrollArea", () => {
  it("默认不开启 fadeEdges，不写溢出属性，且正确透传 ref", () => {
    const ref = createRef<HTMLDivElement>();
    render(
      <ScrollArea ref={ref} aria-label="日志">
        <p>内容</p>
      </ScrollArea>,
    );
    const el = ref.current!;
    expect(el).toBeInstanceOf(HTMLDivElement);
    expect(el.hasAttribute("data-fade-edges")).toBe(false);
    expect(el.hasAttribute("data-overflow-top")).toBe(false);
    expect(el.hasAttribute("data-overflow-bottom")).toBe(false);
  });

  it("开启 fadeEdges 后，纵向滚动到顶 / 中间 / 到底对应更新 data-overflow-top 与 bottom", () => {
    const ref = createRef<HTMLDivElement>();
    const { rerender } = render(
      <ScrollArea ref={ref} aria-label="章节" fadeEdges>
        <p>内容</p>
      </ScrollArea>,
    );
    const el = ref.current!;
    mockScrollMetrics(el, { scrollHeight: 500, clientHeight: 200, scrollTop: 0 });
    fireEvent.scroll(el);
    expect(el.hasAttribute("data-overflow-top")).toBe(false);
    expect(el.hasAttribute("data-overflow-bottom")).toBe(true);
    expect(el.style.getPropertyValue("--ui-scroll-overflow-top")).toBe("0px");
    expect(el.style.getPropertyValue("--ui-scroll-overflow-bottom")).toBe("300px");

    el.scrollTop = 12;
    fireEvent.scroll(el);
    expect(el.hasAttribute("data-overflow-top")).toBe(true);
    expect(el.hasAttribute("data-overflow-bottom")).toBe(true);
    expect(el.style.getPropertyValue("--ui-scroll-overflow-top")).toBe("12px");
    expect(el.style.getPropertyValue("--ui-scroll-overflow-bottom")).toBe("288px");

    el.scrollTop = 300;
    fireEvent.scroll(el);
    expect(el.hasAttribute("data-overflow-top")).toBe(true);
    expect(el.hasAttribute("data-overflow-bottom")).toBe(false);
    expect(el.style.getPropertyValue("--ui-scroll-overflow-bottom")).toBe("0px");

    // 关闭 fadeEdges 后清理状态与变量
    rerender(
      <ScrollArea ref={ref} aria-label="章节" fadeEdges={false}>
        <p>内容</p>
      </ScrollArea>,
    );
    expect(el.hasAttribute("data-overflow-top")).toBe(false);
    expect(el.hasAttribute("data-overflow-bottom")).toBe(false);
    expect(el.style.getPropertyValue("--ui-scroll-overflow-top")).toBe("");
  });

  it("横向与双向模式会写入对应的 start / end 与 top / bottom 属性", () => {
    const ref = createRef<HTMLDivElement>();
    render(
      <ScrollArea ref={ref} aria-label="宽表" orientation="both" fadeEdges>
        <p>宽且长的内容</p>
      </ScrollArea>,
    );
    const el = ref.current!;
    mockScrollMetrics(el, { scrollHeight: 400, clientHeight: 200, scrollTop: 50, scrollWidth: 600, clientWidth: 200, scrollLeft: 40 });
    fireEvent.scroll(el);
    expect(el.hasAttribute("data-overflow-top")).toBe(true);
    expect(el.hasAttribute("data-overflow-bottom")).toBe(true);
    expect(el.hasAttribute("data-overflow-start")).toBe(true);
    expect(el.hasAttribute("data-overflow-end")).toBe(true);
  });
});
