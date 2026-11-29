"use client";

import { TextField } from "react-aria-components";
import { Input } from "../text-field/text-field";
import { Description, FieldError, Label } from "./field";

/**
 * 组合标签与说明文字展示部件用法；日常表单直接使用已内置这些部件的 TextField 即可。
 */
export function WithDescription() {
  return (
    <TextField defaultValue="summit-2026-sh">
      <Label>报名渠道码</Label>
      <Input />
      <Description>只能包含小写字母、数字和连字符。</Description>
    </TextField>
  );
}

/**
 * 校验失败时显示错误信息。
 */
export function WithError() {
  return (
    <TextField isRequired isInvalid defaultValue="">
      <Label>通知邮箱</Label>
      <Input type="email" />
      <FieldError>请填写通知邮箱。</FieldError>
    </TextField>
  );
}
