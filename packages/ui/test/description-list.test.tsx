import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { DescriptionItem, DescriptionList } from "../src/components/description-list/description-list";

afterEach(cleanup);

describe("DescriptionList", () => {
  it("输出原生 dl/dt/dd 并在值为空时统一显示占位符（保留 0）", () => {
    render(
      <DescriptionList aria-label="详情">
        <DescriptionItem label="编号">A-01</DescriptionItem>
        <DescriptionItem label="备注">{null}</DescriptionItem>
        <DescriptionItem label="空字符串">{""}</DescriptionItem>
        <DescriptionItem label="告警次数">{0}</DescriptionItem>
      </DescriptionList>,
    );
    const dl = screen.getByLabelText("详情");
    expect(dl.tagName).toBe("DL");
    expect(dl.getAttribute("data-layout")).toBe("horizontal");
    expect(dl.getAttribute("data-variant")).toBe("plain");
    expect(dl.getAttribute("data-size")).toBe("md");
    const dds = dl.querySelectorAll("dd");
    expect(dds[0]!.textContent).toBe("A-01");
    expect(dds[1]!.textContent).toBe("—");
    expect(dds[1]!.hasAttribute("data-empty")).toBe(true);
    expect(dds[2]!.textContent).toBe("—");
    expect(dds[3]!.textContent).toBe("0");
    expect(dds[3]!.hasAttribute("data-empty")).toBe(false);
  });

  it("isLoading 时保留 dt 名称、将 dd 替换为骨架占位并标记 aria-busy", () => {
    render(
      <DescriptionList aria-label="详情" isLoading>
        <DescriptionItem label="状态">已发运</DescriptionItem>
        <DescriptionItem label="司机">周建华</DescriptionItem>
      </DescriptionList>,
    );
    const dl = screen.getByLabelText("详情");
    expect(dl.getAttribute("aria-busy")).toBe("true");
    expect(screen.getByText("状态")).toBeTruthy();
    expect(screen.getByText("司机")).toBeTruthy();
    expect(screen.queryByText("已发运")).toBeNull();
    expect(dl.querySelectorAll(".ui-skeleton").length).toBe(2);
  });

  it("支持 grid 多列、span 跨列与自定义 emptyText", () => {
    const { container } = render(
      <DescriptionList layout="grid" columns={3} variant="bordered" size="sm" emptyText="未填写">
        <DescriptionItem label="地址" span={2}>
          {undefined}
        </DescriptionItem>
      </DescriptionList>,
    );
    const dl = container.querySelector("dl")!;
    expect(dl.getAttribute("data-layout")).toBe("grid");
    expect(dl.getAttribute("data-columns")).toBe("3");
    expect(dl.getAttribute("data-variant")).toBe("bordered");
    expect(dl.getAttribute("data-size")).toBe("sm");
    expect(dl.querySelector("[data-span='2']")).toBeTruthy();
    expect(dl.querySelector("dd")!.textContent).toBe("未填写");
  });
});
