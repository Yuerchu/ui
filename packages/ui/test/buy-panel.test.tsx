/*
 * BuyPanel：最低价加“起”、规格组命名、没货的组合禁用并写明、选全后价格和库存、数量上限（库存和限购）、
 * 没选全时按钮禁用并说明原因、加入购物车带 SKU 和数量、运费。
 */
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { BuySku } from "../src/components/buy-panel/buy-panel";
import { BuyPanel } from "../src/components/buy-panel/buy-panel";

afterEach(cleanup);

const OPTIONS = [
  { name: "外观颜色", values: [{ id: "black", label: "黑" }, { id: "silver", label: "银" }] },
  { name: "成色", values: [{ id: "99new", label: "99 新" }, { id: "95new", label: "95 新" }] },
];
const SKUS: BuySku[] = [
  { options: { 外观颜色: "black", 成色: "99new" }, price: 1499, stock: 40 },
  { options: { 外观颜色: "black", 成色: "95new" }, price: 2399, originalPrice: 2799, stock: 3 },
  { options: { 外观颜色: "silver", 成色: "99new" }, price: 1499, stock: 0 },
];

const price = (c: HTMLElement) => c.querySelector(".ui-buy-panel__price")!.textContent;

describe("BuyPanel", () => {
  it("没选全：最低价加起、按钮禁用并说明；没货的值禁用", () => {
    const { container } = render(<BuyPanel options={OPTIONS} skus={SKUS} shipping={0} />);
    expect(price(container)).toBe("价格 ¥1,499.00起");
    const reason = screen.getByText("请选择外观颜色、成色");
    const cart = screen.getByRole("button", { name: "加入购物车" });
    expect(cart.hasAttribute("disabled")).toBe(true);
    expect(cart.getAttribute("aria-describedby")).toBe(reason.id);
    // 银色只有 99 新，而且没货：银色整体不可选
    const colors = screen.getByRole("radiogroup", { name: "外观颜色" });
    expect(within(colors).getByRole("radio", { name: "银，无货" }).hasAttribute("disabled")).toBe(true);
    expect(screen.getByText("运费 包邮")).toBeTruthy();
  });

  it("选全：价格、原价、仅剩、数量上限取库存和限购的较小值，加入购物车带 SKU 和数量", async () => {
    const onAddToCart = vi.fn();
    const { container } = render(<BuyPanel options={OPTIONS} skus={SKUS} limit={2} onAddToCart={onAddToCart} />);
    fireEvent.click(screen.getByRole("radio", { name: "黑" }));
    fireEvent.click(screen.getByRole("radio", { name: "95 新" }));
    expect(price(container)).toBe("价格 ¥2,399.00原价 ¥2,799.00");
    expect(screen.getByText("仅剩 3 件")).toBeTruthy();
    expect(screen.getByText("每人限购 2 件")).toBeTruthy();
    // 库存 3、限购 2：按三次上箭头停在 2
    const quantity = screen.getByRole("textbox", { name: "数量" }) as HTMLInputElement;
    for (let i = 0; i < 3; i++) fireEvent.keyDown(quantity, { key: "ArrowUp" });
    expect(quantity.value).toBe("2");
    expect(screen.queryByText(/请选择/)).toBeNull();
    await act(async () => { fireEvent.click(screen.getByRole("button", { name: "加入购物车" })); });
    expect(onAddToCart).toHaveBeenCalledWith(SKUS[1], 2);
  });
});
