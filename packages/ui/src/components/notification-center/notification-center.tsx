"use client";

import type { ReactNode } from "react";
import { useState } from "react";
import { DialogTrigger, Dialog as AriaDialog, Heading } from "react-aria-components";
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
 * 用于应用顶栏的消息通知入口及通知列表组件，支持未读计数、状态筛选与已读管理。
 *
 * @packageDocumentation
 * @category 反馈
 * @status 实验中
 */

export interface NotificationItem {
  /** 通知唯一标识。 */
  id: string;
  /** 通知标题，例如“调度员赵磊提到了你”。 */
  title: ReactNode;
  /** 补充摘要，例如消息正文节选或节点说明。 */
  description?: ReactNode;
  /** 通知触发时间，渲染为相对时间（如“5 分钟前”）或日期。 */
  time: Date;
  /** 是否已读。 */
  isRead?: boolean;
  /** 供读屏与无障碍名称使用的纯文本；当 `title` 不是纯字符串时必须提供。 */
  textValue?: string;
}

export interface NotificationCenterProps {
  /** 通知列表，按时间倒序排列（最新通知在前）。 */
  items: NotificationItem[];
  /** 点击通知项或按 `Enter` 打开时触发。 */
  onOpen?: (id: string) => void;
  /** 标为已读回调；传入后才会显示“全部标为已读”按钮及每条消息的“标为已读”菜单项。 */
  onMarkRead?: (ids: string[]) => void;
  /** 删除通知回调；传入后才会在每条消息的操作菜单中显示“删除”选项。 */
  onRemove?: (id: string) => void;
  /** 用于计算相对时间的基准时间；默认使用当前系统时间并随时间推移自动刷新，服务端渲染或测试时建议传入固定值。 */
  now?: Date;
}

/**
 * 顶栏通知中心组件，展示带未读数字角标的铃铛按钮，点击后在弹层对话框中提供“全部 / 未读”切换与消息管理列表。
 */
export function NotificationCenter({ items, onOpen, onMarkRead, onRemove, now }: NotificationCenterProps) {
  const t = useStrings(notificationCenterStrings);
  const unread = items.filter((i) => !i.isRead);

  return (
    <DialogTrigger>
      <Button
        variant="ghost"
        className="ui-notification-center__bell"
        icon={<BellIcon />}
        aria-label={t.bell({ unread: unread.length })}
      >
        {unread.length ? (
          <span className="ui-notification-center__count" aria-hidden="true">
            {/* 未读数变化时仅变化的数位滚动；超过 99 显示静态文本“99+” */}
            {unread.length > 99 ? "99+" : <AnimatedNumber value={unread.length} />}
          </span>
        ) : undefined}
      </Button>
      <Popover placement="bottom end" className="ui-notification-center__popover">
        <AriaDialog className="ui-notification-center" aria-label={t.title}>
          <div className="ui-notification-center__header">
            <Heading slot="title" className="ui-notification-center__title">
              {t.title}
            </Heading>
            {onMarkRead && unread.length ? (
              <Button variant="ghost" size="sm" icon={<CheckIcon />} onPress={() => onMarkRead(unread.map((i) => i.id))}>
                {t.markAllRead}
              </Button>
            ) : null}
          </div>
          <NotificationBody items={items} onOpen={onOpen} onMarkRead={onMarkRead} onRemove={onRemove} now={now} />
        </AriaDialog>
      </Popover>
    </DialogTrigger>
  );
}

export type NotificationListProps = NotificationCenterProps;

/**
 * 内联通知列表组件，适用于消息中心等页面正文区域，在列表上方提供“全部 / 未读”切换与“全部标为已读”操作。
 */
export function NotificationList(props: NotificationListProps) {
  return (
    <div className="ui-notification-list">
      <NotificationBody {...props} withMarkAll />
    </div>
  );
}

/** 通知中心弹层和通知列表共用的部分：“全部 / 未读”、可选的“全部标为已读”、GridList */
function NotificationBody({ items, onOpen, onMarkRead, onRemove, now, withMarkAll = false }: NotificationCenterProps & { withMarkAll?: boolean }) {
  const t = useStrings(notificationCenterStrings);
  const [filter, setFilter] = useState<"all" | "unread">("all");
  const relative = useRelativeTime({ now, times: items.map((i) => i.time) });
  const unread = items.filter((i) => !i.isRead);
  const shown = filter === "unread" ? unread : items;
  const segments = (
    <SegmentedControl aria-label={t.show} size="sm" selectedKey={filter} onSelectionChange={(k) => setFilter(k as typeof filter)}>
      <Segment id="all">{t.all}</Segment>
      <Segment id="unread">
        {t.unread}
        {unread.length ? ` ${unread.length}` : ""}
      </Segment>
    </SegmentedControl>
  );
  return (
    <>
      {withMarkAll ? (
        <div className="ui-notification-center__header">
          {segments}
          {onMarkRead && unread.length ? (
            <Button variant="ghost" size="sm" icon={<CheckIcon />} onPress={() => onMarkRead(unread.map((i) => i.id))}>
              {t.markAllRead}
            </Button>
          ) : null}
        </div>
      ) : (
        segments
      )}
      <GridList
        aria-label={filter === "unread" ? t.unreadList : t.allList}
        className="ui-notification-center__list"
        items={shown}
        onAction={(id) => onOpen?.(String(id))}
        renderEmptyState={() => <div className="ui-notification-center__empty">{filter === "unread" ? t.emptyUnread : t.empty}</div>}
      >
        {(item) => {
          const text = item.textValue ?? (typeof item.title === "string" ? item.title : "");
          return (
            <GridListItem
              id={item.id}
              textValue={t.item({ text, time: relative(item.time), isRead: Boolean(item.isRead) })}
              description={
                <>
                  {item.description ? <span className="ui-notification-center__desc">{item.description}</span> : null}
                  <time className="ui-notification-center__time" dateTime={item.time.toISOString()}>
                    {relative(item.time)}
                  </time>
                </>
              }
              actions={
                onMarkRead || onRemove ? (
                  <MenuTrigger>
                    <Button variant="ghost" size="sm" icon={<MoreIcon />} aria-label={t.more({ text })} />
                    <Menu
                      onAction={(key) => {
                        if (key === "read") onMarkRead?.([item.id]);
                        if (key === "remove") onRemove?.(item.id);
                      }}
                    >
                      {onMarkRead && !item.isRead ? <MenuItem id="read">{t.markRead}</MenuItem> : null}
                      {onRemove ? (
                        <MenuItem id="remove" tone="danger">
                          {t.remove}
                        </MenuItem>
                      ) : null}
                    </Menu>
                  </MenuTrigger>
                ) : undefined
              }
            >
              <span className="ui-notification-center__item-title" data-unread={item.isRead ? undefined : ""}>
                {item.title}
              </span>
            </GridListItem>
          );
        }}
      </GridList>
    </>
  );
}
