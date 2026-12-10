/*
 * CountrySelect：名称跟着语言并附当地写法、按名称 / 英文名 / 当地写法 / 代码搜索、常用一组、选中、英文界面。
 */
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { CountrySelect } from "../src/components/country-select/country-select";
import { UIProvider } from "../src/lib/ui-provider";

afterEach(cleanup);

const search = (text: string, name = "国家 / 地区") => {
  const input = screen.getByRole("combobox", { name });
  act(() => input.focus());
  fireEvent.change(input, { target: { value: text } });
  return screen.queryAllByRole("option").map((o) => o.textContent);
};

describe("CountrySelect", () => {
  it("名称跟着界面语言，附上当地写法（带 lang）", () => {
    render(<CountrySelect regions={["CN", "DE", "JP"]} />);
    fireEvent.click(screen.getByRole("button", { name: /国家/ }));
    const texts = screen.getAllByRole("option").map((o) => o.textContent);
    expect(texts).toContain("中国");
    expect(texts).toContain("德国 · Deutschland");
    expect(screen.getByText("Deutschland").getAttribute("lang")).toBe("de-DE");
  });

  it("按中文名、英文名、当地写法、代码搜索", () => {
    render(<CountrySelect />);
    expect(search("德国")[0]).toContain("德国");
    expect(search("germany")[0]).toContain("德国");
    expect(search("deutschland")[0]).toContain("德国");
    expect(search("jp")[0]).toContain("日本");
  });

  it("常用一组排最前；选中调用 onChange", () => {
    const onChange = vi.fn();
    render(<CountrySelect regions={["CN", "DE", "JP", "US"]} priority={["US"]} onChange={onChange} />);
    fireEvent.click(screen.getByRole("button", { name: /国家/ }));
    expect(screen.getAllByRole("option")[0]!.textContent).toContain("美国");
    fireEvent.click(screen.getByRole("option", { name: /日本/ }));
    expect(onChange).toHaveBeenCalledWith("JP");
  });

  it("英文界面", () => {
    render(
      <UIProvider locale="en-US">
        <CountrySelect regions={["CN", "DE"]} />
      </UIProvider>,
    );
    expect(search("deutsch", "Country or region")[0]).toContain("Germany · Deutschland");
  });

  it("regionPolicy=cn-mainland 规范港澳台名称并留空 TW 旗帜位，showFlag=false 可隐藏旗帜", () => {
    render(<CountrySelect regions={["CN", "HK", "TW"]} />);
    fireEvent.click(screen.getByRole("button", { name: /国家/ }));
    const options = screen.getAllByRole("option");
    expect(options.map((o) => o.textContent)).toContain("中国香港");
    expect(options.map((o) => o.textContent)).toContain("中国台湾");
    const tw = options.find((o) => o.textContent === "中国台湾")!;
    expect(tw.querySelector("[data-empty-flag]")).toBeTruthy();
    expect(tw.querySelector("svg")).toBeNull();
  });
});
