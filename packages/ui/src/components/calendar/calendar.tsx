"use client";

import { today } from "@internationalized/date";
import type { ReactNode, Ref } from "react";
import { useContext, useId, useLayoutEffect, useRef } from "react";
import { useDateFormatter, useIsSSR, VisuallyHidden } from "react-aria";
import type {
  CalendarProps as AriaCalendarProps,
  DateValue,
  RangeCalendarProps as AriaRangeCalendarProps,
} from "react-aria-components";
import {
  Calendar as AriaCalendar,
  CalendarCell,
  CalendarGrid,
  CalendarGridBody,
  CalendarGridHeader,
  CalendarHeaderCell,
  CalendarHeading,
  CalendarStateContext,
  RangeCalendar as AriaRangeCalendar,
  RangeCalendarStateContext,
  Text,
} from "react-aria-components";
import { useStrings } from "../../lib/i18n";
import { ChevronLeftIcon, ChevronRightIcon } from "../../lib/icons";
import { Button } from "../button/button";
import { lunarDate, solarTerm } from "../../lib/lunar";
import { calendarStrings } from "./calendar.strings";
import "./calendar.css";

/**
 * 在页面中直接展示月历，用于选择单个日期（`Calendar`）或日期区间（`RangeCalendar`）。
 * 日期值使用 `@internationalized/date` 提供的 `CalendarDate`，避免时区与夏令时偏差。
 *
 * @packageDocumentation
 * @category 表单
 * @status 实验中
 */

export interface CalendarHoliday {
  /** 日期字符串，例如 `"2026-10-01"`。 */
  date: string;
  /** `off` 表示放假（角标显示“休”），`work` 表示调休上班（角标显示“班”）。 */
  type: "off" | "work";
  /** 节日名称，例如“国庆节”。传入后会显示在日期下方，优先级高于农历和节气。 */
  name?: string;
}

interface SharedProps {
  /** 是否在日期下方显示农历（初一显示月份）和节气，按北京时间计算且文案固定为中文。 */
  showLunar?: boolean;
  /** 法定节假日与调休安排，由业务按年度数据传入。 */
  holidays?: CalendarHoliday[];
  /**
   * 同时展示的月份数量，日期区间选择常设为 2。
   * @default 1
   */
  visibleMonths?: 1 | 2;
  /** 校验失败时显示在日历下方的错误信息（需配合 `isInvalid` 使用）。 */
  errorMessage?: ReactNode;
  /** 指向日历根元素。 */
  ref?: Ref<HTMLDivElement>;
}

export interface CalendarProps<T extends DateValue> extends Omit<AriaCalendarProps<T>, "children" | "visibleDuration" | "className">, SharedProps {
  /** 自定义根元素类名。 */
  className?: string;
  /**
   * 是否在日历底部显示“今天”按钮，点击后跳转并选中当天；若当天不可选则自动禁用。
   * @default false
   */
  showToday?: boolean;
}

export interface RangeCalendarProps<T extends DateValue>
  extends Omit<AriaRangeCalendarProps<T>, "children" | "visibleDuration" | "className">,
    SharedProps {
  /** 是否在底部显示已选天数（例如“共 7 天”），选择过程中会随光标移动实时变化。 */
  showDuration?: boolean;
  /** 自定义根元素类名。 */
  className?: string;
}

/**
 * 多个月的月历在服务端渲染和水合期间先占个位置，水合后才渲染真正的月历。
 * React Aria 给月历写了一个读屏用的标题（名称 + 可见范围），多个月时可见范围用 Intl 的 formatRange 写成"2026年11 至 12月"；
 * Node 和浏览器的 ICU 数据写法不同（Node 写"2026/11 – 2026/12"），服务端渲染出来对不上，React 会报水合错误并整棵重新渲染。
 * 只有页面里直接放的多月月历受影响：弹层里的（DateRangePicker）本来就不在服务端渲染
 */
function CalendarPlaceholder({ visibleMonths, className }: { visibleMonths: number; className?: string }) {
  // 和真的月历一样的排列（窄的时候几个月会换行），每个月按 6 行占位：水合后大小基本不变
  return (
    <div className={className ? `ui-calendar ${className}` : "ui-calendar"} data-placeholder="" aria-hidden="true">
      <div className="ui-calendar__header" />
      <div className="ui-calendar__months">
        {Array.from({ length: visibleMonths }, (_, i) => (
          <div key={i} className="ui-calendar__month" />
        ))}
      </div>
    </div>
  );
}

/** 多个月时每个月上方的标题（“2026年12月”）。读屏从格子本身的名称得到月份，此处仅作视觉展示 */
function MonthCaption({ offset }: { offset: number }) {
  const single = useContext(CalendarStateContext);
  const range = useContext(RangeCalendarStateContext);
  const state = single ?? range;
  const formatter = useDateFormatter({ year: "numeric", month: "long", timeZone: state?.timeZone });
  if (!state) return null;
  const month = state.visibleRange.start.add({ months: offset });
  return (
    <div className="ui-calendar__caption" aria-hidden="true">
      {formatter.format(month.toDate(state.timeZone))}
    </div>
  );
}

/** 标题 + 翻页按钮 + 若干个月的格子。按钮的读屏名称由 React Aria 按语言提供。 */
/** "今天"：跳到并选中今天（时区跟随日历） */
function TodayButton() {
  const t = useStrings(calendarStrings);
  const state = useContext(CalendarStateContext);
  if (!state) return null;
  const now = today(state.timeZone);
  return (
    <Button
      // 不用 Calendar 给翻页按钮准备的 slot（previous / next）
      slot={null}
      variant="ghost"
      size="sm"
      isDisabled={state.isDisabled || state.isReadOnly || state.isInvalid(now) || state.isCellUnavailable(now)}
      onPress={() => {
        state.setFocusedDate(now);
        state.selectDate(now);
      }}
    >
      {t.today}
    </Button>
  );
}

function CalendarBody({ visibleMonths = 1, errorMessage, footer, showLunar, holidays }: SharedProps & { footer?: ReactNode }) {
  const t = useStrings(calendarStrings);
  const isMulti = visibleMonths > 1;
  const byDate = new Map((holidays ?? []).map((h) => [h.date, h]));
  return (
    <>
      <header className="ui-calendar__header">
        {/* 多个月时标题写在每个月上方；React Aria 的标题保留给读屏（翻页时播报） */}
        {isMulti ? (
          <VisuallyHidden>
            <CalendarHeading />
          </VisuallyHidden>
        ) : (
          <CalendarHeading className="ui-calendar__heading" />
        )}
        <div className="ui-calendar__nav">
          <Button slot="previous" variant="ghost" size="sm" icon={<ChevronLeftIcon />} />
          <Button slot="next" variant="ghost" size="sm" icon={<ChevronRightIcon />} />
        </div>
      </header>
      <div className="ui-calendar__months">
        {Array.from({ length: visibleMonths }, (_, i) => (
          <div key={i} className="ui-calendar__month">
            {isMulti ? <MonthCaption offset={i} /> : null}
            <CalendarGrid offset={i ? { months: i } : undefined} className="ui-calendar__grid">
              <CalendarGridHeader>
                {(day) => <CalendarHeaderCell className="ui-calendar__weekday">{day}</CalendarHeaderCell>}
              </CalendarGridHeader>
              <CalendarGridBody>
                {(date) => {
                  const holiday = byDate.get(date.toString());
                  if (!showLunar && !holiday) return <CalendarCell date={date} className="ui-calendar__cell" />;
                  // 日期下面的一行小字：节日名 > 节气 > 农历（初一写月份）
                  const lunar = showLunar ? lunarDate(date.year, date.month, date.day) : undefined;
                  const term = showLunar ? solarTerm(date.year, date.month, date.day) : undefined;
                  const note = holiday?.name ?? term ?? (lunar ? (lunar.day === 1 ? lunar.month : lunar.dayName) : undefined);
                  return (
                    <CalendarCell date={date} className="ui-calendar__cell" data-holiday={holiday?.type}>
                      {({ formattedDate }) => (
                        <>
                          <span className="ui-calendar__day">{formattedDate}</span>
                          {note ? (
                            <span className="ui-calendar__note" data-kind={holiday?.name ? "holiday" : term ? "term" : undefined} aria-hidden="true">
                              {note}
                            </span>
                          ) : null}
                          {holiday ? (
                            <span className="ui-calendar__tag" data-type={holiday.type} aria-hidden="true">
                              {holiday.type === "off" ? t.off : t.work}
                            </span>
                          ) : null}
                          <CellDescription
                            text={[
                              holiday?.name,
                              holiday ? (holiday.type === "off" ? t.offFull : t.workFull) : undefined,
                              term,
                              lunar ? t.lunar({ month: lunar.month, day: lunar.dayName }) : undefined,
                            ]
                              .filter(Boolean)
                              .join(t.sep)}
                          />
                        </>
                      )}
                    </CalendarCell>
                  );
                }}
              </CalendarGridBody>
            </CalendarGrid>
          </div>
        ))}
      </div>
      {errorMessage ? (
        <Text slot="errorMessage" className="ui-field-error">
          {errorMessage}
        </Text>
      ) : null}
      {footer ? <footer className="ui-calendar__footer">{footer}</footer> : null}
    </>
  );
}

/**
 * 格子的补充说明（节日、放假 / 调休、节气、农历），读屏在日期之后读出。
 * React Aria 的格子用 aria-label 写日期，里面的文字读屏不读，也不转发 aria-describedby：渲染后自己挂到格子上
 */
function CellDescription({ text }: { text: string }) {
  const id = useId();
  const ref = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    const cell = ref.current?.closest('[role="button"]');
    if (!cell || !text) return;
    cell.setAttribute("aria-describedby", id);
    return () => cell.removeAttribute("aria-describedby");
  }, [id, text]);
  if (!text) return null;
  return (
    <span ref={ref} id={id} hidden>
      {text}
    </span>
  );
}

/**
 * 单日选择月历，基于 React Aria `Calendar` 封装。支持方向键按天或按周移动、`PageUp`/`PageDown` 翻月以及 `Home`/`End` 跳至本周首尾，星期起始与格式跟随 `UIProvider` 语言设置。
 *
 * @promote value, defaultValue, onChange, minValue, maxValue, isDateUnavailable, isDisabled, isReadOnly, isInvalid, firstDayOfWeek
 */
export function Calendar<T extends DateValue>({ visibleMonths = 1, errorMessage, showToday = false, showLunar = false, holidays, className, ...props }: CalendarProps<T>) {
  const isSSR = useIsSSR();
  if (isSSR && visibleMonths > 1) return <CalendarPlaceholder visibleMonths={visibleMonths} className={className} />;
  return (
    <AriaCalendar
      {...props}
      visibleDuration={{ months: visibleMonths }}
      className={className ? `ui-calendar ${className}` : "ui-calendar"}
      data-lunar={showLunar || holidays?.length ? "" : undefined}
    >
      <CalendarBody visibleMonths={visibleMonths} errorMessage={errorMessage} showLunar={showLunar} holidays={holidays} footer={showToday ? <TodayButton /> : null} />
    </AriaCalendar>
  );
}

/**
 * 日期区间选择月历，先后选择开始与结束日期即可形成连续的区间高亮，配合 `visibleMonths={2}` 可并排展示两个月。
 *
 * @promote value, defaultValue, onChange, minValue, maxValue, isDateUnavailable, allowsNonContiguousRanges, isDisabled, isInvalid
 */
export function RangeCalendar<T extends DateValue>({ visibleMonths = 1, errorMessage, showDuration = false, showLunar = false, holidays, className, ...props }: RangeCalendarProps<T>) {
  const isSSR = useIsSSR();
  if (isSSR && visibleMonths > 1) return <CalendarPlaceholder visibleMonths={visibleMonths} className={className} />;
  return (
    <AriaRangeCalendar
      {...props}
      visibleDuration={{ months: visibleMonths }}
      className={className ? `ui-calendar ${className}` : "ui-calendar"}
      data-range=""
      data-lunar={showLunar || holidays?.length ? "" : undefined}
    >
      <CalendarBody visibleMonths={visibleMonths} errorMessage={errorMessage} showLunar={showLunar} holidays={holidays} footer={showDuration ? <RangeDuration /> : null} />
    </AriaRangeCalendar>
  );
}

/**
 * 选了多少天（含首尾两天）。选的过程中 highlightedRange 是"开始日 → 当前移动到的日期"，跟着变；
 * 还没选时提示先选开始日期。不用 aria-live：移动时每一格都播报太吵，选完后读屏会读出选中的区间
 */
function RangeDuration() {
  const t = useStrings(calendarStrings);
  const state = useContext(RangeCalendarStateContext);
  const range = state?.highlightedRange;
  const days = range ? range.end.compare(range.start) + 1 : 0;
  return (
    <span className="ui-calendar__duration" data-empty={days ? undefined : ""}>
      {days ? t.days({ days }) : state?.anchorDate ? t.pickEnd : t.pickStart}
    </span>
  );
}
