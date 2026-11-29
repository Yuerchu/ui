/*
 * Link：外部链接的 target / rel 和读屏提示。
 */
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { Link } from "../src/components/link/link";

afterEach(cleanup);

describe("Link", () => {
  it("外部链接：新窗口打开、noopener，读屏名称里带“在新窗口打开”", () => {
    render(
      <Link href="https://example.com" isExternal>
        示例网站
      </Link>,
    );
    const a = screen.getByRole("link", { name: /示例网站/ });
    expect(a.getAttribute("target")).toBe("_blank");
    expect(a.getAttribute("rel")).toBe("noopener noreferrer");
    expect(a.textContent).toContain("在新窗口打开");
    expect(a.querySelector("svg")?.getAttribute("aria-hidden")).toBe("true");
  });

  it("站内链接不加 target", () => {
    render(<Link href="/billing">账单设置</Link>);
    expect(screen.getByRole("link", { name: "账单设置" }).hasAttribute("target")).toBe(false);
  });
});
