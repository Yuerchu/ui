/*
 * PricingPlan：以方案名命名的 article；推荐角标在名称里；不含的功能有"不含："；文字价格原样显示。
 */
import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { PricingPlan } from "../src/components/pricing-plan/pricing-plan";

// NumberFlow 在 jsdom 里不能更新（见 animated-number.test）
vi.mock("@number-flow/react", () => ({ default: ({ value }: { value: number }) => <span>{value}</span> }));

afterEach(cleanup);

describe("PricingPlan", () => {
  it("article 以方案名命名；推荐角标在名称里", () => {
    render(<PricingPlan name="团队版" price={99} isRecommended />);
    const plan = screen.getByRole("article", { name: "团队版 推荐" });
    expect(plan.dataset.recommended).toBe("true");
    expect(within(plan).getByRole("heading", { level: 3 }).textContent).toBe("团队版 推荐");
  });

  it("不含的功能读出“不含：”；文字价格原样显示", () => {
    render(<PricingPlan name="企业版" price="联系我们" features={[{ label: "单点登录" }, { label: "审计日志", included: false }]} />);
    const items = screen.getAllByRole("listitem").map((li) => li.textContent);
    expect(items).toEqual(["单点登录", "不含：审计日志"]);
    expect(screen.getByText("联系我们")).toBeTruthy();
  });
});
