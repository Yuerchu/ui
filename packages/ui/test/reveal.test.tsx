/*
 * Reveal：时机（延迟显示占位、占位最短停留、很快就到时不出现占位）、aria-busy 和读屏文字、加载完成的播报。
 */
import { act, cleanup, render, screen } from "@testing-library/react";
import { useEffect } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Reveal } from "../src/components/reveal/reveal";
import * as announcer from "../src/lib/announce";
import { loading } from "../src/lib/motion-tokens";

beforeEach(() => vi.useFakeTimers());
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.restoreAllMocks();
});

function view(isLoading: boolean, loadedLabel?: string) {
  return (
    <Reveal isLoading={isLoading} loadingLabel="正在加载成员" loadedLabel={loadedLabel} fallback={<span data-testid="placeholder" />}>
      <p>张三</p>
    </Reveal>
  );
}
const root = (c: HTMLElement) => c.firstElementChild as HTMLElement;
const advance = (ms: number) => act(() => vi.advanceTimersByTime(ms));

describe("Reveal", () => {
  it("一开始就有数据：直接显示内容，不忙", () => {
    const { container } = render(view(false));
    expect(root(container).dataset.phase).toBe("content");
    expect(root(container).getAttribute("aria-busy")).toBe("false");
    expect(screen.getByText("张三")).toBeTruthy();
  });

  it("加载中：aria-busy、读屏文字；占位先占位置但看不见，过了延迟才显示", () => {
    const { container } = render(view(true));
    expect(root(container).getAttribute("aria-busy")).toBe("true");
    expect(screen.getByText("正在加载成员")).toBeTruthy();
    expect(screen.getByTestId("placeholder").closest("[aria-hidden]")).toBeTruthy();
    expect(root(container).dataset.phase).toBe("waiting");
    advance(loading.showDelay);
    expect(root(container).dataset.phase).toBe("placeholder");
    expect(screen.queryByText("张三")).toBeNull();
  });

  it("延迟之内就到了：不出现占位，直接换成内容", () => {
    const { container, rerender } = render(view(true));
    advance(loading.showDelay - 50);
    rerender(view(false));
    expect(root(container).dataset.phase).toBe("content");
    expect(screen.getByText("张三")).toBeTruthy();
    expect(screen.queryByText("正在加载成员")).toBeNull();
  });

  it("占位出现后至少停留 minVisible", () => {
    const { container, rerender } = render(view(true));
    advance(loading.showDelay);
    advance(100);
    rerender(view(false));
    expect(root(container).dataset.phase).toBe("placeholder");
    advance(loading.minVisible - 100 - 1);
    expect(root(container).dataset.phase).toBe("placeholder");
    advance(1);
    expect(root(container).dataset.phase).toBe("content");
  });

  it("占位停够了才到：数据一到就换", () => {
    const { container, rerender } = render(view(true));
    advance(loading.showDelay + loading.minVisible + 50);
    rerender(view(false));
    advance(0);
    expect(root(container).dataset.phase).toBe("content");
  });

  it("重新加载：再走一遍", () => {
    const { container, rerender } = render(view(false));
    rerender(view(true));
    expect(root(container).dataset.phase).toBe("waiting");
    advance(loading.showDelay);
    expect(root(container).dataset.phase).toBe("placeholder");
  });

  it("写了 loadedLabel：每次加载完成播报一次；一开始就有数据时不播", () => {
    const spy = vi.spyOn(announcer, "announce").mockImplementation(() => {});
    const { rerender } = render(view(false, "成员已加载"));
    expect(spy).not.toHaveBeenCalled();
    rerender(view(true, "成员已加载"));
    rerender(view(false, "成员已加载"));
    expect(spy).toHaveBeenCalledTimes(1);
    expect(spy).toHaveBeenCalledWith("成员已加载");
    rerender(view(false, "成员已加载"));
    expect(spy).toHaveBeenCalledTimes(1);
  });
});

describe("Reveal 的 sample", () => {
  it("加载中：示例隐藏着渲染（inert、对读屏隐藏），真实内容不挂载；加载完真实内容只挂载一次", () => {
    let mounts = 0;
    function Real() {
      useEffect(() => {
        mounts++;
      }, []);
      return <button type="button">真实按钮</button>;
    }
    const { rerender } = render(
      <Reveal isLoading loadingLabel="正在加载" sample={<button type="button">示例按钮</button>}>
        <Real />
      </Reveal>,
    );
    const sample = document.querySelector(".ui-reveal__sample-content")!;
    expect(sample.hasAttribute("inert")).toBe(true);
    expect(sample.closest("[aria-hidden=true]")).not.toBeNull();
    expect(screen.queryByRole("button", { name: "示例按钮" })).toBeNull();
    expect(mounts).toBe(0);
    act(() => vi.advanceTimersByTime(loading.showDelay + 10));
    act(() => {
      rerender(
        <Reveal isLoading={false} loadingLabel="正在加载" sample={<button type="button">示例按钮</button>}>
          <Real />
        </Reveal>,
      );
    });
    act(() => vi.runAllTimers());
    expect(screen.getByRole("button", { name: "真实按钮" })).toBeTruthy();
    expect(mounts).toBe(1);
  });

  it("什么占位都没给时画三行文字", () => {
    render(<Reveal isLoading loadingLabel="正在加载" />);
    expect(document.querySelectorAll(".ui-skeleton__line")).toHaveLength(3);
  });
});
