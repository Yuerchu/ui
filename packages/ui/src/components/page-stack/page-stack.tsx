"use client";

import type { Key, ReactNode, Ref, RefObject } from "react";
import { createContext, createRef, useContext, useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { mergeRefs, useFocusRing } from "react-aria";
import { useStrings } from "../../lib/i18n";
import { ChevronLeftIcon } from "../../lib/icons";
import { Button } from "../button/button";
import { useConfirm } from "../dialog/dialog";
import { ScrollArea } from "../scroll-area/scroll-area";
import { pageStackStrings } from "./page-stack.strings";
import "./page-stack.css";

/**
 * 用于局部面板内的层级页面导航，打开子页时保留父页实例与草稿，返回时自动恢复滚动位置和入口焦点；主从布局在宽容器中同时展示根列表与当前详情。
 * 默认不碰浏览器历史；设置面板、抽屉这类只有一个滚动条的界面可以让外层容器滚动（`scroller="host"`），手机、Tauri 和 PWA 里需要后退按钮和返回手势逐层返回时打开 `history`。
 *
 * @packageDocumentation
 * @category 导航
 * @status 实验中
 */

export interface PageStackNavigation<R> {
  /** 当前页面已打开的直接子页数据，无子页时为 null，主从布局中可用于标记当前选中项。 */
  child: R | null;
  /** 从当前页压入下一层子页。传入触发元素便于返回时精确恢复焦点；未发生跳转或用户取消离开确认时返回 false。 */
  push: (next: R, trigger?: Element | null) => Promise<boolean>;
  /** 返回上一层，仅对非根栈顶页面生效；用户取消、页面已卸载或未发生移动时返回 false。 */
  pop: () => Promise<boolean>;
}

export interface PageStackProps<R> {
  /** 初始根页路由数据，仅在首次挂载时读取；切换整个工作区时请更换组件的 React key。 */
  initialPage: R;
  /** 返回路由的稳定业务标识，用于在宽屏主从布局中识别重复选中的同一分支。 */
  getKey: (route: R) => Key;
  /** 返回页面标题，同时用于返回按钮文案与滚动区域的无障碍名称。 */
  getHeading: (route: R) => string;
  /** 按当前路由渲染页面内容。参数 nav 仅绑定当前页面帧，不要缓存到外部全局状态。 */
  renderPage: (route: R, nav: PageStackNavigation<R>) => ReactNode;
  /**
   * 布局方式。stack 每次仅显示一页；master-detail 在容器宽度达到 720px 时并排保留左侧根列表。
   * @default "stack"
   */
  layout?: "stack" | "master-detail";
  /**
   * 滚动容器。`"layer"` 每页自带一个滚动区，只保存和恢复面板内部的滚动位置；`"host"` 每页不再带滚动区，由外层已经存在的滚动容器滚动
   * （整个设置面板、抽屉只有一个滚动条），压栈和返回时库照样保存、恢复它的滚动位置：进入新一层从顶部开始，返回时回到离开时的位置。
   * 主从布局并排显示时，外层的滚动只属于当前最深的那一页。
   * @default "layer"
   */
  scroller?: "layer" | "host";
  /**
   * `scroller="host"` 时返回外层滚动元素。不传则取离组件最近的可滚动祖先（`overflow` 为 auto 或 scroll），没有就用页面本身的滚动元素。
   */
  getScrollElement?: () => HTMLElement | null;
  /**
   * 是否把层级写进浏览器历史，让后退按钮和手机的返回手势逐层返回，而不是直接离开整个页面。
   * 每压一层写一条同地址的历史记录（带上当前的 `history.state`，不影响路由库），后退等价于返回上一层；
   * 即将离开的页面有未保存修改并且用户选择继续编辑时，被后退消耗掉的那条记录会补回去，下一次后退仍然逐层生效。
   * 不支持“前进”：前进到已经关掉的层会被退回来。运行时切换这个属性不会清理已经写入的记录。
   * @default false
   */
  history?: boolean;
  /** 单页内容区域的最大高度（例如 320 或 "60dvh"），仅管理面板内部滚动而不接管整页滚动；`scroller="host"` 时不生效。 */
  maxHeight?: number | string;
  /** 宽屏主从布局下尚未选择详情项时，在右栏显示的空状态提示。 */
  emptyDetail?: ReactNode;
  /**
   * 页面标题的语义层级。主从布局可能同时出现两个标题，默认使用 h2 以适应嵌入场景。
   * @default 2
   */
  headingLevel?: 1 | 2 | 3 | 4;
  /** 根元素附加类名。 */
  className?: string;
  /** 指向导航栈根元素的引用。 */
  ref?: Ref<HTMLDivElement>;
}

const DirtySources = createContext<Set<string> | null>(null);

/** 在 renderPage 渲染的表单组件内注册未保存状态，各表单独立登记，仅当所在页面即将被移除时统一触发一次离开确认。 */
export function usePageStackDirty(isDirty: boolean) {
  const sources = useContext(DirtySources);
  const id = useId();
  useLayoutEffect(() => {
    if (!sources || !isDirty) return;
    sources.add(id);
    return () => { sources.delete(id); };
  }, [sources, id, isDirty]);
  if (sources === null) throw new Error("usePageStackDirty must be used inside a PageStack page");
}

interface Frame<R> {
  id: number;
  route: R;
  opener: HTMLElement | null;
  scrollTop: number;
  dirty: Set<string>;
  host: RefObject<HTMLElement | null>;
  heading: RefObject<HTMLHeadingElement | null>;
  scroll: RefObject<HTMLDivElement | null>;
}

function makeFrame<R>(id: number, route: R, opener: HTMLElement | null): Frame<R> {
  return {
    id, route, opener, scrollTop: 0, dirty: new Set(), host: createRef(), heading: createRef(), scroll: createRef(),
  };
}

/** `to` 是返回之后栈里剩几层；不写就是返回一层。 */
type Move<R> = { kind: "push"; route: R; trigger?: Element | null } | { kind: "pop"; to?: number };
interface FocusRequest<R> {
  frame: Frame<R>;
  target: HTMLElement | null;
  restoreScroll: boolean;
  /** 仅在改变宽窄时用：若用户已转去别处，不再迁移焦点。 */
  previous?: Element;
}

/** 写进 history.state 的标记：哪个 PageStack 的第几层。 */
const HISTORY_KEY = "__uiPageStack";

/** 离组件最近的可滚动祖先；没有就用页面本身的滚动元素。 */
function nearestScroller(from: HTMLElement | null): HTMLElement | null {
  for (let el = from?.parentElement; el; el = el.parentElement) {
    const overflow = el.ownerDocument.defaultView?.getComputedStyle(el).overflowY;
    if (overflow === "auto" || overflow === "scroll" || overflow === "overlay") return el;
  }
  return (from?.ownerDocument.scrollingElement as HTMLElement | null) ?? null;
}

/** 面板内层级导航容器，后台覆盖页面保留原有 React 实例，仅在页面弹出栈时卸载。 */
export function PageStack<R>({
  initialPage, getKey, getHeading, renderPage, layout = "stack", scroller = "layer", getScrollElement, history: withHistory = false,
  maxHeight, emptyDetail, headingLevel = 2, className, ref,
}: PageStackProps<R>) {
  const t = useStrings(pageStackStrings);
  const [confirm, dialog] = useConfirm();
  const [frames, setFrames] = useState(() => [makeFrame(0, initialPage, null)]);
  const live = useRef(frames);
  const nextId = useRef(1);
  const busy = useRef(false);
  const mounted = useRef(false);
  const container = useRef<HTMLDivElement>(null);
  const empty = useRef<HTMLDivElement>(null);
  const [wide, setWide] = useState(false);
  const split = useRef(false);
  const focus = useRef<FocusRequest<R> | null>(null);
  const instance = useId();
  /** 浏览器当前这条记录是这个栈的第几层（0 是组件挂载时的那条）。 */
  const browserDepth = useRef(0);

  const hostScroller = () => (getScrollElement ? getScrollElement() : nearestScroller(container.current));
  const readScroll = (frame: Frame<R>) => (scroller === "host" ? hostScroller()?.scrollTop : frame.scroll.current?.scrollTop) ?? frame.scrollTop;
  const writeScroll = (frame: Frame<R>, top: number) => {
    const el = scroller === "host" ? hostScroller() : frame.scroll.current;
    if (el) el.scrollTop = top;
  };

  useLayoutEffect(() => {
    mounted.current = true;
    return () => { mounted.current = false; };
  }, []);

  useLayoutEffect(() => {
    const el = container.current;
    if (!el) return;
    const measure = (width: number) => {
      const next = layout === "master-detail" && width >= 720;
      if (split.current === next) return;
      const root = live.current[0]!;
      const top = live.current.at(-1)!;
      if (!next) {
        const disappearing = root === top ? empty.current : root.host.current;
        const active = el.ownerDocument.activeElement;
        // 外层滚动属于最深的那一页，不是根页：根页的位置不在这里记
        if (root !== top && scroller === "layer") root.scrollTop = root.scroll.current?.scrollTop ?? root.scrollTop;
        if (active && disappearing?.contains(active)) {
          focus.current ??= { frame: top, target: null, restoreScroll: false, previous: active };
        }
      }
      split.current = next;
      setWide(next);
    };
    measure(el.clientWidth);
    const observer = new ResizeObserver(([entry]) => { if (entry) measure(entry.contentRect.width); });
    observer.observe(el);
    return () => observer.disconnect();
  }, [layout, scroller]);

  useLayoutEffect(() => {
    const request = focus.current;
    focus.current = null;
    if (!request) return;
    const { frame, target, restoreScroll, previous } = request;
    const host = frame.host.current;
    if (!host || host.hidden) return;
    const doc = host.ownerDocument;
    if (previous && doc.activeElement !== previous && doc.activeElement !== doc.body) return;
    if (restoreScroll) writeScroll(frame, frame.scrollTop);
    if (target && host.contains(target) && !target.closest('[hidden], [inert], :disabled, [aria-disabled="true"]')) {
      target.focus({ preventScroll: true });
      if (doc.activeElement === target) return;
    }
    frame.heading.current?.focus({ preventScroll: true });
  }, [frames, wide]);

  /** 让浏览器历史里属于这个栈的记录数和栈的深度一致：少了就补，多了就退回去。自己引起的 popstate 落地时两边已经一致，什么也不会做。 */
  const reconcile = (depth: number) => {
    if (!withHistory) return;
    const h = window.history;
    while (browserDepth.current < depth) {
      browserDepth.current += 1;
      // 带上现有的 state，路由库放在里面的东西不丢
      h.pushState({ ...(h.state ?? {}), [HISTORY_KEY]: { id: instance, depth: browserDepth.current } }, "");
    }
    if (browserDepth.current > depth) {
      const delta = depth - browserDepth.current;
      browserDepth.current = depth;
      h.go(delta);
    }
  };

  const move = async (source: Frame<R>, change: Move<R>): Promise<boolean> => {
    const index = frames.indexOf(source);
    const atTop = index === frames.length - 1;
    const valid = () => mounted.current && live.current === frames && (atTop || (index === 0 && split.current));
    if (!valid() || busy.current || index < 0) return false;
    if (change.kind === "pop" && (index === 0 || !atTop)) return false;
    if (change.kind === "pop" && change.to !== undefined && (change.to < 1 || change.to >= frames.length)) return false;
    if (change.kind === "push" && !atTop && getKey(frames[index + 1]!.route) === getKey(change.route)) return false;

    // 在打开确认框前记下入口，不能把对话框里的“放弃修改”当作返回目标。
    const element = change.kind === "push" ? change.trigger ?? source.host.current?.ownerDocument.activeElement : null;
    const opener = element instanceof HTMLElement && source.host.current?.contains(element) ? element : null;
    const keep = change.kind === "pop" ? (change.to ?? index) : index + 1;
    busy.current = true;
    try {
      if (frames.slice(keep).some((frame) => frame.dirty.size > 0)) {
        const ok = await confirm({ heading: t.discardHeading, description: t.discardDescription,
          confirmLabel: t.discard, cancelLabel: t.keepEditing, tone: "danger" });
        if (!ok || !valid()) return false;
      }
      const next = frames.slice(0, keep);
      if (change.kind === "push") {
        // 层内滚动记在发起的那页上；外层滚动只属于当前最深的页，记在它上面
        const outgoing = scroller === "host" ? frames.at(-1)! : source;
        outgoing.scrollTop = readScroll(outgoing);
        next.push(makeFrame(nextId.current++, change.route, opener));
      }
      focus.current = {
        frame: next.at(-1)!, target: change.kind === "pop" ? frames[keep]!.opener : null, restoreScroll: true,
      };
      live.current = next;
      setFrames(next);
      // 用户用后退触发的返回，浏览器已经在目标那一层，这里是空操作
      reconcile(next.length - 1);
      return true;
    } finally {
      busy.current = false;
    }
  };

  // 回调里要读到最新的 move（它闭包着最新一次渲染的 frames）
  const latestMove = useRef(move);
  useLayoutEffect(() => {
    latestMove.current = move;
  });

  useEffect(() => {
    if (!withHistory) return;
    const onPopState = (event: PopStateEvent) => {
      const mark = event.state?.[HISTORY_KEY];
      const depth: number = mark && mark.id === instance ? mark.depth : 0;
      browserDepth.current = depth;
      void (async () => {
        const stack = live.current;
        // 用户后退（可能一次退了好几层）：栈跟着退到同一层
        if (stack.length - 1 > depth) await latestMove.current(stack.at(-1)!, { kind: "pop", to: depth + 1 });
        // 没退成（用户选了继续编辑、正忙）把记录补回去；前进到了已经关掉的层则退回来
        reconcile(live.current.length - 1);
      })();
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, [withHistory, instance]);

  useEffect(() => {
    if (!withHistory) return;
    return () => {
      // 栈被拆掉（比如换了 key）时，把自己写的记录退掉；当前记录不是自己的说明路由已经去了别处，不能退
      const mark = window.history.state?.[HISTORY_KEY];
      if (browserDepth.current > 0 && mark && mark.id === instance) window.history.go(-browserDepth.current);
    };
  }, [withHistory, instance]);

  return (
    <div ref={mergeRefs(container, ref ?? null)} className={className ? `ui-page-stack ${className}` : "ui-page-stack"}
      data-layout={layout} data-wide={wide || null}>
      {frames.map((frame, index) => (
        <StackPage key={frame.id} frame={frame} visible={index === frames.length - 1 || (wide && index === 0)}
          heading={getHeading(frame.route)} parentHeading={index === 0 ? null : getHeading(frames[index - 1]!.route)}
          headingLevel={headingLevel} scroller={scroller} maxHeight={maxHeight}
          onBack={() => void move(frame, { kind: "pop" })}>
          {renderPage(frame.route, {
            child: frames[index + 1]?.route ?? null,
            push: (route, trigger) => move(frame, { kind: "push", route, trigger }),
            pop: () => move(frame, { kind: "pop" }),
          })}
        </StackPage>
      ))}
      {wide && frames.length === 1 ? (
        <div className="ui-page-stack__empty" ref={empty}>{emptyDetail ?? t.empty}</div>
      ) : null}
      {dialog}
    </div>
  );
}

interface StackPageProps<R> {
  frame: Frame<R>;
  visible: boolean;
  heading: string;
  parentHeading: string | null;
  headingLevel: 1 | 2 | 3 | 4;
  scroller: "layer" | "host";
  maxHeight?: number | string;
  onBack: () => void;
  children: ReactNode;
}

function StackPage<R>({
  frame, visible, heading, parentHeading, headingLevel, scroller, maxHeight, onBack, children,
}: StackPageProps<R>) {
  const t = useStrings(pageStackStrings);
  const { focusProps, isFocusVisible } = useFocusRing();
  const id = useId();
  const Heading = `h${headingLevel}` as "h2";
  useLayoutEffect(() => {
    if (visible && frame.scroll.current) frame.scroll.current.scrollTop = frame.scrollTop;
  }, [visible, frame]);
  return (
    <section ref={frame.host} aria-labelledby={id} className="ui-page-stack__page" hidden={!visible} inert={!visible}>
      <div className="ui-page-stack__header">
        {parentHeading !== null ? (
          <Button variant="ghost" size="sm" icon={<ChevronLeftIcon />} aria-label={t.backTo({ heading: parentHeading })}
            onPress={onBack}>{t.back}</Button>
        ) : null}
        <Heading {...focusProps} ref={frame.heading} id={id} tabIndex={-1}
          className="ui-page-stack__heading" data-focus-visible={isFocusVisible || null}>
          {heading}
        </Heading>
      </div>
      {scroller === "host" ? (
        <div className="ui-page-stack__scroll">
          <DirtySources.Provider value={frame.dirty}>{children}</DirtySources.Provider>
        </div>
      ) : (
        <ScrollArea ref={frame.scroll} className="ui-page-stack__scroll" aria-label={t.content({ heading })}
          maxHeight={maxHeight}>
          <DirtySources.Provider value={frame.dirty}>{children}</DirtySources.Provider>
        </ScrollArea>
      )}
    </section>
  );
}
