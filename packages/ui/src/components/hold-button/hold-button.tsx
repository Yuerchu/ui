"use client";

import { animate, motion, useMotionValue, useTransform, type AnimationPlaybackControls } from "motion/react";
import type { Ref } from "react";
import { useEffect, useId, useRef, useState } from "react";
import { VisuallyHidden } from "react-aria";
import type { PressEvent } from "react-aria-components";
import { Button as AriaButton } from "react-aria-components";
import { useStrings } from "../../lib/i18n";
import { announce } from "../../lib/announce";
import { useMotionTokens } from "../../lib/motion";
import { TextMorph } from "../../lib/text-morph";
import { useConfirm } from "../dialog/dialog";
import "../button/button.css";
import { holdButtonStrings } from "./hold-button.strings";
import "./hold-button.css";

/**
 * 需要长按蓄满进度后才会触发执行的高风险确认按钮，用于防止不可撤销操作的误触。
 *
 * @packageDocumentation
 * @category 操作
 * @status 实验中
 */

export interface HoldButtonProps {
  /** 按钮默认文案，需明确提示长按动作与后果，例如“按住删除项目”。 */
  children: string;
  /**
   * 操作本身的名称，例如“删除项目”；屏幕阅读器触发虚拟点击时，将据此生成确认对话框的标题与确认按钮文案。
   */
  actionLabel: string;
  /** 操作完成后展示的结果文案（例如“已删除”），停留 2 秒后恢复初始状态。 */
  doneLabel?: string;
  /** 长按蓄满后执行的回调；若返回 Promise，按钮在等待期间显示加载态，失败后恢复初始状态。 */
  onConfirm: () => void | Promise<unknown>;
  /**
   * 需要持续按住的时长，单位为毫秒。
   * @default 1200
   */
  duration?: number;
  /**
   * 按钮尺寸，对应标准按钮高度。
   * @default "md"
   */
  size?: "sm" | "md" | "lg";
  /** 是否禁用按钮。 */
  isDisabled?: boolean;
  /** 附加到按钮根元素的自定义类名。 */
  className?: string;
  /** 指向底层 `button` 元素的引用。 */
  ref?: Ref<HTMLButtonElement>;
}

/** 结果停留多久再回到原样（毫秒） */
const DONE_HOLD = 2000;

/**
 * 支持指针长按与键盘 `Space` / `Enter` 长按触发确认，中途松开则回弹复位。
 * 屏幕阅读器虚拟点击时自动降级为确认对话框，保证无障碍可用性。
 */
export function HoldButton({
  children,
  actionLabel,
  doneLabel,
  onConfirm,
  duration = 1200,
  size = "md",
  isDisabled,
  className,
  ref,
}: HoldButtonProps) {
  const t = useStrings(holdButtonStrings);
  const m = useMotionTokens();
  const progress = useMotionValue(0);
  // 填充层的宽度（不用 clip-path：高对比度模式下靠填充前沿的边框显示进度，裁掉就看不到了）
  const width = useTransform(progress, (p) => `${p * 100}%`);
  // 退到 0 时整个藏起来：前沿的边框自己有 2px，不藏的话高对比度模式下开头会留一条线
  const visibility = useTransform(progress, (p) => (p > 0.001 ? "visible" : "hidden"));
  const run = useRef<AnimationPlaybackControls | undefined>(undefined);
  const [state, setState] = useState<"idle" | "holding" | "pending" | "done">("idle");
  const [confirm, dialog] = useConfirm();
  const hintId = useId();

  const commit = async () => {
    setState("pending");
    try {
      await onConfirm();
    } catch {
      setState("idle");
      run.current = animate(progress, 0, m.springGesture);
      return;
    }
    if (doneLabel) {
      setState("done");
      announce(doneLabel);
    } else {
      setState("idle");
      run.current = animate(progress, 0, m.springGesture);
    }
  };

  useEffect(() => {
    if (state !== "done") return;
    const t = setTimeout(() => {
      setState("idle");
      run.current = animate(progress, 0, m.springGesture);
    }, DONE_HOLD);
    return () => clearTimeout(t);
  }, [state, progress, m.springGesture]);

  useEffect(() => () => run.current?.stop(), []);

  const start = (e: PressEvent) => {
    if (e.pointerType === "virtual" || state !== "idle") return;
    setState("holding");
    run.current?.stop();
    // 从当前位置接着填（松手又按回来时不从头开始），匀速
    const left = (1 - progress.get()) * duration;
    const fill = animate(progress, 1, { duration: left / 1000, ease: "linear" });
    run.current = fill;
    void fill.then(() => {
      if (run.current === fill) void commit();
    });
  };

  const end = (e: PressEvent) => {
    if (e.pointerType === "virtual" || state !== "holding" || progress.get() >= 1) return;
    setState("idle");
    run.current?.stop();
    // 退回去：接着松手时的速度
    run.current = animate(progress, 0, m.springGesture);
  };

  const label = state === "done" && doneLabel ? doneLabel : children;
  return (
    <>
      <AriaButton
        ref={ref}
        className={className ? `ui-button ui-hold-button ${className}` : "ui-button ui-hold-button"}
        data-variant="destructive"
        data-size={size}
        data-state={state}
        isDisabled={isDisabled}
        isPending={state === "pending"}
        aria-describedby={hintId}
        onPressStart={start}
        onPressEnd={end}
        onPress={(e) => {
          // 读屏的点按：没法按住，改为确认对话框
          if (e.pointerType !== "virtual" || state !== "idle") return;
          void confirm({ heading: t.question({ action: actionLabel }), confirmLabel: actionLabel, tone: "danger", onConfirm: commit });
        }}
      >
        <motion.span className="ui-hold-button__fill" style={{ width, visibility }} aria-hidden="true" />
        <span className="ui-hold-button__label">
          <TextMorph text={label} m={m} className="ui-button__text" />
        </span>
      </AriaButton>
      {/* 放在按钮外面：放在里面会并进按钮的名称 */}
      <VisuallyHidden id={hintId}>{t.hint({ seconds: Math.round(duration / 100) / 10 })}</VisuallyHidden>
      {dialog}
    </>
  );
}
