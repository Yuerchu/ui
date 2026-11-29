/*
 * OrderCard / OrderDetail：订单卡命名、链接、状态、单种和多种商品的显示、实付；
 * 详情的区域命名、费用明细（优惠减号）、物流、进度、订单信息。
 */
import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { OrderCard, OrderDetail } from "../src/components/order-card/order-card";

afterEach(cleanup);

const A = { name: "玫瑰花束", spec: "11 枝装", price: 2399, quantity: 1, image: "/a.png" };
const B = { name: "千层蛋糕", price: 1199, quantity: 2, image: "/b.png" };

describe("OrderCard", () => {
  it("一种商品：命名、链接、状态、名称规格单价数量、实付、操作", () => {
    const { container } = render(<OrderCard orderNumber="123" href="/o/123" meta="陌上花房" status={{ label: "已完成", tone: "success" }} items={[A]} total={2399}
      actions={<button type="button">评价</button>} />);
    const card = screen.getByRole("article", { name: "订单 123" });
    expect(within(card).getByRole("link", { name: "订单 123" }).getAttribute("href")).toBe("/o/123");
    expect(within(card).getByText("已完成")).toBeTruthy();
    const item = within(within(card).getByRole("list", { name: "商品" })).getByRole("listitem");
    expect(item.textContent).toBe("玫瑰花束11 枝装¥2,399.00× 1");
    expect(container.querySelector(".ui-order-card__total")!.textContent).toBe("实付 ¥2,399.00");
    expect(within(card).getByRole("button", { name: "评价" })).toBeTruthy();
  });

  it("多种商品：缩略图隐藏、写总件数", () => {
    const { container } = render(<OrderCard orderNumber="9" status={{ label: "待收货" }} items={[A, B]} total={4797} />);
    expect(container.querySelector(".ui-order-card__thumb-row")!.getAttribute("aria-hidden")).toBe("true");
    expect(container.querySelectorAll(".ui-order-card__thumb-row img")).toHaveLength(2);
    expect(screen.getByText("共 3 件")).toBeTruthy();
    expect(screen.queryByRole("link")).toBeNull();
  });
});

describe("OrderDetail", () => {
  it("区域、费用明细、物流、进度、订单信息", () => {
    const { container } = render(
      <OrderDetail
        status={{ label: "待收货", tone: "accent" }}
        statusDescription="卖家已发货"
        progress={{ steps: [{ label: "下单" }, { label: "发货" }, { label: "收货" }], current: 1 }}
        address={{ name: "宋文静", phone: "139", address: "上海" }}
        items={[A, B]}
        fees={[{ label: "商品总价", amount: 4797 }, { label: "满减", amount: 200, isDiscount: true }]}
        total={4597}
        logistics={[{ id: "1", time: new Date("2026-11-12T08:00:00+08:00"), title: "已到达静安" }]}
        info={[{ label: "订单号", value: "123" }]}
      />,
    );
    expect(screen.getByText("卖家已发货")).toBeTruthy();
    expect(screen.getByRole("list", { name: "订单进度" })).toBeTruthy();
    expect(within(screen.getByRole("region", { name: "收货地址" })).getByText("上海")).toBeTruthy();
    const goods = screen.getByRole("region", { name: "商品" });
    expect(within(goods).getAllByRole("listitem")).toHaveLength(2);
    const fees = [...container.querySelectorAll(".ui-order-detail__fees > div")].map((d) => d.textContent);
    expect(fees).toEqual(["商品总价¥4,797.00", "满减-¥200.00", "实付¥4,597.00"]);
    expect(within(screen.getByRole("region", { name: "物流" })).getByText("已到达静安")).toBeTruthy();
    expect(within(screen.getByRole("region", { name: "订单信息" })).getByText("123")).toBeTruthy();
    expect(screen.getAllByRole("heading", { level: 2 }).map((h) => h.textContent)).toEqual(["收货地址", "商品", "物流", "订单信息"]);
  });
});
