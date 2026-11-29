"use client";

import type { ReactNode } from "react";
import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { mergeProps, useFocusWithin, useHover, useKeyboard } from "react-aria";
import { Button as AriaButton } from "react-aria-components";
import { useStrings } from "../../lib/i18n";
import { Avatar } from "../avatar/avatar";
import { Link } from "../link/link";
import { userMenuStrings } from "./user-menu.strings";
import "./user-menu.css";

/**
 * 顶栏右上角的个人账号入口，悬停或点击头像后展开面板，集中展示账号信息、关键统计数据、快捷入口与退出操作。
 *
 * @packageDocumentation
 * @category 导航
 * @status 实验中
 */

export interface UserMenuUser {
  /** 用户姓名，用于生成头像占位缩写与触发按钮的无障碍名称。 */
  name: string;
  /** 头像图片地址。 */
  avatar?: string;
  /** 姓名下方的身份或有效期说明，例如“临检主管技师”。 */
  description?: ReactNode;
}

export interface UserMenuStat {
  /** 统计项名称，例如“待复核”。 */
  label: string;
  /** 已格式化的数值文本，例如“12 份”。 */
  value: ReactNode;
}

export interface UserMenuShortcut {
  /** 快捷入口名称，例如“待检标本”。 */
  label: string;
  /** 跳转链接地址。 */
  href: string;
  /** 置于入口名称上方的装饰性图标。 */
  icon?: ReactNode;
}

export interface UserMenuProps {
  /** 当前登录用户信息；未传入或为 `null` 时表示未登录，仅展示 `signIn` 入口。 */
  user?: UserMenuUser | null;
  /** 未登录状态展示的入口，例如“登录”按钮。 */
  signIn?: ReactNode;
  /** 账号面板中横向排列的统计指标，通常控制在三项以内。 */
  stats?: readonly UserMenuStat[];
  /** 展示在账号信息右侧的快捷操作按钮，例如“值班签到”。 */
  action?: ReactNode;
  /** 按每行四项网格排列的常用功能入口。 */
  shortcuts?: readonly UserMenuShortcut[];
  /** 面板底栏操作区，通常放置“退出登录”按钮。 */
  footer?: ReactNode;
  /**
   * 指针悬停后展开面板的延迟时间（毫秒），点击与键盘触发立即响应。
   * @default 150
   */
  openDelay?: number;
  /**
   * 指针移出后收起面板的延迟时间（毫秒），预留移入面板内部的操作缓冲。
   * @default 250
   */
  closeDelay?: number;
  /** 根元素上的类名。 */
  className?: string;
}

/** 面板离视口边缘至少这么远（像素） */
const EDGE = 8;

/**
 * 个人账号菜单面板。头像触发按钮采用 disclosure 模式并带有 `aria-expanded`，面板紧随按钮渲染，支持 `Tab` 顺序浏览、`Esc` 收起还焦以及点击面板外或焦点移出时自动收起；支持指针悬停展开与触摸点击展开。
 */
export function UserMenu({
  user,
  signIn,
  stats = [],
  action,
  shortcuts = [],
  footer,
  openDelay = 150,
  closeDelay = 250,
  className,
}: UserMenuProps) {
  const t = useStrings(userMenuStrings);
  const id = useId();
  const panelId = `${id}-panel`;
  const headingId = `${id}-heading`;
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLElement>(null);
  const timer = useRef(0);
  const [isOpen, setOpen] = useState(false);

  const later = (fn: () => void, ms: number) => {
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(fn, ms);
  };
  useEffect(() => () => window.clearTimeout(timer.current), []);

  // 面板右对齐头像；头像不在最右边、视口又窄时会从左边出界，展开时量一下，水平挪回视口里
  useLayoutEffect(() => {
    const el = panel.current;
    if (!isOpen || !el) return;
    el.style.removeProperty("--ui-user-menu-shift");
    const rect = el.getBoundingClientRect();
    const shift = Math.max(0, EDGE - rect.left) - Math.max(0, rect.right - (document.documentElement.clientWidth - EDGE));
    if (shift) el.style.setProperty("--ui-user-menu-shift", `${shift}px`);
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onPointerDown = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown, true);
    return () => document.removeEventListener("pointerdown", onPointerDown, true);
  }, [isOpen]);

  const { hoverProps } = useHover({
    onHoverStart: () => later(() => setOpen(true), openDelay),
    onHoverEnd: () => {
      // 焦点在菜单里时（键盘或点过按钮）不因为鼠标离开而收起
      if (root.current?.contains(document.activeElement)) return window.clearTimeout(timer.current);
      later(() => setOpen(false), closeDelay);
    },
  });
  const { keyboardProps } = useKeyboard({
    onKeyDown(e) {
      if (e.key === "Escape" && isOpen) {
        setOpen(false);
        trigger.current?.focus();
      } else e.continuePropagation();
    },
  });
  const { focusWithinProps } = useFocusWithin({
    onBlurWithin(e) {
      if (isOpen && e.relatedTarget && !root.current?.contains(e.relatedTarget as Node)) setOpen(false);
    },
  });

  if (!user) return signIn ? <div className={className ? `ui-user-menu ${className}` : "ui-user-menu"}>{signIn}</div> : null;

  return (
    <div
      ref={root}
      className={className ? `ui-user-menu ${className}` : "ui-user-menu"}
      data-open={isOpen || undefined}
      {...mergeProps(hoverProps, keyboardProps, focusWithinProps)}
    >
      <AriaButton
        ref={trigger}
        className="ui-user-menu__trigger"
        aria-label={t.account({ name: user.name })}
        aria-expanded={isOpen}
        aria-controls={panelId}
        onPress={() => {
          window.clearTimeout(timer.current);
          setOpen(!isOpen);
        }}
      >
        <Avatar name={user.name} src={user.avatar} size="sm" isDecorative />
      </AriaButton>
      <section ref={panel} id={panelId} className="ui-user-menu__panel" aria-labelledby={headingId} hidden={!isOpen}>
        <header className="ui-user-menu__header">
          <Avatar name={user.name} src={user.avatar} size="md" isDecorative />
          <div className="ui-user-menu__identity">
            <p id={headingId} className="ui-user-menu__name">
              {user.name}
            </p>
            {user.description ? <p className="ui-user-menu__description">{user.description}</p> : null}
          </div>
          {action ? <div className="ui-user-menu__action">{action}</div> : null}
        </header>
        {stats.length ? (
          <dl className="ui-user-menu__stats">
            {stats.map((stat) => (
              <div key={stat.label} className="ui-user-menu__stat">
                <dt className="ui-user-menu__stat-label">{stat.label}</dt>
                <dd className="ui-user-menu__stat-value">{stat.value}</dd>
              </div>
            ))}
          </dl>
        ) : null}
        {shortcuts.length ? (
          <ul className="ui-user-menu__shortcuts" aria-label={t.shortcuts}>
            {shortcuts.map((item) => (
              <li key={item.href}>
                <Link variant="standalone" href={item.href} className="ui-user-menu__shortcut" onPress={() => setOpen(false)}>
                  {item.icon ? (
                    <span className="ui-user-menu__shortcut-icon" aria-hidden="true">
                      {item.icon}
                    </span>
                  ) : null}
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        ) : null}
        {footer ? <div className="ui-user-menu__footer">{footer}</div> : null}
      </section>
    </div>
  );
}
