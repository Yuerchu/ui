/*
 * DownloadBox：区域和列表的名称、下载链接、主次按钮、提取码和复制按钮名称、资源信息、
 * 剩余次数、次数用完时禁用并说明、onDownload、在线演示。
 */
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { DownloadBox } from "../src/components/download-box/download-box";

afterEach(cleanup);

const SOURCES = [
  { id: "a", label: "本地下载", href: "/d/a" },
  { id: "b", label: "网盘 A", href: "/d/b", code: "k7m2", note: "需要登录" },
];

describe("DownloadBox", () => {
  it("区域、列表、下载链接、提取码、资源信息、演示", () => {
    render(<DownloadBox sources={SOURCES} meta={[{ label: "大小", value: "128 MB" }]} demoHref="/demo" />);
    const box = screen.getByRole("region", { name: "资源下载" });
    const list = within(box).getByRole("list", { name: "下载地址" });
    const links = within(list).getAllByRole("link");
    expect(links.map((a) => [a.textContent, a.getAttribute("href"), a.getAttribute("data-variant")])).toEqual([
      ["本地下载", "/d/a", "primary"],
      ["网盘 A", "/d/b", "secondary"],
    ]);
    expect(within(list).getByText("k7m2").tagName).toBe("CODE");
    expect(within(list).getByRole("button", { name: "复制网盘 A的提取码" })).toBeTruthy();
    expect(within(list).getByText("需要登录")).toBeTruthy();
    expect(box.querySelector("dt")!.textContent).toBe("大小");
    expect(box.querySelector("dd")!.textContent).toBe("128 MB");
    expect(within(box).getByRole("link", { name: "在线演示" }).getAttribute("href")).toBe("/demo");
    // 没写 remaining 不显示次数
    expect(box.querySelector(".ui-download-box__quota")).toBeNull();
  });

  it("剩余次数；点下载调用 onDownload", () => {
    const onDownload = vi.fn();
    render(<DownloadBox sources={SOURCES} remaining={1200} onDownload={onDownload} />);
    expect(screen.getByText("今天还能下载 1,200 次")).toBeTruthy();
    const link = screen.getByRole("link", { name: "网盘 A" });
    link.addEventListener("click", (e) => e.preventDefault());
    fireEvent.click(link);
    expect(onDownload).toHaveBeenCalledWith(SOURCES[1]);
  });

  it("次数用完：下载链接禁用，原因作为说明", () => {
    render(<DownloadBox sources={SOURCES} remaining={0} />);
    const quota = screen.getByText("今日下载次数已用完，请明天再试");
    for (const link of screen.getAllByRole("link")) {
      expect(link.getAttribute("aria-disabled")).toBe("true");
      expect(link.getAttribute("aria-describedby")).toBe(quota.id);
    }
  });
});
