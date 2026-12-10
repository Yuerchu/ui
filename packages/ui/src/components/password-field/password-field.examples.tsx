"use client";

import { useState } from "react";
import { Button } from "../button/button";
import { TextField } from "../text-field/text-field";
import { PasswordField } from "./password-field";

/**
 * 员工工作台登录：用户名搭配 `autoComplete="username"`、密码搭配 `current-password`，方便密码管理器自动填充；点击“登录”提交前会自动恢复密文。
 */
export function Login() {
  return (
    <form onSubmit={(e) => e.preventDefault()}>
      <TextField label="员工邮箱" type="email" name="email" autoComplete="username" isRequired />
      <PasswordField label="登录密码" name="password" autoComplete="current-password" isRequired />
      <Button type="submit">登录</Button>
    </form>
  );
}

/**
 * 新员工首次设置密码：传入 `new-password` 与 `passwordRules` 引导密码管理器生成强密码，并在说明文字中提前写明规则。
 */
export function NewPassword() {
  return (
    <PasswordField
      label="设置登录密码"
      name="new-password"
      autoComplete="new-password"
      passwordRules="minlength: 12; required: lower; required: upper; required: digit;"
      description="至少 12 位，包含大小写字母和数字。"
      minLength={12}
      isRequired
      validate={(value) => (/[a-z]/.test(value) && /[A-Z]/.test(value) && /\d/.test(value) ? null : "需要同时包含大写字母、小写字母和数字。")}
      errorMessage={({ validationDetails, validationErrors }) =>
        validationDetails.valueMissing ? "请设置新密码。" : validationDetails.tooShort ? "密码至少 12 位。" : (validationErrors[0] ?? "")
      }
    />
  );
}

/**
 * 三种尺寸。切换按钮大小和圆角会随输入框尺寸同步调整。
 */
export function Sizes() {
  return (
    <>
      <PasswordField size="sm" label="小号" autoComplete="current-password" />
      <PasswordField size="md" label="中号" autoComplete="current-password" />
      <PasswordField size="lg" label="大号" autoComplete="current-password" />
    </>
  );
}

/**
 * 已保存密码状态：用于“记住密码但不自动登录”场景，输入框保持空值仅展示占位圆点；用户开始输入或按退格时清除该状态。
 */
export function SavedPassword() {
  const [hasSaved, setHasSaved] = useState(true);
  return (
    <form onSubmit={(e) => e.preventDefault()}>
      <TextField label="商户账号" type="email" name="email" autoComplete="username" defaultValue="dispatch@chengyun-wl.cn" isRequired />
      <PasswordField
        label="登录密码"
        name="password"
        autoComplete="current-password"
        isRequired
        hasSavedPassword={hasSaved}
        onSavedPasswordDiscard={() => setHasSaved(false)}
      />
      <Button type="submit">登录</Button>
    </form>
  );
}

/**
 * 密钥与访问令牌配置：传入 `autoComplete="secret"`，避免浏览器或密码管理器将其保存为站点登录密码或主动建议生成强密码。
 */
export function Secret() {
  return (
    <form onSubmit={(e) => e.preventDefault()}>
      <PasswordField
        label="对象存储访问密钥"
        name="storage-secret"
        autoComplete="secret"
        placeholder="sk-live-..."
        description="仅保存在当前工作区，不会触发浏览器密码保存提示。"
        isRequired
      />
      <Button type="submit">保存密钥</Button>
    </form>
  );
}

/**
 * 禁用状态：切换按钮同步禁用。
 */
export function Disabled() {
  return <PasswordField label="登录密码" autoComplete="current-password" defaultValue="K9mP2xQ8vL4n" isDisabled />;
}
