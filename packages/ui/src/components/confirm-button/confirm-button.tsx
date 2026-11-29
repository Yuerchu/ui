"use client";

import { AnimatePresence, animate, motion, useIsPresent, type AnimationPlaybackControls } from "motion/react";
import type { ReactNode, Ref } from "react";
import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { mergeProps, mergeRefs, useFocusWithin, useKeyboard } from "react-aria";
import { useStrings } from "../../lib/i18n";
import { announce } from "../../lib/announce";
import { CheckIcon } from "../../lib/icons";
import { useMotionTokens } from "../../lib/motion";
import { Button } from "../button/button";
import { confirmButtonStrings } from "./confirm-button.strings";
import "./confirm-button.css";

/**
 * 按下后在原地展开询问与确认操作，适合删除、撤销权限等无需弹窗说明的危险操作。
 * 需要阅读完整后果说明或输入名称二次确认时，请改用 Dialog（`useConfirm`）。
 *
 * @packageDocumentation
 * @category 操作
 * @status 实验中
 */

export interface ConfirmButtonProps {
  /** 默认状态下的按钮文案，应明确操作内容，例如“删除方案”。 */
  children: string;
  /** 按钮文字前的图标。 */
  icon?: ReactNode;
  /** 展开后显示的询问文案，例如“删除这 3 个文件？”。未传入时默认为按钮文字加问号。 */
  question?: string;
  /**
   * 确认按钮的文案，建议使用具体动词（如“删除”），避免笼统的“确定”。
   * @default "确认"（英文界面 "Confirm"）
   */
  confirmLabel?: string;
  /**
   * 取消按钮的文案。
   * @default "取消"（英文界面 "Cancel"）
   */
  cancelLabel?: string;
  /** 确认完成后短暂显示的结果文案，例如“已删除”。未传入时直接恢复初始按钮。 */
  doneLabel?: string;
  /**
   * 点击确认后触发的回调；返回 Promise 时确认按钮会显示等待状态，成功后展示 `doneLabel`，
   * 失败则退回询问状态以便重试或取消。
   */
  onConfirm: () => void | Promise<unknown>;
  /**
   * 初始按钮的外观变体，展开后的确认按钮固定为 destructive。
   * @default "secondary"
   */
  variant?: "secondary" | "ghost" | "destructive";
  /**
   * 按钮尺寸，初始按钮与展开后的取消、确认按钮共用该尺寸。
   * @default "md"
   */
  size?: "sm" | "md" | "lg";
  /** 是否禁用按钮。 */
  isDisabled?: boolean;
  /** 自定义根元素类名。 */
  className?: string;
  /** 根元素 `span` 的引用。 */
  ref?: Ref<HTMLSpanElement>;
}

type Face = "rest" | "asking" | "done";

/** 结果停留多久再回到平时的样子（毫秒） */
const DONE_HOLD = 2000;

/**
 * 原地确认按钮。按下展开后焦点自动移至“取消”以避免误按 Enter 触发执行；
 * 按 Esc、点击外部或焦点移出组件均可取消，且不设自动取消倒计时（符合 WCAG 2.2.1）。
 */
export function ConfirmButton({
  children,
  icon,
  question,
  confirmLabel: confirmLabelProp,
  cancelLabel: cancelLabelProp,
  doneLabel,
  onConfirm,
  variant = "secondary",
  size = "md",
  isDisabled,
  className,
  ref,
}: ConfirmButtonProps) {
  const t = useStrings(confirmButtonStrings);
  const cancelLabel = cancelLabelProp === undefined ? t.cancel : cancelLabelProp;
  const confirmLabel = confirmLabelProp === undefined ? t.confirm : confirmLabelProp;
  const m = useMotionTokens();
  const [face, setFace] = useState<Face>("rest");
  const [pending, setPending] = useState(false);
  const root = useRef<HTMLSpanElement>(null);
  const restButton = useRef<HTMLButtonElement>(null);
  const questionId = useId();
  // 回到平时的样子之后，焦点要不要回到按钮上（取消时焦点还在组件里才回）
  const refocus = useRef(false);

  const back = (focusBack: boolean) => {
    refocus.current = focusBack;
    setFace("rest");
  };

  const confirm = async () => {
    setPending(true);
    try {
      await onConfirm();
    } catch {
      setPending(false);
      return;
    }
    setPending(false);
    if (doneLabel) {
      setFace("done");
      announce(doneLabel);
    } else back(true);
  };

  useEffect(() => {
    if (face === "rest" && refocus.current) {
      refocus.current = false;
      restButton.current?.focus();
    }
    if (face !== "done") return;
    const t = setTimeout(() => back(root.current?.contains(document.activeElement) ?? false), DONE_HOLD);
    return () => clearTimeout(t);
  }, [face]);

  // 点组件外面：取消（焦点已经去了别处，不抢回来）
  useEffect(() => {
    if (face !== "asking") return;
    const onPointerDown = (e: PointerEvent) => {
      if (!pending && !root.current?.contains(e.target as Node)) back(false);
    };
    document.addEventListener("pointerdown", onPointerDown, true);
    return () => document.removeEventListener("pointerdown", onPointerDown, true);
  }, [face, pending]);

  useWidthFollow(root, face, m.spring);

  // 询问时：焦点移到"取消"，误按 Enter 不会直接执行
  const cancelButton = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (face === "asking") cancelButton.current?.focus();
  }, [face]);
  const { keyboardProps } = useKeyboard({
    onKeyDown(e) {
      if (e.key === "Escape" && face === "asking" && !pending) back(true);
      else e.continuePropagation();
    },
  });
  // 焦点离开整个组件（Tab 出去）：取消，焦点不抢回来
  const { focusWithinProps } = useFocusWithin({
    onBlurWithin(e) {
      if (face === "asking" && !pending && e.relatedTarget && !root.current?.contains(e.relatedTarget as Node)) back(false);
    },
  });

  return (
    <span
      ref={mergeRefs(root, ref ?? null)}
      className={className ? `ui-confirm-button ${className}` : "ui-confirm-button"}
      data-face={face}
      data-size={size}
      {...mergeProps(keyboardProps, focusWithinProps)}
    >
      <AnimatePresence mode="popLayout" initial={false}>
        {face === "rest" ? (
          <Face key="rest" m={m}>
            <Button ref={restButton} variant={variant} size={size} icon={icon} isDisabled={isDisabled} onPress={() => setFace("asking")}>
              {children}
            </Button>
          </Face>
        ) : face === "asking" ? (
          <Face key="asking" m={m}>
            <span className="ui-confirm-button__ask" role="group" aria-labelledby={questionId}>
              <span id={questionId} className="ui-confirm-button__question">
                {question ?? `${children}？`}
              </span>
              <Button ref={cancelButton} variant="ghost" size={size} isDisabled={pending} onPress={() => back(true)}>
                {cancelLabel}
              </Button>
              <Button variant="destructive" size={size} isPending={pending} onPress={() => void confirm()}>
                {confirmLabel}
              </Button>
            </span>
          </Face>
        ) : (
          <Face key="done" m={m}>
            <span className="ui-confirm-button__done">
              <CheckIcon aria-hidden="true" />
              {doneLabel}
            </span>
          </Face>
        )}
      </AnimatePresence>
    </span>
  );
}

/** 一种样子：淡入淡出，新的从下面一点点升上来；离开的那份对读屏隐藏（AnimatePresence popLayout 让它脱离文档流叠在原位） */
function Face({ m, children, ref }: { m: ReturnType<typeof useMotionTokens>; children: ReactNode; ref?: Ref<HTMLSpanElement> }) {
  const present = useIsPresent();
  return (
    <motion.span
      ref={ref}
      className="ui-confirm-button__face"
      // 正在淡出的旧样子：读屏读不到，也点不到、聚焦不到
      aria-hidden={present ? undefined : true}
      inert={!present}
      initial={{ opacity: 0, y: m.swapDistance }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, transition: { duration: m.duration.fast, ease: m.ease.standard } }}
      transition={{ duration: m.duration.standard, ease: m.ease.enter }}
    >
      {children}
    </motion.span>
  );
}

/**
 * 换样子时宽度从旧宽度弹到新宽度，旁边的内容跟着平滑移动，不跳。只在换样子时动；
 * 被动的尺寸变化（字体、窗口）直接跟随。动的时候才裁切，静止时焦点环不被切掉。
 */
function useWidthFollow(ref: { current: HTMLElement | null }, key: string, spring: object) {
  const width = useRef<number | undefined>(undefined);
  const controls = useRef<AnimationPlaybackControls | undefined>(undefined);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    width.current = el.offsetWidth;
    const observer = new ResizeObserver(() => {
      if (!controls.current) width.current = el.offsetWidth;
    });
    observer.observe(el);
    return () => {
      observer.disconnect();
      controls.current?.stop();
    };
  }, [ref]);
  const first = useRef(true);
  useLayoutEffect(() => {
    const el = ref.current;
    if (first.current || !el) {
      first.current = false;
      return;
    }
    const start = controls.current ? el.getBoundingClientRect().width : width.current;
    controls.current?.stop();
    el.style.width = "";
    const end = el.offsetWidth;
    width.current = end;
    if (start === undefined || Math.abs(start - end) < 0.5) return;
    el.dataset.resizing = "";
    const run = animate(el, { width: [`${start}px`, `${end}px`] }, spring);
    controls.current = run;
    void run.then(() => {
      if (controls.current !== run) return;
      el.style.width = "";
      delete el.dataset.resizing;
      controls.current = undefined;
      width.current = el.offsetWidth;
    });
    // 只在换样子时播放：spring 只在切换动效模式时变化，不需要因此重播
  }, [key, ref]);
}
