/*
 * Table：grid 角色、行标题、排序的 aria-sort、空状态。
 */
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { SortDescriptor } from "react-aria-components";
import { Cell, Column, Row, Table, TableBody, TableHeader } from "../src/components/table/table";
import { loading } from "../src/lib/motion-tokens";

afterEach(cleanup);

describe("Table", () => {
  it("grid + 行标题", () => {
    render(
      <Table aria-label="检验标本">
        <TableHeader>
          <Column isRowHeader>检验项目</Column>
          <Column>检验组</Column>
        </TableHeader>
        <TableBody>
          <Row>
            <Cell>血常规五分类</Cell>
            <Cell>临检室</Cell>
          </Row>
        </TableBody>
      </Table>,
    );
    expect(screen.getByRole("grid", { name: "检验标本" })).toBeTruthy();
    expect(screen.getByRole("rowheader").textContent).toBe("血常规五分类");
  });

  it("排序：表头带 aria-sort，点击后 onSortChange 给出新方向", () => {
    let next: SortDescriptor | undefined;
    render(
      <Table aria-label="检验标本" sortDescriptor={{ column: "name", direction: "ascending" }} onSortChange={(d) => (next = d)}>
        <TableHeader>
          <Column id="name" isRowHeader allowsSorting>
            检验项目
          </Column>
        </TableHeader>
        <TableBody>
          <Row>
            <Cell>血常规五分类</Cell>
          </Row>
        </TableBody>
      </Table>,
    );
    const header = screen.getByRole("columnheader", { name: "检验项目" });
    expect(header.getAttribute("aria-sort")).toBe("ascending");
    fireEvent.click(header);
    expect(next).toEqual({ column: "name", direction: "descending" });
  });

  it("没有数据时显示“没有数据”", () => {
    render(
      <Table aria-label="成员">
        <TableHeader>
          <Column isRowHeader>姓名</Column>
        </TableHeader>
        <TableBody>{[]}</TableBody>
      </Table>,
    );
    expect(screen.getByText("没有数据")).toBeTruthy();
  });

  it("isLoading：表头照常，表体画占位行（等待阶段看不见），外层 aria-busy，读屏读说明", () => {
    vi.useFakeTimers();
    try {
      const view = (isLoading: boolean) => (
        <Table aria-label="成员" isLoading={isLoading} loadingRowCount={4} loadingLabel="正在加载成员">
          <TableHeader>
            <Column isRowHeader>姓名</Column>
          </TableHeader>
          <TableBody items={isLoading ? [] : [{ id: "a", name: "陈志远" }]}>{(r) => <Row><Cell>{r.name}</Cell></Row>}</TableBody>
        </Table>
      );
      const { container, rerender } = render(view(true));
      expect(container.querySelector(".ui-table__container")?.getAttribute("aria-busy")).toBe("true");
      expect(screen.getByRole("columnheader", { name: "姓名" })).toBeTruthy();
      expect(screen.getByText("正在加载成员")).toBeTruthy();
      const skeleton = container.querySelector<HTMLElement>(".ui-table__skeleton")!;
      expect(skeleton.querySelectorAll(".ui-skeleton")).toHaveLength(4);
      expect(skeleton.dataset.waiting).toBe("true");
      act(() => vi.advanceTimersByTime(loading.showDelay));
      expect(container.querySelector<HTMLElement>(".ui-table__skeleton")!.dataset.waiting).toBeUndefined();
      rerender(view(false));
      expect(container.querySelector(".ui-table__container")?.getAttribute("aria-busy")).toBeNull();
      expect(screen.getByRole("rowheader", { name: "陈志远" })).toBeTruthy();
    } finally {
      vi.useRealTimers();
    }
  });
});
