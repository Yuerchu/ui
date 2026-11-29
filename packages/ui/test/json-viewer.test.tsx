/*
 * JsonViewer：默认展开深度、每一行“键: 值”、字符串带引号、对象数组显示项数、路径做 id 和复制按钮名称、
 * 超过 100 项分批显示。
 */
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { JsonViewer } from "../src/components/json-viewer/json-viewer";
import { lastAnnouncement } from "./announcer";

afterEach(cleanup);

const rows = () => screen.getAllByRole("row").map((r) => r.querySelector(".ui-json__row")?.textContent);

describe("JsonViewer", () => {
  it("默认展开一层：字符串带引号、数字、null、对象和数组的项数", () => {
    render(<JsonViewer value={{ name: "web", n: 3, ok: null, env: { A: "1" }, list: [1, 2] }} />);
    expect(rows()).toEqual(["{ 5 项 }", '"name":"web"', '"n":3', '"ok":null', '"env":{ 1 项 }', '"list":[ 2 项 ]']);
  });

  it("defaultExpandDepth=2：第二层也展开", () => {
    render(<JsonViewer value={{ env: { A: "1" } }} defaultExpandDepth={2} />);
    expect(rows()).toContain('"A":"1"');
  });

  it("复制按钮的名称带路径（特殊的键用方括号）", () => {
    render(<JsonViewer value={{ "build-env": { A: "1" }, steps: [{ name: "x" }] }} defaultExpandDepth={3} />);
    expect(screen.getByRole("button", { name: '复制 $["build-env"] 的值' })).toBeTruthy();
    expect(screen.getByRole("button", { name: "复制 $.steps[0].name 的值" })).toBeTruthy();
  });

  it("超过 100 项：先显示 100 项和“显示另外 N 项”，点了再显示 100 项", () => {
    // 一百多行时 getByRole 要逐行算可访问名称，很慢：这里按文字找、按 role 属性数行
    const { container } = render(<JsonViewer value={{ logs: Array.from({ length: 150 }, (_, i) => i) }} defaultExpandDepth={2} />);
    const rows = () => container.querySelectorAll('[role="row"]');
    const more = screen.getByText(/显示另外 50 项/).closest('[role="row"]') as HTMLElement;
    expect(more).toBeTruthy();
    expect(rows()).toHaveLength(1 + 1 + 100 + 1);
    fireEvent.click(more);
    expect(rows()).toHaveLength(1 + 1 + 150);
    expect(screen.queryByText(/显示另外/)).toBeNull();
    // 渲染 150 行 Tree 在全量并发跑时本身就要几秒（单独跑不到 1 秒），默认 5 秒不够
  }, 15_000);
});

describe("JsonViewer 搜索", () => {
  const VALUE = { a: { status: "failed" }, b: [{ status: "ok" }, { status: "failed", note: "Safari" }] };

  it("命中的节点展开并标出；Enter 下一个，播报位置", () => {
    render(<JsonViewer value={VALUE} defaultExpandDepth={0} searchable />);
    const search = screen.getByRole("searchbox", { name: "搜索键名或值" });
    fireEvent.change(search, { target: { value: "FAILED" } });
    expect(screen.getByText("1 / 2")).toBeTruthy();
    const marks = [...document.querySelectorAll(".ui-json__mark")].map((m) => m.textContent);
    expect(marks).toEqual(["failed", "failed"]);
    expect(document.querySelector("[data-current]")!.getAttribute("data-path")).toBe("$.a.status");
    fireEvent.keyDown(search, { key: "Enter" });
    expect(document.querySelector("[data-current]")!.getAttribute("data-path")).toBe("$.b[1].status");
    expect(lastAnnouncement()).toBe("第 2 个，共 2 个");
    fireEvent.keyDown(search, { key: "Enter", shiftKey: true });
    expect(screen.getByText("1 / 2")).toBeTruthy();
  });

  it("按键名也能找；没有时写没有找到", () => {
    render(<JsonViewer value={VALUE} defaultExpandDepth={0} searchable />);
    const search = screen.getByRole("searchbox", { name: "搜索键名或值" });
    fireEvent.change(search, { target: { value: "note" } });
    expect(document.querySelector("[data-current]")!.getAttribute("data-path")).toBe("$.b[1].note");
    fireEvent.change(search, { target: { value: "zzz" } });
    expect(screen.getByText("没有找到")).toBeTruthy();
  });
});
