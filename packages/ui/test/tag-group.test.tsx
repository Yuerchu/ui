/*
 * TagGroup：删除（按钮和 Backspace）、多选。
 */
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { Tag, TagGroup } from "../src/components/tag-group/tag-group";

afterEach(cleanup);

describe("TagGroup", () => {
  it("删除按钮和 Backspace 都会调用 onRemove", () => {
    const removed: string[] = [];
    render(
      <TagGroup label="已选条件" onRemove={(keys) => removed.push(...([...keys] as string[]))}>
        <Tag id="bug">缺陷</Tag>
        <Tag id="me">分配给我</Tag>
      </TagGroup>,
    );
    expect(screen.getByRole("grid", { name: "已选条件" })).toBeTruthy();
    fireEvent.click(screen.getAllByRole("button")[0]!);
    const tag = screen.getByRole("row", { name: "分配给我" });
    act(() => tag.focus());
    fireEvent.keyDown(tag, { key: "Backspace" });
    expect(removed).toEqual(["bug", "me"]);
  });

  it("多选：点击切换选中", () => {
    let selected: string[] = [];
    render(
      <TagGroup label="技术栈" selectionMode="multiple" onSelectionChange={(keys) => (selected = [...keys] as string[])}>
        <Tag id="react">React</Tag>
        <Tag id="vue">Vue</Tag>
      </TagGroup>,
    );
    fireEvent.click(screen.getByRole("row", { name: "Vue" }));
    expect(selected).toEqual(["vue"]);
    expect(screen.getByRole("row", { name: "Vue" }).getAttribute("aria-selected")).toBe("true");
  });
});
