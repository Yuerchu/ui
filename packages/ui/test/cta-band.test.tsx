/*
 * CtaBand：标题级别、按钮在里面。
 */
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { CtaBand } from "../src/components/cta-band/cta-band";

afterEach(cleanup);

describe("CtaBand", () => {
  it("默认 h2 标题，按钮在横幅里", () => {
    const { container } = render(<CtaBand heading="预约本季特展" lead="支持线上分时段领票入馆" actions={<button type="button">立即预约</button>} />);
    expect(screen.getByRole("heading", { level: 2, name: "预约本季特展" })).toBeTruthy();
    expect(container.querySelector(".ui-cta-band")?.contains(screen.getByRole("button", { name: "立即预约" }))).toBe(true);
  });
});
