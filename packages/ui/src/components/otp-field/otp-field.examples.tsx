"use client";

import { useState } from "react";
import { Button } from "../button/button";
import { OTPField } from "./otp-field";

/**
 * 门诊就诊短信核验：粘贴“123-456”等带分隔符的内容时会自动过滤非数字字符。
 */
export function Basic() {
  return <OTPField label="就诊确认码" description="已发送至尾号 0000 的手机号，10 分钟内有效。" name="code" />;
}

/**
 * 填满后自动触发校验：通过 `onComplete` 接收完整验证码，通过 `groupSize={3}` 分组展示为“123 456”。
 */
export function AutoSubmit() {
  const [status, setStatus] = useState("");
  return (
    <form onSubmit={(e) => e.preventDefault()}>
      <OTPField label="入职签约验证码" isRequired groupSize={3} onComplete={(code) => setStatus(`正在验证 ${code}…`)} />
      <p aria-live="polite">{status}</p>
      <Button type="submit">验证</Button>
    </form>
  );
}

/**
 * 字母与数字混合核验码：如 8 位活动入场邀请码，输入字母自动转为大写，配合 `groupSize={4}` 分成两组展示。
 */
export function Alphanumeric() {
  return <OTPField label="邀请核验码" length={8} charset="alphanumeric" groupSize={4} />;
}

/**
 * 三种尺寸。
 */
export function Sizes() {
  return (
    <>
      <OTPField size="sm" label="小号" length={4} />
      <OTPField size="md" label="中号" length={4} />
      <OTPField size="lg" label="大号" length={4} />
    </>
  );
}

/**
 * 服务端校验错误：通过 `isInvalid` 与 `errorMessage` 展示错误提示。
 */
export function ServerError() {
  return <OTPField label="签收验证码" defaultValue="482913" isInvalid errorMessage="验证码不正确或已过期，请重新获取。" />;
}

/**
 * 禁用状态，如正在等待短信重新发送冷却期。
 */
export function Disabled() {
  return <OTPField label="短信验证码" defaultValue="48" isDisabled />;
}
