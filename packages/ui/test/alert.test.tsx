/*
 * Alert：默认不打断读屏；shouldAnnounce 按语气选 alert / status。
 */
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { Alert } from "../src/components/alert/alert";

afterEach(cleanup);

describe("Alert", () => {
  it("默认没有 role，不打断读屏", () => {
    const { container } = render(<Alert heading="试用还剩 3 天" />);
    expect(container.querySelector(".ui-alert")?.hasAttribute("role")).toBe(false);
  });

  it("shouldAnnounce：danger / warning 是 alert，其他是 status", () => {
    render(
      <>
        <Alert tone="danger" heading="付款失败" shouldAnnounce />
        <Alert tone="success" heading="已验证" shouldAnnounce />
      </>,
    );
    expect(screen.getByRole("alert").textContent).toContain("付款失败");
    expect(screen.getByRole("status").textContent).toContain("已验证");
  });

  it("传了 onDismiss 才有关闭按钮", () => {
    let dismissed = false;
    const { rerender } = render(<Alert heading="提示" />);
    expect(screen.queryByRole("button", { name: "关闭提示" })).toBeNull();
    rerender(<Alert heading="提示" onDismiss={() => (dismissed = true)} />);
    const button = screen.getByRole("button", { name: "关闭提示" });
    fireEvent.keyDown(button, { key: "Enter" });
    fireEvent.keyUp(button, { key: "Enter" });
    expect(dismissed).toBe(true);
  });
});

describe("Alert 图标", () => {
  it("四种语气四个不同的图标：警告和危险不只靠颜色区分", () => {
    const tones = ["neutral", "success", "warning", "danger"] as const;
    const icons = tones.map((tone) => {
      const { container, unmount } = render(<Alert tone={tone} heading="标题" />);
      const svg = container.querySelector(".ui-alert svg")!.innerHTML;
      unmount();
      return svg;
    });
    expect(new Set(icons).size).toBe(4);
  });
});
