/*
 * FieldError：中文环境下浏览器自带的校验文案换成中文；自定义校验原样显示；其他语言不替换。
 */
import { act, cleanup, render, screen } from "@testing-library/react";
import { I18nProvider } from "react-aria-components";
import { afterEach, describe, expect, it } from "vitest";
import { Form } from "../src/components/form/form";
import { TextField } from "../src/components/text-field/text-field";

afterEach(cleanup);

// requestSubmit 会先做原生校验（触发 invalid 事件），fireEvent.submit 不会
function submit() {
  act(() => document.querySelector("form")!.requestSubmit());
}

describe("FieldError", () => {
  it("中文环境：必填和格式错误显示中文", () => {
    render(
      <I18nProvider locale="zh-CN">
        <Form>
          <TextField label="姓名" name="n" isRequired />
          <TextField label="邮箱" name="e" type="email" defaultValue="abc" />
        </Form>
      </I18nProvider>,
    );
    submit();
    expect(screen.getByText("此项为必填。")).toBeTruthy();
    expect(screen.getByText("格式不正确。")).toBeTruthy();
  });

  it("自定义 validate 的文案原样显示", () => {
    render(
      <I18nProvider locale="zh-CN">
        <Form>
          <TextField label="用户名" name="u" defaultValue="admin" validate={(v) => (v === "admin" ? "不能用 admin。" : null)} />
        </Form>
      </I18nProvider>,
    );
    submit();
    expect(screen.getByText("不能用 admin。")).toBeTruthy();
  });

  it("其他语言不替换", () => {
    render(
      <I18nProvider locale="en-US">
        <Form>
          <TextField label="Name" name="n" isRequired />
        </Form>
      </I18nProvider>,
    );
    submit();
    expect(screen.queryByText("此项为必填。")).toBeNull();
    expect(document.querySelector(".ui-field-error")).toBeTruthy();
  });
});
