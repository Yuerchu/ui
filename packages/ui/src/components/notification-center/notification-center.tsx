"use client";

import type { ReactNode } from "react";
import { useEffect, useMemo, useRef, useState } from "react";
import { Collection, Dialog as AriaDialog, DialogTrigger, GridListHeader, GridListSection, Heading } from "react-aria-components";
import { useRelativeTime } from "../../lib/format";
import { useStrings } from "../../lib/i18n";
import { BellIcon, CheckIcon, MoreIcon } from "../../lib/icons";
import { AnimatedNumber } from "../animated-number/animated-number";
import { Button } from "../button/button";
import { GridList, GridListItem } from "../grid-list/grid-list";
import { Menu, MenuItem, MenuTrigger } from "../menu/menu";
import { Popover } from "../popover/popover";
import { Segment, SegmentedControl } from "../segmented-control/segmented-control";
import { notificationCenterStrings } from "./notification-center.strings";
import "./notification-center.css";

/**
 * 用于应用顶栏的消息通知与待办收件箱入口，支持未读管理、自定义分类标签、按组分组、行内快捷操作及受控展开。
 *
 * @packageDocumentation
 * @category 反馈
 * @status 实验中
 */

export interface NotificationAction {
  /** 操作唯一标识，点击后通过 `onAction(itemId, actionId)` 传回。 */
  id: string;
  /** 按钮文案，例如“允许”、“拒绝”。 */
  label: string;
  /**
   * 按钮变体。
   * @default "secondary"
   */
  variant?: "primary" | "secondary" | "ghost" | "destructive";
}

export interface NotificationItem {
  /** 通知唯一标识。 */
  id: string;
  /** 通知标题，例如“调度员赵磊提到了你”。 */
  title: ReactNode;
  /** 补充摘要，例如消息正文节选或节点说明。 */
  description?: ReactNode;
  /** 通知触发时间，渲染为相对时间（如“5 分钟前”）或日期；省略时不显示时间。 */
  time?: Date;
  /** 是否已读（仅在 `readable` 为 `true` 时生效）。 */
  isRead?: boolean;
  /** 行内快捷操作按钮（如“允许 / 拒绝”），键盘可通过 `→` 聚焦操作。 */
  actions?: NotificationAction[];
  /** 供读屏与无障碍名称使用的纯文本；当 `title` 不是纯字符串时必须提供。 */
  textValue?: string;
}

export interface NotificationTab {
  /** 分类唯一标识。 */
  id: string;
  /** 分类标签文字，例如“审批”、“提问”。 */
  label: string;
  /** 筛选属于该分类的通知条目的函数。 */
  filter: (item: NotificationItem) => boolean;
}

export interface NotificationGroup {
  /** 分组唯一标识。 */
  id: string;
  /** 分组标题，例如会话名或来源模块。 */
  label: string;
}

export interface NotificationCenterProps {
  /** 通知或待办条目列表。 */
  items: NotificationItem[];
  /** 自定义分类标签列表，每个标签自动附带对应条目数；传入后替代默认的“全部 / 未读”切换。 */
  tabs?: NotificationTab[];
  /**
   * 是否启用已读 / 未读语义；设为 `false` 时不展示未读圆点、加粗与“全部标为已读”，铃铛角标改为显示总条目数。
   * @default true
   */
  readable?: boolean;
  /** 按组归类条目的分组函数，返回组标识与组标题；传入后按首次出现顺序分节展示。 */
  groupBy?: (item: NotificationItem) => NotificationGroup;
  /** 点击通知项或按 `Enter` 打开时触发。 */
  onOpen?: (id: string) => void;
  /** 点击条目的行内快捷操作按钮时触发。 */
  onAction?: (itemId: string, actionId: string) => void;
  /** 标为已读回调；传入且 `readable` 为 `true` 时显示“全部标为已读”按钮及“标为已读”菜单项。 */
  onMarkRead?: (ids: string[]) => void;
  /** 删除通知回调；传入后在每条消息的更多菜单中显示“删除”选项。 */
  onRemove?: (id: string) => void;
  /** 受控的弹层展开状态（仅 `NotificationCenter` 生效）。 */
  isOpen?: boolean;
  /** 非受控时的初始展开状态（仅 `NotificationCenter` 生效）。 */
  defaultOpen?: boolean;
  /** 弹层展开状态变化时的回调（仅 `NotificationCenter` 生效）。 */
  onOpenChange?: (isOpen: boolean) => void;
  /** 弹层标题，默认为“通知”（英文界面 “Notifications”）。 */
  heading?: string;
  /** 用于计算相对时间的基准时间；默认使用当前系统时间并随时间推移自动刷新，服务端渲染或测试时建议传入固定值。 */
  now?: Date;
}

/**
 * 顶栏通知中心组件，展示带计数角标的铃铛按钮，点击或通过 `isOpen` 受控在弹层对话框中提供分类筛选、分组与快捷操作列表。
 */
export function NotificationCenter({
  items,
  tabs,
  readable = true,
  groupBy,
  onOpen,
  onAction,
  onMarkRead,
  onRemove,
  isOpen,
  defaultOpen,
  onOpenChange,
  heading: headingProp,
  now,
}: NotificationCenterProps) {
  const t = useStrings(notificationCenterStrings);
  const unread = readable ? items.filter((i) => !i.isRead) : [];
  const badgeCount = readable ? unread.length : items.length;
  const heading = headingProp ?? t.title;

  return (
    <DialogTrigger isOpen={isOpen} defaultOpen={defaultOpen} onOpenChange={onOpenChange}>
      <Button
        variant="ghost"
        className="ui-notification-center__bell"
        icon={<BellIcon />}
        aria-label={readable ? t.bell({ unread: unread.length }) : t.bellTotal({ count: items.length })}
      >
        {badgeCount ? (
          <span className="ui-notification-center__count" aria-hidden="true">
            {/* 计数变化时仅变化的数位滚动；超过 99 显示静态文本“99+” */}
            {badgeCount > 99 ? "99+" : <AnimatedNumber value={badgeCount} />}
          </span>
        ) : undefined}
      </Button>
      <Popover placement="bottom end" className="ui-notification-center__popover">
        <AriaDialog className="ui-notification-center" aria-label={heading}>
          <div className="ui-notification-center__header">
            <Heading slot="title" className="ui-notification-center__title">
              {heading}
            </Heading>
            {readable && onMarkRead && unread.length ? (
              <Button variant="ghost" size="sm" icon={<CheckIcon />} onPress={() => onMarkRead(unread.map((i) => i.id))}>
                {t.markAllRead}
              </Button>
            ) : null}
          </div>
          <NotificationBody
            items={items}
            tabs={tabs}
            readable={readable}
            groupBy={groupBy}
            onOpen={onOpen}
            onAction={onAction}
            onMarkRead={onMarkRead}
            onRemove={onRemove}
            now={now}
          />
        </AriaDialog>
      </Popover>
    </DialogTrigger>
  );
}

export type NotificationListProps = Omit<NotificationCenterProps, "isOpen" | "defaultOpen" | "onOpenChange" | "heading">;

/**
 * 内联通知列表组件，适用于消息中心等页面正文区域，支持自定义分类、无已读模式、按组分组与行内快捷操作。
 */
export function NotificationList(props: NotificationListProps) {
  return (
    <div className="ui-notification-list">
      <NotificationBody {...props} withMarkAll />
    </div>
  );
}

/** 通知中心弹层和通知列表共用的部分：分类切换、可选“全部标为已读”、分组或扁平 GridList 与移除后焦点恢复 */
function NotificationBody({
  items,
  tabs,
  readable = true,
  groupBy,
  onOpen,
  onAction,
  onMarkRead,
  onRemove,
  now,
  withMarkAll = false,
}: NotificationListProps & { withMarkAll?: boolean }) {
  const t = useStrings(notificationCenterStrings);
  const bodyRef = useRef<HTMLDivElement>(null);
  const restoreIndexRef = useRef<number | null>(null);

  const defaultTabId = tabs?.[0]?.id ?? "all";
  const [selectedTab, setSelectedTab] = useState<string>(defaultTabId);
  const activeTabId = useMemo(() => {
    if (tabs) return tabs.some((tab) => tab.id === selectedTab) ? selectedTab : (tabs[0]?.id ?? "");
    if (!readable) return "all";
    return selectedTab === "unread" ? "unread" : "all";
  }, [tabs, selectedTab, readable]);

  const times = useMemo(() => items.map((i) => i.time).filter((d): d is Date => d instanceof Date), [items]);
  const relative = useRelativeTime({ now, times });
  const unread = useMemo(() => (readable ? items.filter((i) => !i.isRead) : []), [readable, items]);

  const activeCustomTab = tabs?.find((tab) => tab.id === activeTabId);
  const shown = useMemo(() => {
    if (tabs) return activeCustomTab ? items.filter(activeCustomTab.filter) : items;
    if (readable && activeTabId === "unread") return unread;
    return items;
  }, [tabs, activeCustomTab, readable, activeTabId, unread, items]);

  const groups = useMemo(() => {
    if (!groupBy) return null;
    const map = new Map<string, { id: string; label: string; items: NotificationItem[] }>();
    for (const item of shown) {
      const g = groupBy(item);
      let entry = map.get(g.id);
      if (!entry) {
        entry = { id: g.id, label: g.label, items: [] };
        map.set(g.id, entry);
      }
      entry.items.push(item);
    }
    return [...map.values()];
  }, [groupBy, shown]);

  // 当正在操作的条目因标已读 / 删除 / 行内操作从当前列表消失时，依次恢复焦点到下一条 → 上一条 → 分类切换，避免落回 body
  useEffect(() => {
    const idx = restoreIndexRef.current;
    if (idx === null) return;
    restoreIndexRef.current = null;
    const root = bodyRef.current;
    if (!root) return;
    const active = document.activeElement;
    if (active && active !== document.body && root.contains(active)) return;
    const rows = [...root.querySelectorAll<HTMLElement>("[role=row][data-key]")];
    const target = rows[Math.min(idx, rows.length - 1)] ?? root.querySelector<HTMLElement>("[role=radio][aria-checked=true], [role=radio]");
    target?.focus();
  }, [shown]);

  const rememberPosition = (itemId: string) => {
    const idx = shown.findIndex((i) => i.id === itemId);
    if (idx >= 0) restoreIndexRef.current = idx;
  };

  const segments = tabs ? (
    <SegmentedControl aria-label={t.show} size="sm" selectedKey={activeTabId} onSelectionChange={(k) => setSelectedTab(String(k))}>
      {tabs.map((tab) => {
        const count = items.filter(tab.filter).length;
        return (
          <Segment key={tab.id} id={tab.id}>
            {tab.label}
            {count ? ` ${count}` : ""}
          </Segment>
        );
      })}
    </SegmentedControl>
  ) : readable ? (
    <SegmentedControl aria-label={t.show} size="sm" selectedKey={activeTabId} onSelectionChange={(k) => setSelectedTab(String(k))}>
      <Segment id="all">{t.all}</Segment>
      <Segment id="unread">
        {t.unread}
        {unread.length ? ` ${unread.length}` : ""}
      </Segment>
    </SegmentedControl>
  ) : null;

  const listLabel = tabs ? (activeCustomTab?.label ?? t.allList) : activeTabId === "unread" ? t.unreadList : t.allList;
  const emptyText = !tabs && readable && activeTabId === "unread" ? t.emptyUnread : t.empty;

  const renderItem = (item: NotificationItem) => {
    const text = item.textValue ?? (typeof item.title === "string" ? item.title : "");
    const timeText = item.time ? relative(item.time) : undefined;
    const showMarkRead = readable && Boolean(onMarkRead) && !item.isRead;
    const showMoreMenu = showMarkRead || Boolean(onRemove);
    const hasInlineActions = Boolean(item.actions && item.actions.length > 0);
    const actionsNode =
      hasInlineActions || showMoreMenu ? (
        <div className="ui-notification-center__item-actions">
          {item.actions?.map((action) => (
            <Button
              key={action.id}
              variant={action.variant ?? "secondary"}
              size="sm"
              onPress={() => {
                rememberPosition(item.id);
                onAction?.(item.id, action.id);
              }}
            >
              {action.label}
            </Button>
          ))}
          {showMoreMenu ? (
            <MenuTrigger>
              <Button variant="ghost" size="sm" icon={<MoreIcon />} aria-label={t.more({ text })} />
              <Menu
                onAction={(key) => {
                  rememberPosition(item.id);
                  if (key === "read") onMarkRead?.([item.id]);
                  if (key === "remove") onRemove?.(item.id);
                }}
              >
                {showMarkRead ? <MenuItem id="read">{t.markRead}</MenuItem> : null}
                {onRemove ? (
                  <MenuItem id="remove" tone="danger">
                    {t.remove}
                  </MenuItem>
                ) : null}
              </Menu>
            </MenuTrigger>
          ) : null}
        </div>
      ) : undefined;

    return (
      <GridListItem
        id={item.id}
        textValue={t.item({ text, time: timeText, isRead: Boolean(item.isRead), readable })}
        description={
          item.description || item.time ? (
            <>
              {item.description ? <span className="ui-notification-center__desc">{item.description}</span> : null}
              {item.time ? (
                <time className="ui-notification-center__time" dateTime={item.time.toISOString()}>
                  {timeText}
                </time>
              ) : null}
            </>
          ) : undefined
        }
        actions={actionsNode}
      >
        <span className="ui-notification-center__item-title" data-unread={readable && !item.isRead ? "" : undefined}>
          {item.title}
        </span>
      </GridListItem>
    );
  };

  return (
    <div ref={bodyRef} className="ui-notification-center__body">
      {withMarkAll && (segments || (readable && onMarkRead && unread.length > 0)) ? (
        <div className="ui-notification-center__header">
          {segments}
          {readable && onMarkRead && unread.length ? (
            <Button variant="ghost" size="sm" icon={<CheckIcon />} onPress={() => onMarkRead(unread.map((i) => i.id))}>
              {t.markAllRead}
            </Button>
          ) : null}
        </div>
      ) : (
        segments
      )}
      {groups ? (
        <GridList
          aria-label={listLabel}
          className="ui-notification-center__list"
          items={groups}
          onAction={(id) => {
            rememberPosition(String(id));
            onOpen?.(String(id));
          }}
          renderEmptyState={() => <div className="ui-notification-center__empty">{emptyText}</div>}
        >
          {(group) => (
            <GridListSection id={group.id} className="ui-notification-center__group">
              <GridListHeader className="ui-notification-center__group-header">{group.label}</GridListHeader>
              <Collection items={group.items}>{renderItem}</Collection>
            </GridListSection>
          )}
        </GridList>
      ) : (
        <GridList
          aria-label={listLabel}
          className="ui-notification-center__list"
          items={shown}
          onAction={(id) => {
            rememberPosition(String(id));
            onOpen?.(String(id));
          }}
          renderEmptyState={() => <div className="ui-notification-center__empty">{emptyText}</div>}
        >
          {renderItem}
        </GridList>
      )}
    </div>
  );
}
