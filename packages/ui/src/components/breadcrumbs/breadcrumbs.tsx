"use client";

import type { ReactNode } from "react";
import type { BreadcrumbProps as AriaBreadcrumbProps, BreadcrumbsProps as AriaBreadcrumbsProps } from "react-aria-components";
import { Breadcrumb as AriaBreadcrumb, Breadcrumbs as AriaBreadcrumbs } from "react-aria-components";
import { useStrings } from "../../lib/i18n";
import { ChevronRightIcon } from "../../lib/icons";
import { Link } from "../link/link";
import { breadcrumbsStrings } from "./breadcrumbs.strings";
import "./breadcrumbs.css";

/**
 * 展示当前页面在多级结构中的路径位置，并支持逐级返回上级页面。
 *
 * @packageDocumentation
 * @category 导航
 * @status 实验中
 */

export interface BreadcrumbsProps<T extends object> extends Omit<AriaBreadcrumbsProps<T>, "className" | "style"> {
  /**
   * 导航区域的可访问名称；页面中仅有一组面包屑时使用默认值即可。
   * @default "面包屑"（英文界面 "Breadcrumbs"）
   */
  "aria-label"?: string;
  /** 自定义类名。 */
  className?: string;
}

/**
 * 渲染带无障碍地标的面包屑导航，最后一项自动标记为当前页且不可点击。
 */
export function Breadcrumbs<T extends object>({ "aria-label": ariaLabelProp, className, ...props }: BreadcrumbsProps<T>) {
  const t = useStrings(breadcrumbsStrings);
  const ariaLabel = ariaLabelProp === undefined ? t.label : ariaLabelProp;
  return (
    <nav aria-label={ariaLabel} className={className ? `ui-breadcrumbs ${className}` : "ui-breadcrumbs"}>
      <AriaBreadcrumbs {...props} className="ui-breadcrumbs__list" />
    </nav>
  );
}

export interface BreadcrumbProps extends Omit<AriaBreadcrumbProps, "children" | "className" | "style"> {
  /** 当前层级的显示文本。 */
  children: ReactNode;
  /** 跳转链接地址；作为当前页的最后一项无需传入。 */
  href?: string;
}

/**
 * 面包屑中的单个层级项，非当前页时在其后显示分隔图标。
 */
export function Breadcrumb({ children, href, ...props }: BreadcrumbProps) {
  return (
    <AriaBreadcrumb {...props} className="ui-breadcrumbs__item">
      {({ isCurrent }) => (
        <>
          <Link variant="standalone" href={href}>
            {children}
          </Link>
          {isCurrent ? null : <ChevronRightIcon className="ui-breadcrumbs__separator" />}
        </>
      )}
    </AriaBreadcrumb>
  );
}
