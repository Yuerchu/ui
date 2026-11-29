/*
 * ProductCard：article 命名、标题链接、价格读法（价格、原价）、优惠标签、紧凑销量、店铺、操作、已售罄。
 */
import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { ProductCard } from "../src/components/product-card/product-card";

afterEach(cleanup);

describe("ProductCard", () => {
  it("命名、链接、价格、标签、销量、店铺、操作", () => {
    const { container } = render(
      <ProductCard name="富士 X-T5 机身" href="/p/1" image="/p.png" price={2399} originalPrice={2799} tags={["满 2000 减 200", "包邮"]} sold={12650} shop="光影相机行"
        action={<button type="button">加入购物车</button>} />,
    );
    const card = screen.getByRole("article", { name: "富士 X-T5 机身" });
    expect(within(card).getByRole("link", { name: "富士 X-T5 机身" }).getAttribute("href")).toBe("/p/1");
    expect(container.querySelector(".ui-product-card__price")!.textContent).toBe("价格 ¥2,399.00原价 ¥2,799.00");
    expect(within(card).getAllByRole("listitem").map((li) => li.textContent)).toEqual(["满 2000 减 200", "包邮"]);
    expect(within(card).getByText("已售 1.3万")).toBeTruthy();
    expect(within(card).getByText("光影相机行")).toBeTruthy();
    expect(within(card).getByRole("button", { name: "加入购物车" })).toBeTruthy();
    expect(container.querySelector("img")!.getAttribute("alt")).toBe("");
    expect(card.hasAttribute("data-sold-out")).toBe(false);
  });

  it("已售罄：标记和文字；没有原价时只有现价", () => {
    const { container } = render(<ProductCard name="碳纤维三脚架" href="/p/2" price={459} currency="USD" isSoldOut />);
    const card = screen.getByRole("article", { name: "碳纤维三脚架" });
    expect(card.hasAttribute("data-sold-out")).toBe(true);
    expect(within(card).getByText("已售罄")).toBeTruthy();
    expect(container.querySelector(".ui-product-card__price")!.textContent).toBe("价格 US$459.00");
  });
});
