"use client";

import type { ReactNode, Ref } from "react";
import type { DisclosureGroupProps, DisclosureProps as AriaDisclosureProps } from "react-aria-components";
import {
  Button as AriaButton,
  Disclosure as AriaDisclosure,
  DisclosureGroup,
  DisclosurePanel,
  Heading,
} from "react-aria-components";
import { withUiClass } from "../../lib/class-name";
import { ChevronRightIcon } from "../../lib/icons";
import "./disclosure.css";

/**
 * 用于默认收起次要内容并由用户按需展开，可通过 `Accordion` 组合管理一组折叠面板。
 *
 * @packageDocumentation
 * @category 展示
 * @status 实验中
 */

export interface DisclosureProps extends Omit<AriaDisclosureProps, "children"> {
  /** 面板标题，同时作为触发展开与收起的按钮文本。 */
  heading: ReactNode;
  /**
   * 标题语义层级（`h2`～`h6`），请按页面大纲结构选择，方便读屏按标题跳转。
   * @default 3
   */
  level?: 2 | 3 | 4 | 5 | 6;
  /** 面板展开后展示的正文内容。 */
  children?: ReactNode;
  /** 根元素引用。 */
  ref?: Ref<HTMLDivElement>;
}

/**
 * 单个折叠面板组件，基于 React Aria Disclosure 实现，收起时支持浏览器页内查找自动展开。
 *
 * @promote isExpanded, defaultExpanded, onExpandedChange, isDisabled, id
 */
export function Disclosure({ heading, level = 3, children, className, ...props }: DisclosureProps) {
  return (
    <AriaDisclosure {...props} className={withUiClass("ui-disclosure", className)}>
      <Heading level={level} className="ui-disclosure__heading">
        <AriaButton slot="trigger" className="ui-disclosure__trigger">
          <span className="ui-disclosure__chevron" aria-hidden="true">
            <ChevronRightIcon />
          </span>
          <span className="ui-disclosure__label">{heading}</span>
        </AriaButton>
      </Heading>
      <DisclosurePanel className="ui-disclosure__panel">
        <div className="ui-disclosure__content">{children}</div>
      </DisclosurePanel>
    </AriaDisclosure>
  );
}

export interface AccordionProps extends Omit<DisclosureGroupProps, "children"> {
  /** 子面板列表，每个 `Disclosure` 需提供唯一的 `id`。 */
  children?: ReactNode;
  /** 根元素引用。 */
  ref?: Ref<HTMLDivElement>;
}

/**
 * 折叠面板组组件，以分隔线串联多个 `Disclosure`，默认同时仅展开一项，开启 `allowsMultipleExpanded` 后支持多项同时展开。
 *
 * @promote allowsMultipleExpanded, expandedKeys, defaultExpandedKeys, onExpandedChange, isDisabled
 */
export function Accordion({ className, ...props }: AccordionProps) {
  return <DisclosureGroup {...props} className={withUiClass("ui-accordion", className)} />;
}
