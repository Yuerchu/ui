/*
 * PasswordField 的安全行为（A11Y.md §3.3）：这些是密码框存在的理由，回归了不能只靠肉眼发现。
 */
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { PasswordField } from "../src/components/password-field/password-field";

afterEach(cleanup);

const input = () => screen.getByLabelText("密码") as HTMLInputElement;
const describedText = () =>
  (input().getAttribute("aria-describedby") ?? "")
    .split(" ")
    .map((id) => (id ? document.getElementById(id)?.textContent : ""))
    .join(" ");

describe("PasswordField", () => {
  it("默认是原生 password，关闭拼写检查和自动更正", () => {
    render(<PasswordField label="密码" autoComplete="current-password" />);
    expect(input().type).toBe("password");
    expect(input().getAttribute("spellcheck")).toBe("false");
    expect(input().getAttribute("autocapitalize")).toBe("off");
    expect(input().getAttribute("autocorrect")).toBe("off");
    expect(input().getAttribute("autocomplete")).toBe("current-password");
  });

  it("切换按钮只改 type，不改值，aria-label 跟着变", () => {
    render(<PasswordField label="密码" autoComplete="current-password" defaultValue="s3cret" />);
    fireEvent.click(screen.getByRole("button", { name: "显示密码" }));
    expect(input().type).toBe("text");
    expect(input().value).toBe("s3cret");
    expect(input().getAttribute("spellcheck")).toBe("false");
    fireEvent.click(screen.getByRole("button", { name: "隐藏密码" }));
    expect(input().type).toBe("password");
  });

  it("切换按钮不是提交按钮", () => {
    render(<PasswordField label="密码" autoComplete="current-password" />);
    expect(screen.getByRole("button", { name: "显示密码" }).getAttribute("type")).toBe("button");
  });

  it("表单提交时切回 password", () => {
    let typeAtSubmit = "";
    render(
      <form
        onSubmit={(e) => {
          e.preventDefault();
          typeAtSubmit = input().type;
        }}
      >
        <PasswordField label="密码" autoComplete="current-password" />
      </form>,
    );
    fireEvent.click(screen.getByRole("button", { name: "显示密码" }));
    expect(input().type).toBe("text");
    act(() => {
      fireEvent.submit(input().form!);
    });
    expect(typeAtSubmit).toBe("password");
    expect(screen.getByRole("button", { name: "显示密码" })).toBeTruthy();
  });

  it("大写锁定开启时提示，失焦后清除", () => {
    render(<PasswordField label="密码" autoComplete="current-password" />);
    fireEvent.keyDown(input(), { key: "A", modifierCapsLock: true });
    expect(screen.getByText("大写锁定已开启")).toBeTruthy();
    fireEvent.keyUp(input(), { key: "A", modifierCapsLock: false });
    expect(screen.queryByText("大写锁定已开启")).toBeNull();
    fireEvent.keyDown(input(), { key: "A", modifierCapsLock: true });
    fireEvent.blur(input());
    expect(screen.queryByText("大写锁定已开启")).toBeNull();
  });

  it("禁用时切换按钮也禁用", () => {
    render(<PasswordField label="密码" autoComplete="current-password" isDisabled />);
    expect(screen.getByRole("button", { name: "显示密码" }).hasAttribute("disabled")).toBe(true);
  });

  it("passwordRules 写到 input 上", () => {
    render(<PasswordField label="密码" autoComplete="new-password" passwordRules="minlength: 12;" />);
    expect(input().getAttribute("passwordrules")).toBe("minlength: 12;");
  });
});

describe("PasswordField 已保存密码", () => {
  const Saved = (props: { onDiscard?: () => void }) => (
    <PasswordField label="密码" autoComplete="current-password" isRequired hasSavedPassword onSavedPasswordDiscard={props.onDiscard} />
  );

  it("值是空的，不显示眼睛按钮，读屏能听到说明", () => {
    render(<Saved />);
    expect(input().value).toBe("");
    expect(screen.queryByRole("button")).toBeNull();
    expect(describedText()).toContain("已保存密码");
  });

  it("暂停必填校验", () => {
    render(<Saved />);
    expect(input().required).toBe(false);
    expect(input().validity.valid).toBe(true);
  });

  it("输入后作废：恢复眼睛按钮和必填，并通知业务代码", () => {
    let discarded = 0;
    render(<Saved onDiscard={() => discarded++} />);
    fireEvent.change(input(), { target: { value: "n" } });
    expect(discarded).toBe(1);
    expect(screen.getByRole("button", { name: "显示密码" })).toBeTruthy();
    expect(input().required).toBe(true);
    // 删光后不会再变回"已保存"
    fireEvent.change(input(), { target: { value: "" } });
    expect(screen.getByRole("button", { name: "显示密码" })).toBeTruthy();
    expect(discarded).toBe(1);
  });

  it("按退格也会作废", () => {
    let discarded = 0;
    render(<Saved onDiscard={() => discarded++} />);
    fireEvent.keyDown(input(), { key: "Backspace" });
    expect(discarded).toBe(1);
    expect(describedText()).not.toContain("已保存密码");
    expect(screen.getByRole("button", { name: "显示密码" })).toBeTruthy();
  });
});

describe("PasswordField 密钥用途（autoComplete=\"secret\"）", () => {
  it("输出 autocomplete=\"off\" 与主流密码管理器忽略标记，忽略 passwordRules，且使用密钥显隐文案", () => {
    render(<PasswordField label="API 密钥" autoComplete="secret" passwordRules="minlength: 12;" defaultValue="sk-123456" />);
    const el = screen.getByLabelText("API 密钥") as HTMLInputElement;
    expect(el.type).toBe("password");
    expect(el.getAttribute("autocomplete")).toBe("off");
    expect(el.getAttribute("data-1p-ignore")).toBe("true");
    expect(el.getAttribute("data-lpignore")).toBe("true");
    expect(el.getAttribute("data-bwignore")).toBe("true");
    expect(el.getAttribute("data-form-type")).toBe("other");
    expect(el.getAttribute("passwordrules")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "显示密钥" }));
    expect(el.type).toBe("text");
    expect(screen.getByRole("button", { name: "隐藏密钥" })).toBeTruthy();
  });

  it("配合 hasSavedPassword 时读屏播报“已保存密钥”", () => {
    render(<PasswordField label="访问令牌" autoComplete="secret" hasSavedPassword />);
    const el = screen.getByLabelText("访问令牌") as HTMLInputElement;
    const hint = (el.getAttribute("aria-describedby") ?? "")
      .split(" ")
      .map((id) => (id ? document.getElementById(id)?.textContent : ""))
      .join(" ");
    expect(hint).toContain("已保存密钥");
  });
});
