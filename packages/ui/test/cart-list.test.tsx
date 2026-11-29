/*
 * CartList：列表命名、失效商品单独成组不能勾选、全选和半选、单行勾选、数量、删除播报、合计和结算、空态。
 */
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { CartLine } from "../src/components/cart-list/cart-list";
import { CartList } from "../src/components/cart-list/cart-list";
import { lastAnnouncement, resetAnnouncements } from "./announcer";

afterEach(() => {
  cleanup();
  resetAnnouncements();
});

const ITEMS: CartLine[] = [
  { id: "a", name: "直线导轨", price: 2399, quantity: 1, maxQuantity: 2 },
  { id: "b", name: "内六角螺钉", price: 1199, quantity: 2 },
  { id: "c", name: "步进电机", price: 459, quantity: 1, invalidReason: "无货" },
];

describe("CartList", () => {
  it("分组、失效不能勾选、合计按勾选的有效商品算", () => {
    const { container } = render(<CartList items={ITEMS} selectedIds={["b", "c"]} onSelectionChange={() => {}} />);
    const cart = screen.getByRole("list", { name: "购物车" });
    expect(within(cart).getAllByRole("listitem")).toHaveLength(2);
    const invalid = screen.getByRole("list", { name: "失效商品（1）" });
    expect(within(invalid).getByRole("checkbox", { name: "选择 步进电机" }).hasAttribute("disabled")).toBe(true);
    expect(within(invalid).getByText("失效：无货")).toBeTruthy();
    expect(within(invalid).queryByRole("textbox")).toBeNull();
    expect(screen.getByText("已选 2 件")).toBeTruthy();
    expect(container.querySelector(".ui-cart-list__total strong")!.textContent).toBe("¥2,398.00");
    // 部分勾选：全选是半选
    expect((screen.getByRole("checkbox", { name: "全选" }) as HTMLInputElement).indeterminate).toBe(true);
  });

  it("全选只选有效商品；单行勾选；去结算带勾选的 id", () => {
    const onSelectionChange = vi.fn();
    const onCheckout = vi.fn();
    const { rerender } = render(<CartList items={ITEMS} selectedIds={[]} onSelectionChange={onSelectionChange} onCheckout={onCheckout} />);
    expect(screen.getByRole("button", { name: "去结算" }).hasAttribute("disabled")).toBe(true);
    fireEvent.click(screen.getByRole("checkbox", { name: "全选" }));
    expect(onSelectionChange).toHaveBeenLastCalledWith(["a", "b"]);
    fireEvent.click(screen.getByRole("checkbox", { name: "选择 内六角螺钉" }));
    expect(onSelectionChange).toHaveBeenLastCalledWith(["b"]);
    rerender(<CartList items={ITEMS} selectedIds={["a"]} onSelectionChange={onSelectionChange} onCheckout={onCheckout} />);
    fireEvent.click(screen.getByRole("button", { name: "去结算" }));
    expect(onCheckout).toHaveBeenCalledWith(["a"]);
  });

  it("改数量（受上限约束）；删除播报", () => {
    const onQuantityChange = vi.fn();
    const onRemove = vi.fn();
    render(<CartList items={ITEMS} selectedIds={[]} onSelectionChange={() => {}} onQuantityChange={onQuantityChange} onRemove={onRemove} />);
    const quantity = screen.getByRole("textbox", { name: "直线导轨 的数量" });
    fireEvent.keyDown(quantity, { key: "ArrowUp" });
    expect(onQuantityChange).toHaveBeenLastCalledWith("a", 2);
    fireEvent.click(screen.getByRole("button", { name: "删除 内六角螺钉" }));
    expect(onRemove).toHaveBeenCalledWith("b");
    expect(lastAnnouncement()).toBe("已删除 内六角螺钉");
  });

  it("空购物车", () => {
    render(<CartList items={[]} selectedIds={[]} onSelectionChange={() => {}} />);
    expect(screen.getByText("购物车是空的")).toBeTruthy();
  });
});
