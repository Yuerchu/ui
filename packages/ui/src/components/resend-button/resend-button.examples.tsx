"use client";

import { useRef } from "react";
import { OTPField } from "../otp-field/otp-field";
import { TextField } from "../text-field/text-field";
import { ResendButton } from "./resend-button";

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

/**
 * 办税人手机号核验场景，发送成功后通过 onSent 将焦点移至验证码输入框。
 */
export function Basic() {
  const code = useRef<HTMLInputElement>(null);
  return (
    <div style={{ display: "grid", gap: "var(--space-4)", maxWidth: 360 }}>
      <div style={{ display: "flex", gap: "var(--space-2)", alignItems: "end" }}>
        <div style={{ flex: 1 }}>
          <TextField label="办税人手机号" type="tel" defaultValue="138 0013 8000" autoComplete="tel" />
        </div>
        <ResendButton variant="secondary" size="md" onSend={() => wait(800)} onSent={() => code.current?.focus()} />
      </div>
      <TextField ref={code} label="短信验证码" inputMode="numeric" autoComplete="one-time-code" />
    </div>
  );
}

/**
 * 电子发票接收邮箱校验，挂载时即处于倒计时冷却并在结束后显示“重新发送”。
 */
export function StartCooling() {
  return (
    <div style={{ display: "grid", gap: "var(--space-3)", justifyItems: "start" }}>
      <OTPField label="输入发送至 caiwu***@xinrui-tax.cn 的验证码" length={6} />
      <ResendButton variant="ghost" size="sm" startCooling cooldown={30} onSend={() => wait(600)} />
    </div>
  );
}

/**
 * 演示发送失败后恢复可点击状态，以及根据接口返回秒数调整冷却时长。
 */
export function FailureAndServerCooldown() {
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: "var(--space-3)" }}>
      <ResendButton
        label="发送（模拟失败）"
        onSend={async () => {
          await wait(600);
          throw new Error("短信网关暂不可用");
        }}
      />
      <ResendButton
        label="发送（服务端限流 15 秒）"
        onSend={async () => {
          await wait(600);
          return 15;
        }}
      />
    </div>
  );
}
