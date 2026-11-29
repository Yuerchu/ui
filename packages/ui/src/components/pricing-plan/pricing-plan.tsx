"use client";

import type { ComponentProps, ReactNode, Ref } from "react";
import { useId } from "react";
import { VisuallyHidden } from "react-aria";
import { useStrings } from "../../lib/i18n";
import { CheckIcon, MinusIcon } from "../../lib/icons";
import { AnimatedNumber } from "../animated-number/animated-number";
import { pricingPlanStrings } from "./pricing-plan.strings";
import "./pricing-plan.css";

/**
 * 展示单个定价或套餐方案的卡片组件，包含方案名称、价格、核心功能清单与操作按钮，并在并排布局时自动等高且对齐底部按钮。
 *
 * @packageDocumentation
 * @category 展示
 * @status 实验中
 */

export interface PricingFeature {
  /** 功能权益描述，例如“不限图纸导出”。 */
  label: ReactNode;
  /**
   * 是否包含该功能；不包含时显示横线并向读屏标明“不含：”。
   * @default true
   */
  included?: boolean;
}

export interface PricingPlanProps {
  /** 方案名称，例如“企业协同版”。 */
  name: string;
  /** 方案名称下方的简要定位说明。 */
  description?: ReactNode;
  /**
   * 价格；传入数字时按 `priceFormat` 格式化并在变化时滚动过渡，传入文字（如“按需报价”）则原样展示。
   */
  price: number | string;
  /** 数字价格的格式化配置，例如 `{ style: "currency", currency: "CNY", maximumFractionDigits: 0 }`。 */
  priceFormat?: ComponentProps<typeof AnimatedNumber>["format"];
  /** 价格后的计费单位，例如“/ 席位 / 月”。 */
  period?: string;
  /** 价格下方的补充说明，例如“按年结算，每年 ¥1,188”。 */
  priceNote?: ReactNode;
  /** 核心功能权益清单。 */
  features?: PricingFeature[];
  /** 底部操作按钮，通常为 `Button`（推荐方案建议用主按钮，其余用次按钮）。 */
  action?: ReactNode;
  /** 是否为推荐方案；开启后加强描边并显示角标，一组方案中最多设置一个。 */
  isRecommended?: boolean;
  /**
   * 推荐角标的文字。
   * @default "推荐"（英文界面 "Recommended"）
   */
  recommendedLabel?: string;
  /**
   * 方案名的标题级别，按页面结构选。
   * @default 3
   */
  headingLevel?: 2 | 3 | 4;
  /** 自定义根元素类名。 */
  className?: string;
  /** 指向外层 `<article>` 元素的引用。 */
  ref?: Ref<HTMLElement>;
}

/**
 * 定价方案卡片，外层为以方案名称命名的 `<article>`；推荐角标拼接在名称后，读屏会连贯读出“企业协同版 推荐”。
 */
export function PricingPlan({
  name,
  description,
  price,
  priceFormat,
  period,
  priceNote,
  features = [],
  action,
  isRecommended = false,
  recommendedLabel: recommendedLabelProp,
  headingLevel = 3,
  className,
  ref,
}: PricingPlanProps) {
  const t = useStrings(pricingPlanStrings);
  const recommendedLabel = recommendedLabelProp === undefined ? t.recommended : recommendedLabelProp;
  const Heading = `h${headingLevel}` as const;
  const headingId = useId();
  return (
    <article
      ref={ref}
      className={className ? `ui-pricing-plan ${className}` : "ui-pricing-plan"}
      aria-labelledby={headingId}
      data-recommended={isRecommended || undefined}
    >
      <header className="ui-pricing-plan__header">
        <Heading id={headingId} className="ui-pricing-plan__name">
          {name}
          {/* 空格：读屏读成"团队版 推荐"，不连在一起（flex 里只有空白的文字不占位置） */}
          {isRecommended ? " " : null}
          {isRecommended ? <span className="ui-pricing-plan__badge">{recommendedLabel}</span> : null}
        </Heading>
        {description ? <p className="ui-pricing-plan__description">{description}</p> : null}
      </header>
      <div className="ui-pricing-plan__price">
        <span className="ui-pricing-plan__amount">{typeof price === "number" ? <AnimatedNumber value={price} format={priceFormat} /> : price}</span>
        {period ? <span className="ui-pricing-plan__period">{period}</span> : null}
      </div>
      {priceNote ? <p className="ui-pricing-plan__note">{priceNote}</p> : null}
      {features.length ? (
        <ul className="ui-pricing-plan__features">
          {features.map((f, i) => {
            const included = f.included ?? true;
            return (
              <li key={i} className="ui-pricing-plan__feature" data-included={included || undefined}>
                {included ? <CheckIcon /> : <MinusIcon />}
                <span>
                  {included ? null : <VisuallyHidden>{t.excludedPrefix}</VisuallyHidden>}
                  {f.label}
                </span>
              </li>
            );
          })}
        </ul>
      ) : null}
      {/* 按钮在最底下：几张并排等高时，不管上面的小字、清单长短，按钮都在同一条线上 */}
      {action ? <div className="ui-pricing-plan__action">{action}</div> : null}
    </article>
  );
}

export interface FeatureCheckProps {
  /** 包含（对勾）还是不含（横线）。 */
  included: boolean;
}

/** 对比表单元格中使用的“包含 / 不含”状态指示，视觉上展示对勾或横线图标，读屏会按当前语言读出对应文字。 */
export function FeatureCheck({ included }: FeatureCheckProps) {
  const t = useStrings(pricingPlanStrings);
  return included ? (
    <>
      <CheckIcon />
      <VisuallyHidden>{t.included}</VisuallyHidden>
    </>
  ) : (
    <>
      <MinusIcon />
      <VisuallyHidden>{t.excluded}</VisuallyHidden>
    </>
  );
}
