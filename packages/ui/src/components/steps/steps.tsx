"use client";

import type { ReactNode, Ref } from "react";
import { Button as AriaButton } from "react-aria-components";
import { VisuallyHidden } from "react-aria";
import { useStrings } from "../../lib/i18n";
import { AlertIcon, CheckIcon } from "../../lib/icons";
import { stepsStrings } from "./steps.strings";
import "./steps.css";

/**
 * 用于多步流程或分步表单中展示总步骤数、当前所在环节与各步完成状态，传入 `onStepPress` 时支持点击已完成步骤返回修改。
 *
 * @packageDocumentation
 * @category 导航
 * @status 实验中
 */

export interface StepItem {
  /** 简短的步骤名称，例如“上传图纸”或“核收标本”。 */
  label: string;
  /** 步骤名称下方的补充说明。 */
  description?: ReactNode;
  /** 该步骤是否处于出错状态（如提交失败或校验未通过）。 */
  isError?: boolean;
}

export interface StepsProps {
  /** 步骤数据列表。 */
  items: StepItem[];
  /** 当前所处步骤的索引（从 0 开始，之前的步骤均视为已完成，等于 `items.length` 时表示全部完成）。 */
  current: number;
  /** 点击已完成步骤时的回调，用于回退修改；未传入时已完成步骤不可点击。 */
  onStepPress?: (index: number) => void;
  /**
   * 排列方向；横向适用于页面顶部，纵向适用于侧边栏或说明较长的场景。横向模式在窄屏下仅显示当前步骤的名称。
   * @default "horizontal"
   */
  orientation?: "horizontal" | "vertical";
  /**
   * 读屏名称。
   * @default "步骤"（英文界面 "Steps"）
   */
  "aria-label"?: string;
  /** 根元素上的类名。 */
  className?: string;
  /** 指向根元素。 */
  ref?: Ref<HTMLOListElement>;
}

type Status = "complete" | "current" | "upcoming" | "error";

/**
 * 多步流程进度指示器。组件渲染为有序列表，当前步骤带有 `aria-current="step"`，每一步的完成、当前、未开始或出错状态均附带读屏文本。
 */
export function Steps({ items, current, onStepPress, orientation = "horizontal", "aria-label": ariaLabelProp, className, ref }: StepsProps) {
  const t = useStrings(stepsStrings);
  const ariaLabel = ariaLabelProp === undefined ? t.label : ariaLabelProp;
  return (
    <ol ref={ref} aria-label={ariaLabel} className={className ? `ui-steps ${className}` : "ui-steps"} data-orientation={orientation}>
      {items.map((item, index) => {
        const status: Status = item.isError ? "error" : index < current ? "complete" : index === current ? "current" : "upcoming";
        const marker = (
          <span className="ui-steps__marker" aria-hidden="true">
            {status === "complete" ? <CheckIcon /> : status === "error" ? <AlertIcon /> : index + 1}
          </span>
        );
        const text = (
          <span className="ui-steps__text">
            <span className="ui-steps__label">{item.label}</span>
            <VisuallyHidden>{t.status({ status: t[status] })}</VisuallyHidden>
            {item.description ? <span className="ui-steps__description">{item.description}</span> : null}
          </span>
        );
        const canPress = onStepPress && status === "complete";
        return (
          <li key={index} className="ui-steps__item" data-status={status} aria-current={status === "current" ? "step" : undefined}>
            {canPress ? (
              <AriaButton className="ui-steps__button" onPress={() => onStepPress(index)}>
                {marker}
                {text}
              </AriaButton>
            ) : (
              <span className="ui-steps__static">
                {marker}
                {text}
              </span>
            )}
          </li>
        );
      })}
    </ol>
  );
}
