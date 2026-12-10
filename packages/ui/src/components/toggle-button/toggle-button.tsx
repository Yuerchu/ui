"use client";

import type { ReactNode, Ref } from "react";
import { useEffect, useId, useRef, useState } from "react";
import { useNumberFormatter, VisuallyHidden } from "react-aria";
import { announce } from "../../lib/announce";
import { useStrings } from "../../lib/i18n";
import { AnimatedNumber } from "../animated-number/animated-number";
import { Button } from "../button/button";
import { toggleButtonStrings } from "./toggle-button.strings";
import "./toggle-button.css";

/**
 * 支持乐观更新与计数展示的二态切换按钮，适用于点赞、收藏、关注等操作，并在保存失败时自动恢复原状态。
 *
 * @packageDocumentation
 * @category 操作
 * @status 实验中
 */

export interface ToggleButtonProps {
  /** 按钮显示文字；状态切换时名称保持稳定，并通过 aria-pressed 播报是否已选中。省略时渲染为方形纯图标开关，此时必须提供 `aria-label` 或 `aria-labelledby`。 */
  children?: string;
  /** 纯图标开关的无障碍名称；有可见文字时默认直接使用 `children`。 */
  "aria-label"?: string;
  /** 关联外部可见标签元素的 ID，用于纯图标开关的无障碍命名。 */
  "aria-labelledby"?: string;
  /** 当前选中状态（受控）。 */
  isSelected?: boolean;
  /**
   * 默认是否选中（非受控）。
   * @default false
   */
  defaultSelected?: boolean;
  /** 总计数（受控），应包含当前用户自身的这一票；未传入时使用 defaultCount。 */
  count?: number;
  /** 默认总计数；均未传入 count 与 defaultCount 时不显示数字。 */
  defaultCount?: number;
  /** 保存成功后调用，参数为新的选中状态与总计数（未显示数字时第二个参数为 null），受控模式下可在此同步外部状态。 */
  onChange?: (selected: boolean, count: number | null) => void;
  /** 保存切换状态的异步回调；若抛出异常或返回 false 则恢复原状态与计数，未传入时仅在本地切换。 */
  onCommit?: (selected: boolean) => void | boolean | Promise<void | boolean>;
  /** 按钮前置的装饰图标。 */
  icon?: ReactNode;
  /**
   * 未选中时的按钮外观，选中后统一切换为实心主要外观。
   * @default "secondary"
   */
  variant?: "secondary" | "ghost";
  /**
   * 按钮尺寸，与 Button 保持一致。
   * @default "md"
   */
  size?: "sm" | "md" | "lg";
  /** 是否禁用按钮。 */
  isDisabled?: boolean;
  /** 根元素附加类名。 */
  className?: string;
  /** 指向按钮元素的引用。 */
  ref?: Ref<HTMLButtonElement>;
}

/** 复用 Button 的焦点与等待状态管理，结合 AnimatedNumber 呈现计数变化，并在保存失败时以 assertive 播报恢复提示。 */
export function ToggleButton({
  children,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledby,
  isSelected,
  defaultSelected = false,
  count,
  defaultCount,
  onChange,
  onCommit,
  icon,
  variant = "secondary",
  size = "md",
  isDisabled,
  className,
  ref,
}: ToggleButtonProps) {
  const t = useStrings(toggleButtonStrings);
  const format = useNumberFormatter();
  const countId = useId();
  const [ownSelected, setOwnSelected] = useState(defaultSelected);
  const [ownCount, setOwnCount] = useState<number | null>(defaultCount ?? null);
  const [optimistic, setOptimistic] = useState<{ selected: boolean; count: number | null } | null>(null);
  const busy = useRef(false);
  const mounted = useRef(false);
  useEffect(() => {
    mounted.current = true;
    return () => { mounted.current = false; };
  }, []);
  const committed = isSelected ?? ownSelected;
  const total = count ?? ownCount;
  const selected = optimistic?.selected ?? committed;
  const displayed = optimistic ? optimistic.count : total;
  const toggle = async () => {
    if (busy.current || isDisabled) return;
    busy.current = true;
    const next = !committed;
    const nextCount = total === null ? null : Math.max(0, total + (next ? 1 : -1));
    setOptimistic({ selected: next, count: nextCount });
    let failed = false;
    try {
      if ((await onCommit?.(next)) === false) failed = true;
    } catch {
      failed = true;
    }
    if (!mounted.current) return;
    busy.current = false;
    setOptimistic(null);
    if (failed) {
      announce(t.failed, "assertive");
      return;
    }
    setOwnSelected(next);
    setOwnCount(nextCount);
    onChange?.(next, nextCount);
  };
  const hasText = children !== undefined && children !== "";
  const content =
    hasText || displayed !== null ? (
      <>
        {hasText ? <span className="ui-toggle-button__label">{children}</span> : null}
        {displayed !== null ? (
          <>
            <span className="ui-toggle-button__count" aria-hidden="true">
              <AnimatedNumber value={displayed} />
            </span>
            <VisuallyHidden id={countId}>{t.count({ count: format.format(displayed) })}</VisuallyHidden>
          </>
        ) : null}
      </>
    ) : undefined;
  return (
    <Button
      ref={ref}
      className={className ? `ui-toggle-button ${className}` : "ui-toggle-button"}
      variant={selected ? "primary" : variant}
      size={size}
      isDisabled={isDisabled}
      isPending={optimistic !== null}
      aria-pressed={selected}
      aria-label={ariaLabel ?? (hasText ? children : undefined)}
      aria-labelledby={ariaLabelledby}
      aria-describedby={displayed === null ? undefined : countId}
      onPress={toggle}
      icon={icon}
    >
      {content}
    </Button>
  );
}
