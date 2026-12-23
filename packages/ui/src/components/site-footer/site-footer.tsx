"use client";

import type { ReactNode } from "react";
import { useId } from "react";
import { Link } from "../link/link";
import { useStrings } from "../../lib/i18n";
import { siteFooterStrings } from "./site-footer.strings";
import "./site-footer.css";

/**
 * 用于官网或门户页面底部的页脚组件，包含品牌简介、多列导航链接、版权备案与辅助设置区，通常与 SiteHeader 搭配使用。
 *
 * @packageDocumentation
 * @category 导航
 * @status 实验中
 */

export interface SiteFooterColumn {
  /** 该列导航的小标题，例如“产品”。 */
  heading: string;
  /** 该列包含的链接项列表。 */
  links: { label: string; href: string }[];
}

export interface SiteFooterProps {
  /** 左上方的品牌标志，通常为指向首页的链接。 */
  brand?: ReactNode;
  /** 品牌标志下方的简短介绍。 */
  tagline?: ReactNode;
  /** 分组展示的导航链接列，建议配置三到四列。 */
  columns: SiteFooterColumn[];
  /** 底栏左侧的版权声明，例如“© 2026 航标云擎科技有限公司”。 */
  copyright?: ReactNode;
  /** 底栏的法律与合规链接列表，例如隐私政策、服务条款和备案号。 */
  legal?: { label: string; href: string }[];
  /** 底栏最右侧的辅助设置插槽，适合放置主题或语言切换控件。 */
  settings?: ReactNode;
  /**
   * 页脚内容区的最大宽度，可与页面主体及顶栏对齐。
   * @default "wide"
   */
  maxWidth?: "default" | "wide" | "shell";
  /**
   * 页脚导航区域的无障碍名称。
   * @default "页脚"（英文界面 "Footer"）
   */
  "aria-label"?: string;
  /** 自定义类名。 */
  className?: string;
}

/**
 * 站点页脚组件，通过容器查询在宽窄尺寸下自动切换单行多列与两列排布，并将各列小标题通过 `aria-labelledby` 关联到对应链接列表。
 */
export function SiteFooter({
  brand,
  tagline,
  columns,
  copyright,
  legal = [],
  settings,
  maxWidth = "wide",
  "aria-label": ariaLabelProp,
  className,
}: SiteFooterProps) {
  const t = useStrings(siteFooterStrings);
  const ariaLabel = ariaLabelProp === undefined ? t.label : ariaLabelProp;
  const id = useId();
  return (
    <footer
      className={className ? `ui-site-footer ${className}` : "ui-site-footer"}
      data-width={maxWidth !== "wide" ? maxWidth : undefined}
    >
      <div className="ui-site-footer__inner">
        {brand || tagline ? (
          <div className="ui-site-footer__brand">
            {brand}
            {tagline ? <p className="ui-site-footer__tagline">{tagline}</p> : null}
          </div>
        ) : null}
        <nav className="ui-site-footer__columns" aria-label={ariaLabel}>
          {columns.map((col, i) => (
            <div key={col.heading} className="ui-site-footer__column">
              <p id={`${id}-${i}`} className="ui-site-footer__heading">
                {col.heading}
              </p>
              <ul className="ui-site-footer__links" aria-labelledby={`${id}-${i}`}>
                {col.links.map((l) => (
                  <li key={l.href + l.label}>
                    <Link variant="standalone" href={l.href}>
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
        {copyright || legal.length || settings ? (
          <div className="ui-site-footer__bottom">
            {copyright ? <p className="ui-site-footer__copyright">{copyright}</p> : null}
            {legal.length ? (
              <ul className="ui-site-footer__legal">
                {legal.map((l) => (
                  <li key={l.href + l.label}>
                    <Link variant="standalone" href={l.href}>
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            ) : null}
            {settings ? <div className="ui-site-footer__settings">{settings}</div> : null}
          </div>
        ) : null}
      </div>
    </footer>
  );
}
