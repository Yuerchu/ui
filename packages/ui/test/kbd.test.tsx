/*
 * Kbd：组合键是嵌套的 kbd；符号键对读屏换成名称。
 */
import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { Kbd } from "../src/components/kbd/kbd";

afterEach(cleanup);

describe("Kbd", () => {
  it("组合键：外层 kbd 里每个键一个 kbd", () => {
    const { container } = render(<Kbd keys={["Ctrl", "K"]} />);
    const outer = container.querySelector("kbd.ui-kbd")!;
    expect([...outer.querySelectorAll(":scope > kbd")].map((k) => k.textContent)).toEqual(["Ctrl", "K"]);
  });

  it("符号键：符号对读屏隐藏，读出名称", () => {
    const { container } = render(<Kbd keys={["⌘", "K"]} />);
    const cmd = container.querySelectorAll(".ui-kbd__key")[0]!;
    expect(cmd.querySelector("[aria-hidden=true]")?.textContent).toBe("⌘");
    expect(cmd.querySelector(".ui-kbd__name")?.textContent).toBe("Command");
  });

  it("单个按键", () => {
    const { container } = render(<Kbd>Esc</Kbd>);
    expect(container.querySelector(".ui-kbd__key")?.textContent).toBe("Esc");
  });
});
