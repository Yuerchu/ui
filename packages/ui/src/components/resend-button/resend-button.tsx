"use client";

import type { Ref } from "react";
import { useEffect, useRef, useState } from "react";
import { announce } from "../../lib/announce";
import { useStrings } from "../../lib/i18n";
import { Button } from "../button/button";
import { resendButtonStrings } from "./resend-button.strings";
import "./resend-button.css";

/**
 * 用于触发验证码发送并在请求成功后自动进入倒计时冷却的按钮，发送中与冷却期间会自动阻止重复点击。
 *
 * @packageDocumentation
 * @category 表单
 * @status 实验中
 */

export interface ResendButtonProps {
  /**
   * 触发发送验证码的回调，支持返回 Promise。若抛出异常或返回 false，按钮将恢复可点击状态并播报失败；若返回大于 0 的数字，则以该秒数作为本次倒计时。
   */
  onSend: () => void | boolean | number | Promise<void | boolean | number>;
  /**
   * 发送成功后默认等待的冷却秒数。
   * @default 60
   */
  cooldown?: number;
  /**
   * 挂载时是否直接进入倒计时，适用于上一步已完成首次发送的场景。
   * @default false
   */
  startCooling?: boolean;
  /**
   * 首次发送前的按钮文案。
   * @default "发送验证码"（英文界面 "Send code"）
   */
  label?: string;
  /**
   * 冷却结束后再次可点时的按钮文案。
   * @default "重新发送"（英文界面 "Resend"）
   */
  resendLabel?: string;
  /**
   * 按钮外观，与 Button 保持一致。
   * @default "secondary"
   */
  variant?: "secondary" | "ghost";
  /**
   * 按钮尺寸，与 Button 保持一致。
   * @default "md"
   */
  size?: "sm" | "md";
  /** 是否禁用按钮，例如手机号或邮箱格式尚未通过校验时。 */
  isDisabled?: boolean;
  /** 发送成功进入倒计时后触发，常用于将焦点转移至验证码输入框。 */
  onSent?: () => void;
  /** 根元素附加类名。 */
  className?: string;
  /** 指向底层 button 元素的引用。 */
  ref?: Ref<HTMLButtonElement>;
}

type Phase = "idle" | "sending" | "cooling";

/**
 * 基于 Button 封装，发送中保持焦点并拦截重复点击，倒计时按实际截止时间戳计算以确保页面切到后台后依然准确，并在关键状态变化时向读屏播报。
 */
export function ResendButton({
  onSend,
  cooldown = 60,
  startCooling = false,
  label: labelProp,
  resendLabel: resendLabelProp,
  variant = "secondary",
  size = "md",
  isDisabled,
  onSent,
  className,
  ref,
}: ResendButtonProps) {
  const t = useStrings(resendButtonStrings);
  const [phase, setPhase] = useState<Phase>(startCooling ? "cooling" : "idle");
  const [sentOnce, setSentOnce] = useState(startCooling);
  const [remaining, setRemaining] = useState(startCooling ? cooldown : 0);
  const until = useRef(0);
  const announceReady = useRef(false);

  // 一开始就在倒计时：截止时间在浏览器里算（服务端渲染出的是"60 秒后重发"，和浏览器第一次渲染一致）
  useEffect(() => {
    if (startCooling) until.current = Date.now() + cooldown * 1000;
    // 只在挂载时：之后改 startCooling、cooldown 不重新开始倒计时
  }, []);

  useEffect(() => {
    if (phase !== "cooling") return;
    const tick = () => {
      const left = Math.max(0, Math.ceil((until.current - Date.now()) / 1000));
      setRemaining(left);
      if (left === 0) {
        setPhase("idle");
        if (announceReady.current) announce(t.ready);
      }
    };
    tick();
    const id = setInterval(tick, 250);
    return () => clearInterval(id);
  }, [phase, t.ready]);

  const send = async () => {
    if (phase !== "idle") return;
    setPhase("sending");
    let result: void | boolean | number;
    try {
      result = await onSend();
    } catch {
      result = false;
    }
    if (result === false) {
      setPhase("idle");
      announce(t.failed, "assertive");
      return;
    }
    const seconds = typeof result === "number" && result > 0 ? result : cooldown;
    until.current = Date.now() + seconds * 1000;
    announceReady.current = true;
    setRemaining(seconds);
    setSentOnce(true);
    setPhase("cooling");
    announce(t.sent);
    onSent?.();
  };

  const idleLabel = sentOnce ? (resendLabelProp ?? t.resend) : (labelProp ?? t.send);
  const cooling = phase === "cooling";
  return (
    <Button
      ref={ref}
      variant={variant}
      size={size}
      isDisabled={isDisabled || cooling}
      isPending={phase === "sending"}
      className={className ? `ui-resend-button ${className}` : "ui-resend-button"}
      data-cooling={cooling || undefined}
      onPress={send}
    >
      <span className="ui-resend-button__labels">
        <span data-show={!cooling || undefined} aria-hidden={cooling || undefined}>
          {idleLabel}
        </span>
        <span data-show={cooling || undefined} aria-hidden={!cooling || undefined}>
          {t.wait({ seconds: remaining })}
        </span>
        {/* 只用来撑宽：倒计时最长的写法 */}
        <span className="ui-resend-button__sizer" aria-hidden="true">
          {t.wait({ seconds: Math.max(cooldown, remaining) })}
        </span>
      </span>
    </Button>
  );
}
