"use client";

import type { ReactNode, Ref } from "react";
import { useEffect, useRef, useState } from "react";
import { announce } from "../../lib/announce";
import { useStrings } from "../../lib/i18n";
import { Button } from "../button/button";
import { saveBarStrings } from "./save-bar.strings";
import "./save-bar.css";

/**
 * 当页面存在未保存修改时固定在视口底部的操作条，提供撤销、保存以及保存状态提示。
 *
 * @packageDocumentation
 * @category 操作
 * @status 实验中
 */

export interface SaveBarProps {
  /** 是否存在未保存的修改；为 true 时显示操作条，保存或撤销后重置为 false 即收起。 */
  isDirty: boolean;
  /**
   * 触发保存的回调，支持返回 Promise；抛出异常或返回 false 时操作条保持显示并播报失败。
   */
  onSave: () => void | boolean | Promise<void | boolean>;
  /** 点击撤销时触发，用于还原表单内容并将 isDirty 重置为 false。 */
  onDiscard: () => void;
  /**
   * 存在未保存修改时，是否在关闭或刷新页面前触发浏览器离开提醒；单页应用内路由跳转需另行结合 isDirty 拦截。
   * @default true
   */
  warnOnLeave?: boolean;
  /** 左侧状态提示文案；未传入时默认显示“有未保存的改动”。 */
  message?: ReactNode;
  /**
   * 保存按钮文案。
   * @default "保存"
   */
  saveLabel?: string;
  /**
   * 撤销按钮文案。
   * @default "撤销"
   */
  discardLabel?: string;
  /** 根元素附加类名。 */
  className?: string;
  /** 指向根元素的引用。 */
  ref?: Ref<HTMLElement>;
}

type Phase = "idle" | "saving" | "error";

/**
 * 固定在视口底部的保存条，出现与失败时向读屏播报，保存过程中按钮进入等待状态并禁用撤销按钮。
 */
export function SaveBar({
  isDirty,
  onSave,
  onDiscard,
  warnOnLeave = true,
  message,
  saveLabel,
  discardLabel,
  className,
  ref,
}: SaveBarProps) {
  const t = useStrings(saveBarStrings);
  const [phase, setPhase] = useState<Phase>("idle");
  const visible = isDirty || phase === "saving";
  const wasVisible = useRef(false);

  useEffect(() => {
    if (!isDirty) setPhase("idle");
  }, [isDirty]);

  useEffect(() => {
    if (visible && !wasVisible.current) announce(t.dirty);
    wasVisible.current = visible;
  }, [visible, t.dirty]);

  useEffect(() => {
    if (!visible || !warnOnLeave || phase === "saving") return;
    const onLeave = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = t.leave;
    };
    window.addEventListener("beforeunload", onLeave);
    return () => window.removeEventListener("beforeunload", onLeave);
  }, [visible, warnOnLeave, phase, t.leave]);

  if (!visible) return null;

  const save = async () => {
    if (phase === "saving") return;
    setPhase("saving");
    let failed = false;
    try {
      if ((await onSave()) === false) failed = true;
    } catch {
      failed = true;
    }
    if (failed) {
      setPhase("error");
      announce(t.failed, "assertive");
      return;
    }
    announce(t.saved);
    setPhase("idle");
  };

  const status = phase === "error" ? t.failed : phase === "saving" ? t.saving : message ?? t.dirty;
  return (
    <section
      ref={ref}
      className={className ? `ui-save-bar ${className}` : "ui-save-bar"}
      aria-label={t.region}
      data-state={phase}
    >
      <p className="ui-save-bar__message">{status}</p>
      <div className="ui-save-bar__actions">
        <Button variant="ghost" size="sm" isDisabled={phase === "saving"} onPress={onDiscard}>
          {discardLabel ?? t.discard}
        </Button>
        <Button size="sm" isPending={phase === "saving"} onPress={save}>
          {saveLabel ?? t.save}
        </Button>
      </div>
    </section>
  );
}
