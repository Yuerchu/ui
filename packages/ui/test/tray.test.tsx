/*
 * Tray：有标题时是命名区域、没标题时是普通容器；面板默认画行间线，divided=false 不画；底栏。
 */
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { Tray, TrayPanel } from "../src/components/tray/tray";

afterEach(cleanup);

describe("Tray", () => {
  it("有标题时是以标题命名的区域；说明、操作、底栏都在", () => {
    render(
      <Tray heading="部署记录" description="最近 7 天" actions={<button type="button">查看全部</button>} footer="改动会立即生效">
        <TrayPanel>
          <div>一</div>
          <div>二</div>
        </TrayPanel>
      </Tray>,
    );
    const region = screen.getByRole("region", { name: /部署记录/ });
    expect(region.textContent).toContain("最近 7 天");
    expect(screen.getByRole("button", { name: "查看全部" })).toBeTruthy();
    expect(screen.getByText("改动会立即生效")).toBeTruthy();
    expect(region.querySelector(".ui-tray__panel")!.hasAttribute("data-divided")).toBe(true);
  });

  it("没标题时不是区域；divided=false 不画行间线", () => {
    const { container } = render(
      <Tray>
        <TrayPanel divided={false}>图</TrayPanel>
      </Tray>,
    );
    expect(screen.queryByRole("region")).toBeNull();
    expect(container.querySelector(".ui-tray__panel")!.hasAttribute("data-divided")).toBe(false);
  });
});
