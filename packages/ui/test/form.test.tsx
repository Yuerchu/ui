/*
 * Form / Fieldset：fieldset 的组名和说明、服务端错误显示在字段下方。
 */
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { Fieldset, Form } from "../src/components/form/form";
import { TextField } from "../src/components/text-field/text-field";

afterEach(cleanup);

describe("Form", () => {
  it("Fieldset 是带名称和说明的分组", () => {
    render(
      <Fieldset heading="收货地址" description="只支持中国大陆地址。">
        <TextField label="详细地址" />
      </Fieldset>,
    );
    const group = screen.getByRole("group", { name: "收货地址" });
    expect(group.tagName).toBe("FIELDSET");
    expect(document.getElementById(group.getAttribute("aria-describedby")!)?.textContent).toBe("只支持中国大陆地址。");
  });

  it("validationErrors 按 name 显示在字段下方", () => {
    render(
      <Form validationErrors={{ username: "已被占用" }}>
        <TextField label="用户名" name="username" defaultValue="admin" />
      </Form>,
    );
    const input = screen.getByRole("textbox", { name: "用户名" });
    expect(input.getAttribute("aria-invalid")).toBe("true");
    expect(screen.getByText("已被占用")).toBeTruthy();
  });
});
