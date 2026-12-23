"use client";

import type { ReactNode } from "react";
import { createContext, useContext, useEffect, useId, useRef, useState } from "react";
import { mergeProps, useFocusWithin, useKeyboard } from "react-aria";
import { Button as AriaButton } from "react-aria-components";
import { Button } from "../button/button";
import { Disclosure } from "../disclosure/disclosure";
import { Drawer } from "../drawer/drawer";
import { IconMorph } from "../icon-morph/icon-morph";
import { useStrings } from "../../lib/i18n";
import { Link } from "../link/link";
import { siteHeaderStrings } from "./site-header.strings";
import "./site-header.css";

/**
 * 用于官网或专题门户顶部的全局导航栏，包含品牌标识、链接与下拉分组及右侧操作区，顶栏窄于 768px 时导航自动收进抽屉。
 *
 * @packageDocumentation
 * @category 导航
 * @status 实验中
 */

export interface SiteHeaderProps {
  /** 品牌标识左侧的辅助插槽（例如文档站窄屏的统一菜单开关按钮，放在标题左边）。 */
  start?: ReactNode;
  /** 左侧品牌标识，通常为指向首页的链接（`<Link href="/">…</Link>`）。 */
  brand: ReactNode;
  /** 导航内容，包含 `SiteNavLink` 与 `SiteNavGroup`；宽屏时横向排列，窄屏时收进抽屉。 */
  children: ReactNode;
  /** 右侧操作区，例如“登录”和“开始使用”按钮，窄屏时仍保留在顶栏上。 */
  actions?: ReactNode;
  /**
   * 导航地标的无障碍名称。
   * @default "主导航"（英文界面 "Main"）
   */
  "aria-label"?: string;
  /**
   * 窄屏时打开导航抽屉的按钮名称，同时作为抽屉标题。
   * @default "菜单"（英文界面 "Menu"）
   */
  menuLabel?: string;
  /**
   * 顶栏导航在多窄的容器宽度以下收起：`md` 为 768px，`lg` 为 1024px（便于与三栏文档布局同步切换）。
   * @default "md"
   */
  collapseBelow?: "md" | "lg";
  /**
   * 窄屏时是否渲染顶栏自带的右侧菜单按钮与抽屉；外层布局（如 `DocsTemplate`）自行提供统一菜单抽屉时可设为 `false`。
   * @default true
   */
  showMenuButton?: boolean;
  /**
   * 向下滚动时将顶栏收起至视口上方，向上滚动时重新显示；处于页面顶部、焦点位于顶栏内或有下拉面板展开时不收起。
   * @default false
   */
  hideOnScroll?: boolean;
  /**
   * 顶栏内容区的最大宽度，可与页面主体（如三栏文档或博客阅读容器）对齐。
   * @default "wide"
   */
  maxWidth?: "default" | "wide" | "shell";
  /** 根元素上的类名。 */
  className?: string;
}

/** 滚动少于这么多像素不算换方向，免得触控板的抖动让顶栏闪 */
const SCROLL_SLOP = 8;

/** 导航渲染在哪里：顶栏（bar）还是窄屏的抽屉（drawer）。同一份 children 渲染两次，外观和行为按位置换 */
const PlaceContext = createContext<{ place: "bar" | "drawer"; close: () => void }>({ place: "bar", close: () => {} });
/** 顶栏里同一时间只展开一个分组 */
const OpenGroupContext = createContext<{ open: string | null; setOpen: (id: string | null) => void }>({ open: null, setOpen: () => {} });

/**
 * 页面顶部全局导航栏。页面滚动后显示背景与底部边线；容器宽度足够时导航居中横向排列，窄于 768px 时收进右侧抽屉并在操作区末尾显示菜单按钮。开启 `hideOnScroll` 后，向下滚动会隐藏顶栏，向上滚动或键盘焦点移入顶栏时重新显示。
 */
export function SiteHeader({
  start,
  brand,
  children,
  actions,
  "aria-label": ariaLabelProp,
  menuLabel: menuLabelProp,
  collapseBelow = "md",
  showMenuButton = true,
  hideOnScroll = false,
  maxWidth = "wide",
  className,
}: SiteHeaderProps) {
  const t = useStrings(siteHeaderStrings);
  const ariaLabel = ariaLabelProp === undefined ? t.nav : ariaLabelProp;
  const menuLabel = menuLabelProp === undefined ? t.menu : menuLabelProp;
  const ref = useRef<HTMLElement>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [openGroup, setOpenGroup] = useState<string | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    // 上一次换方向时的位置：慢慢滚也会累积到 SCROLL_SLOP
    let anchor = window.scrollY;
    const update = () => {
      const y = window.scrollY;
      el.toggleAttribute("data-scrolled", y > 0);
      if (!hideOnScroll) return;
      if (y <= el.offsetHeight) {
        el.removeAttribute("data-hidden");
        anchor = y;
        return;
      }
      const delta = y - anchor;
      if (Math.abs(delta) < SCROLL_SLOP) return;
      anchor = y;
      const busy = el.contains(document.activeElement) || el.querySelector("[data-open]") !== null;
      el.toggleAttribute("data-hidden", delta > 0 && !busy);
    };
    // Tab 进顶栏（例如跳过链接之后）时先出现，焦点不能落在看不见的地方
    const show = () => el.removeAttribute("data-hidden");
    update();
    window.addEventListener("scroll", update, { passive: true });
    el.addEventListener("focusin", show);
    return () => {
      window.removeEventListener("scroll", update);
      el.removeEventListener("focusin", show);
      el.removeAttribute("data-hidden");
    };
  }, [hideOnScroll]);

  return (
    <header
      ref={ref}
      className={className ? `ui-site-header ${className}` : "ui-site-header"}
      data-width={maxWidth !== "wide" ? maxWidth : undefined}
      data-collapse-below={collapseBelow !== "md" ? collapseBelow : undefined}
    >
      <div className="ui-site-header__inner">
        <div className="ui-site-header__brand">
          {start}
          {brand}
        </div>
        <nav className="ui-site-header__nav" aria-label={ariaLabel}>
          <OpenGroupContext value={{ open: openGroup, setOpen: setOpenGroup }}>
            <ul className="ui-site-nav">
              {children}
            </ul>
          </OpenGroupContext>
        </nav>
        <div className="ui-site-header__actions">
          {actions}
          {showMenuButton ? (
            <Button
              className="ui-site-header__menu"
              variant="ghost"
              icon={<IconMorph icon="menu" isActive={drawerOpen} />}
              aria-label={menuLabel}
              aria-expanded={drawerOpen}
              onPress={() => setDrawerOpen(true)}
            />
          ) : null}
        </div>
      </div>
      {showMenuButton ? (
        <Drawer heading={menuLabel} side="right" size="sm" isOpen={drawerOpen} onOpenChange={setDrawerOpen}>
          <nav aria-label={ariaLabel}>
            <PlaceContext value={{ place: "drawer", close: () => setDrawerOpen(false) }}>
              <ul className="ui-site-nav" data-place="drawer">
                {children}
              </ul>
            </PlaceContext>
          </nav>
        </Drawer>
      ) : null}
    </header>
  );
}

export interface SiteNavLinkProps {
  /** 链接地址。 */
  href: string;
  /** 链接文字。 */
  children: ReactNode;
  /** 是否为当前页面（设置 `aria-current="page"` 并以正文色高亮）。 */
  isCurrent?: boolean;
}

/** 导航中的单个链接。 */
export function SiteNavLink({ href, children, isCurrent }: SiteNavLinkProps) {
  const { place, close } = useContext(PlaceContext);
  return (
    <li className="ui-site-nav__item">
      <Link
        variant="standalone"
        className="ui-site-nav__link"
        href={href}
        aria-current={isCurrent ? "page" : undefined}
        onPress={place === "drawer" ? close : undefined}
      >
        {children}
      </Link>
    </li>
  );
}

export interface SiteNavGroupProps {
  /** 分组名称，同时作为展开下拉面板的触发按钮文字，例如“产品”。 */
  label: string;
  /** 分组内的链接项，使用 `SiteNavGroupLink`；链接较多需要分栏时可用 `SiteNavGroupSection` 分组。 */
  children: ReactNode;
  /**
   * 下拉面板的布局方式。`list` 在触发按钮下方展示单列链接；`mega` 展示与顶栏内容区同宽的多栏菜单，配合 `SiteNavGroupSection` 并排显示。
   * @default "list"
   */
  layout?: "list" | "mega";
}

/**
 * 带下拉面板的导航分组。在宽屏顶栏中采用 disclosure 导航模式，触发按钮带有 `aria-expanded`，展开后为普通链接列表并支持按 `Tab` 顺序浏览；按 `Esc` 收起面板并将焦点交还按钮，点击面板外部或焦点移出分组时自动收起，同一时间仅展开一个分组。在窄屏抽屉中渲染为折叠面板。
 */
export function SiteNavGroup({ label, children, layout = "list" }: SiteNavGroupProps) {
  const { place } = useContext(PlaceContext);
  const { open, setOpen } = useContext(OpenGroupContext);
  const id = useId();
  const panelId = `${id}-panel`;
  const root = useRef<HTMLLIElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const isOpen = open === id;

  useEffect(() => {
    if (!isOpen) return;
    const onPointerDown = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(null);
    };
    document.addEventListener("pointerdown", onPointerDown, true);
    return () => document.removeEventListener("pointerdown", onPointerDown, true);
  }, [isOpen, setOpen]);

  const { keyboardProps } = useKeyboard({
    onKeyDown(e) {
      if (e.key === "Escape" && isOpen) {
        setOpen(null);
        trigger.current?.focus();
      } else e.continuePropagation();
    },
  });
  const { focusWithinProps } = useFocusWithin({
    onBlurWithin(e) {
      if (isOpen && e.relatedTarget && !root.current?.contains(e.relatedTarget as Node)) setOpen(null);
    },
  });

  if (place === "drawer") {
    return (
      <li className="ui-site-nav__item">
        <Disclosure heading={label} level={2}>
          <ul className="ui-site-nav__group-list">
            {children}
          </ul>
        </Disclosure>
      </li>
    );
  }

  return (
    <li
      ref={root}
      className="ui-site-nav__item"
      data-open={isOpen || undefined}
      data-layout={layout}
      {...mergeProps(keyboardProps, focusWithinProps)}
    >
      <AriaButton
        ref={trigger}
        className="ui-site-nav__trigger"
        aria-expanded={isOpen}
        aria-controls={panelId}
        onPress={() => setOpen(isOpen ? null : id)}
      >
        {label}
        <IconMorph icon="chevron" isActive={isOpen} />
      </AriaButton>
      <div id={panelId} className="ui-site-nav__panel" hidden={!isOpen}>
        <ul className="ui-site-nav__group-list">
          {children}
        </ul>
      </div>
    </li>
  );
}

export interface SiteNavGroupLinkProps {
  /** 链接地址。 */
  href: string;
  /** 链接文字。 */
  children: ReactNode;
  /** 链接下方的简短说明，例如“按单体与专业归集施工图版本”。 */
  description?: ReactNode;
  /** 是否为当前页面。 */
  isCurrent?: boolean;
}

/** 下拉分组中的单个导航链接，可附带一行说明文本并与链接名称一并供读屏读取。 */
export function SiteNavGroupLink({ href, children, description, isCurrent }: SiteNavGroupLinkProps) {
  const { place, close } = useContext(PlaceContext);
  const { setOpen } = useContext(OpenGroupContext);
  return (
    <li>
      <Link
        variant="standalone"
        className="ui-site-nav__group-link"
        href={href}
        aria-current={isCurrent ? "page" : undefined}
        onPress={() => (place === "drawer" ? close() : setOpen(null))}
      >
        <span className="ui-site-nav__group-link-label">{children}</span>
        {description ? <span className="ui-site-nav__group-link-description">{description}</span> : null}
      </Link>
    </li>
  );
}

export interface SiteNavGroupSectionProps {
  /** 分栏小标题，例如“按专业分类”。 */
  heading: ReactNode;
  /** 该栏内的 `SiteNavGroupLink` 链接项。 */
  children: ReactNode;
}

/**
 * 下拉分组中的分栏容器，由小标题和一列链接组成。在大菜单（`layout="mega"`）中并排成多栏，在抽屉中纵向排列，小标题通过 `aria-labelledby` 命名所属列表。
 */
export function SiteNavGroupSection({ heading, children }: SiteNavGroupSectionProps) {
  const id = useId();
  return (
    <li className="ui-site-nav__section">
      <span id={id} className="ui-site-nav__section-heading">
        {heading}
      </span>
      <ul className="ui-site-nav__group-list" aria-labelledby={id}>
        {children}
      </ul>
    </li>
  );
}
