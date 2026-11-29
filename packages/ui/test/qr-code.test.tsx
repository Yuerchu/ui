/*
 * QRCode：同样的文字画出同样的模块；空内容不画残图；有标志时中心留白；可下载。
 */
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { QRCode } from "../src/components/qr-code/qr-code";

afterEach(() => cleanup());

const path = (label: string) => screen.getByRole("img", { name: label }).querySelector("path")?.getAttribute("d");

describe("QRCode", () => {
  it("同样的文字画出同样的模块，不同文字不同", () => {
    const view = render(<QRCode value="https://example.com/pay/42" label="支付二维码" />);
    const first = path("支付二维码");
    expect(first && first.length > 20).toBe(true);
    view.rerender(<QRCode value="https://example.com/pay/42" label="支付二维码" />);
    expect(path("支付二维码")).toBe(first);
    view.rerender(<QRCode value="https://example.com/pay/43" label="支付二维码" />);
    expect(path("支付二维码")).not.toBe(first);
  });

  it("空内容不画图，说明无法生成", () => {
    render(<QRCode value="" label="支付二维码" />);
    expect(screen.queryByRole("img")).toBeNull();
    expect(screen.getByText("无法生成二维码")).toBeTruthy();
  });

  it("有标志时仍画出码，并显示标志", () => {
    render(<QRCode value="https://example.com/pay/42" label="支付二维码" logo={<span>Ex</span>} />);
    expect(path("支付二维码")!.length).toBeGreaterThan(20);
    expect(screen.getByText("Ex")).toBeTruthy();
  });

  it("download 时有下载按钮", () => {
    render(<QRCode value="https://example.com/join" label="加入" download="join.png" />);
    expect(screen.getByRole("button", { name: "下载二维码" })).toBeTruthy();
  });
});
