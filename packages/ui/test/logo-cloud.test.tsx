/*
 * LogoCloud：以 label 命名的列表、每项读出名字；滚动时第二份对读屏隐藏且 inert；暂停按钮切换。
 */
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { LogoCloud } from "../src/components/logo-cloud/logo-cloud";

afterEach(cleanup);

const items = ["Acme", "Globex"].map((name) => ({ name, logo: <svg /> }));

describe("LogoCloud", () => {
  it("以 label 命名的列表，每项读出名字", () => {
    render(<LogoCloud label="这些团队在用" items={items} />);
    const list = screen.getByRole("list", { name: "这些团队在用" });
    expect(screen.getAllByRole("listitem").map((li) => li.textContent)).toEqual(["Acme", "Globex"]);
    expect(list).toBeTruthy();
  });

  it("滚动：读屏只看到一份；暂停按钮切换", () => {
    const { container } = render(<LogoCloud label="这些团队在用" items={items} isScrolling />);
    expect(screen.getAllByRole("list")).toHaveLength(1);
    const copy = container.querySelectorAll(".ui-logo-cloud__list")[1]!;
    expect(copy.getAttribute("aria-hidden")).toBe("true");
    expect(copy.hasAttribute("inert")).toBe(true);
    const toggle = screen.getByRole("button", { name: "暂停滚动" });
    fireEvent.keyDown(toggle, { key: "Enter" });
    fireEvent.keyUp(toggle, { key: "Enter" });
    expect(screen.getByRole("button", { name: "继续滚动" })).toBeTruthy();
    expect((container.firstElementChild as HTMLElement).dataset.paused).toBe("true");
  });
});
