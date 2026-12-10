import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import type { EmojiData } from "frimousse";
import { createRef } from "react";
import { I18nProvider } from "react-aria-components";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { loadEmojiCatalog } from "../src/components/emoji-picker/emoji-catalog";
import { EmojiPicker } from "../src/components/emoji-picker/emoji-picker";

// 只替换异步数据边界，网格、键盘与肤色都用真实 frimousse；全量数据另由生成器和浏览器用例验证。
vi.mock("../src/components/emoji-picker/emoji-catalog", () => ({ loadEmojiCatalog: vi.fn() }));
function catalog(locale: string): EmojiData {
  const zh = locale === "zh";
  return {
    locale,
    categories: [{ index: 0, label: zh ? "表情" : "Emoji" }],
    skinTones: { light: zh ? "浅色" : "Light", "medium-light": "2", medium: "3", "medium-dark": "4", dark: "5" },
    emojis: [
      { emoji: "😀", label: zh ? "嘿嘿" : "Grinning face", tags: zh ? ["笑脸", "xiaolian", "xl"] : ["grin"],
        category: 0, version: 1 },
      { emoji: "👋", label: zh ? "挥手" : "Waving hand", tags: [], category: 0, version: 1,
        skins: { light: "👋🏻", "medium-light": "👋🏼", medium: "👋🏽", "medium-dark": "👋🏾", dark: "👋🏿" } },
      { emoji: "👩‍💻", label: zh ? "程序员" : "Technologist", tags: [], category: 0, version: 4 },
    ],
  };
}

const cell = (name: string) => screen.findByRole("gridcell", { name });
const recent = () => within(screen.getByRole("group", { name: "最近使用" }));
const search = () => screen.getByRole("searchbox");
beforeEach(() => { vi.mocked(loadEmojiCatalog).mockReset().mockImplementation(async (locale) => catalog(locale)); });
afterEach(() => { cleanup(); vi.restoreAllMocks(); });

describe("EmojiPicker", () => {
  it("内嵌面板有名称和 ref，首行、首列从 1 起，不自动聚焦或选择", async () => {
    const ref = createRef<HTMLDivElement>();
    const onSelect = vi.fn();
    render(<EmojiPicker ref={ref} onSelect={onSelect} />);
    const first = await cell("嘿嘿");
    expect(ref.current).toBe(screen.getByRole("group", { name: "选择表情" }));
    expect(first.getAttribute("aria-colindex")).toBe("1");
    expect(first.closest('[role="row"]')?.getAttribute("aria-rowindex")).toBe("1");
    expect(screen.getAllByRole("row")).toHaveLength(1);
    expect(ref.current?.contains(document.activeElement)).toBe(false);
    expect(onSelect).not.toHaveBeenCalled();
  });

  it("完整字符只返回一次；最近使用去重置顶", async () => {
    const onSelect = vi.fn();
    render(<EmojiPicker onSelect={onSelect} />);
    const face = await cell("嘿嘿");
    fireEvent.click(face);
    fireEvent.click(await cell("程序员"));
    fireEvent.click(recent().getByRole("button", { name: "嘿嘿" }));
    expect(onSelect.mock.calls.flat()).toEqual(["😀", "👩‍💻", "😀"]);
    expect(recent().getAllByRole("button").map((b) => b.textContent)).toEqual(["😀", "👩‍💻"]);
  });

  it("外部列表决定显示顺序，上限 16；选中不修改传入数组", async () => {
    const input = Object.freeze(["👋", "👋", ...Array.from("🍇🍈🍉🍊🍋🍌🍍🍎🍏🍐🍑🍒🍓🍅🍆🍞")]);
    const onSelect = vi.fn();
    const view = render(<EmojiPicker recentEmojis={input} onSelect={onSelect} />);
    fireEvent.click(await cell("嘿嘿"));
    expect(recent().getAllByRole("button")).toHaveLength(16);
    expect(recent().getAllByRole("button")[0]?.textContent).toBe("👋");
    expect(recent().queryByRole("button", { name: "嘿嘿" })).toBeNull();
    view.rerender(<EmojiPicker recentEmojis={["😀"]} onSelect={onSelect} />);
    expect(recent().getByRole("button", { name: "嘿嘿" })).toBeTruthy();
  });

  it("肤色影响下次选择，不改写以前的字符", async () => {
    const onSelect = vi.fn();
    render(<EmojiPicker onSelect={onSelect} />);
    fireEvent.click(await cell("挥手"));
    fireEvent.click(screen.getByRole("button", { name: /^肤色：/ }));
    await waitFor(() => expect(screen.getByRole("gridcell", { name: "挥手" }).textContent).toBe("👋🏻"));
    fireEvent.click(await cell("挥手"));
    expect(onSelect.mock.calls.flat()).toEqual(["👋", "👋🏻"]);
    expect(recent().getByRole("button", { name: "挥手（浅色）" }).textContent).toBe("👋🏻");
    expect(recent().getByRole("button", { name: "挥手" }).textContent).toBe("👋");
  });

  it("输入法确认候选不选表情；同一个最终 input 值只在组字结束后生效", async () => {
    const onSelect = vi.fn();
    render(<EmojiPicker onSelect={onSelect} />);
    await cell("挥手");
    const field = search();
    act(() => field.focus());
    fireEvent.input(field, { target: { value: "挥手" } });
    await waitFor(() => expect(screen.getAllByRole("gridcell")).toHaveLength(1));
    fireEvent.compositionStart(field);
    fireEvent.input(field, { target: { value: "笑" }, isComposing: true });
    const allowed = fireEvent.keyDown(field, { key: "Enter", isComposing: true });
    expect(onSelect).not.toHaveBeenCalled();
    expect(allowed).toBe(true);
    expect(screen.getByRole("gridcell", { name: "挥手" })).toBeTruthy();
    fireEvent.compositionEnd(field, { data: "笑" });
    await cell("嘿嘿");
    fireEvent.keyDown(field, { key: "Enter" });
    expect(onSelect.mock.calls.flat()).toEqual(["😀"]);
  });

  it("无结果的 Enter 不选表情，也不触发外层表单的隐式提交", async () => {
    const onSelect = vi.fn();
    render(<form><EmojiPicker onSelect={onSelect} /></form>);
    await cell("嘿嘿");
    fireEvent.input(search(), { target: { value: "zzzzzz" } });
    await screen.findByText("没有匹配的表情，试试别的关键词。");
    expect(fireEvent.keyDown(search(), { key: "Enter" })).toBe(false);
    expect(onSelect).not.toHaveBeenCalled();
  });

  it("中文数据晚到也不会覆盖切换后的英文界面", async () => {
    let finish!: (data: EmojiData) => void;
    vi.mocked(loadEmojiCatalog).mockImplementationOnce(() => new Promise((resolve) => { finish = resolve; }));
    const panel = (locale: string) => <I18nProvider locale={locale}><EmojiPicker onSelect={vi.fn()} /></I18nProvider>;
    const view = render(panel("zh-CN"));
    await waitFor(() => expect(loadEmojiCatalog).toHaveBeenCalledWith("zh"));
    view.rerender(panel("en-US"));
    await cell("Grinning face");
    await act(async () => finish(catalog("zh")));
    expect(screen.getByRole("searchbox", { name: "Search emojis" })).toBeTruthy();
    expect(screen.queryByRole("gridcell", { name: "嘿嘿" })).toBeNull();
  });

  it("加载失败给出重试，重试后焦点留在面板内", async () => {
    const failure = new Error("local chunk unavailable");
    const log = vi.spyOn(console, "error").mockImplementation((error) => { if (error !== failure) throw error; });
    vi.mocked(loadEmojiCatalog).mockRejectedValueOnce(failure);
    render(<EmojiPicker onSelect={vi.fn()} />);
    const alert = await screen.findByRole("alert");
    fireEvent.click(within(alert).getByRole("button", { name: "重试" }));
    await cell("嘿嘿");
    expect(document.activeElement).toBe(search());
    expect(screen.queryByRole("alert")).toBeNull();
    expect(log).toHaveBeenCalledWith(failure);
  });

  it("regionPolicy 默认过滤敏感旗帜表情，standard 保留全量", async () => {
    const withFlags = (): EmojiData => ({
      ...catalog("zh"),
      emojis: [
        ...catalog("zh").emojis,
        { emoji: "🇨🇳", label: "旗: 中国", tags: ["CN"], category: 0, version: 0.6 },
        { emoji: "🇭🇰", label: "旗: 中国香港特别行政区", tags: ["HK"], category: 0, version: 2 },
        { emoji: "🇹🇼", label: "旗: 台湾", tags: ["TW"], category: 0, version: 2 },
        { emoji: "🇽🇰", label: "旗: 科索沃", tags: ["XK"], category: 0, version: 2 },
      ],
    });
    vi.mocked(loadEmojiCatalog).mockImplementation(async () => withFlags());

    const view = render(<EmojiPicker onSelect={vi.fn()} recentEmojis={["😀", "🇹🇼"]} />);
    await cell("旗: 中国");
    expect(screen.getByRole("gridcell", { name: "旗: 中国香港特别行政区" })).toBeTruthy();
    expect(screen.queryByRole("gridcell", { name: "旗: 台湾" })).toBeNull();
    expect(screen.queryByRole("gridcell", { name: "旗: 科索沃" })).toBeNull();
    expect(recent().getAllByRole("button").map((b) => b.textContent)).toEqual(["😀"]);

    view.rerender(<EmojiPicker onSelect={vi.fn()} regionPolicy="standard" recentEmojis={["😀", "🇹🇼"]} />);
    await cell("旗: 台湾");
    expect(screen.getByRole("gridcell", { name: "旗: 科索沃" })).toBeTruthy();
    expect(recent().getAllByRole("button").map((b) => b.textContent)).toEqual(["😀", "🇹🇼"]);
  });
});
