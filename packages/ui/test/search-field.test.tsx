/*
 * SearchField：searchbox 角色、Esc 清空、Enter 提交、清除按钮。
 */
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { SearchField } from "../src/components/search-field/search-field";

afterEach(cleanup);

describe("SearchField", () => {
  it("Esc 清空，Enter 提交", () => {
    let submitted = "";
    render(<SearchField aria-label="搜索项目" defaultValue="fox" onSubmit={(v) => (submitted = v)} />);
    const box = screen.getByRole("searchbox", { name: "搜索项目" }) as HTMLInputElement;
    act(() => box.focus());
    fireEvent.keyDown(box, { key: "Enter" });
    expect(submitted).toBe("fox");
    fireEvent.keyDown(box, { key: "Escape" });
    expect(box.value).toBe("");
  });

  it("清除按钮：不在 Tab 顺序里，点了以后清空", () => {
    render(<SearchField aria-label="搜索项目" defaultValue="fox" />);
    const clear = screen.getByRole("button");
    expect(clear.getAttribute("tabindex")).toBe("-1");
    fireEvent.click(clear);
    expect((screen.getByRole("searchbox") as HTMLInputElement).value).toBe("");
  });
});
