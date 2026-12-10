import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { createRef, StrictMode, useState } from "react";
import { hydrateRoot, type Root } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { UNSAFE_PortalProvider } from "react-aria";
import { I18nProvider } from "react-aria-components";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Button } from "../src/components/button/button";
import { useConfirm } from "../src/components/dialog/dialog";
import { NotificationCard, NotificationStack } from "../src/components/notification-stack/notification-stack";
import { clearToasts, toast, ToastRegion } from "../src/components/toast/toast";
import { announcements, resetAnnouncements } from "./announcer";

const region = (name = "待处理通知") => screen.getByRole("region", { name });
const card = (id: string) => screen.getByRole("article", { name: id });
const fromPage = () => screen.getByRole("button", { name: "正文" });
function Request({ id }: { id: string }) {
  const [views, setViews] = useState(0);
  return <NotificationCard heading={id} description={<p>详情 {views}</p>}
    actions={<Button onPress={() => setViews((n) => n + 1)}>查看</Button>} />;
}
function view(ids: string[], locale = "zh-CN") {
  return <I18nProvider locale={locale}><button type="button">正文</button><NotificationStack>
    {ids.map((id) => <Request key={id} id={id} />)}
  </NotificationStack></I18nProvider>;
}
afterEach(() => { act(() => clearToasts()); cleanup(); resetAnnouncements(); });

describe("NotificationStack", () => {
  it("由应用决定是否移除，多个动作和自定义忽略互不代替；正文可以是块级内容", () => {
    const inspect = vi.fn(), allow = vi.fn(), ignore = vi.fn();
    const stackRef = createRef<HTMLDivElement>();
    const cardRef = createRef<HTMLElement>();
    render(<NotificationStack ref={stackRef} aria-label="审批请求" className="requests">
      {false}
      <NotificationCard key="deploy" ref={cardRef} heading={<span>发布申请</span>} headingLevel={2}
        description={<div><p>目标环境</p><ul><li>预览站</li></ul></div>}
        onDismiss={ignore} dismissLabel="只从这里忽略"
        actions={<><Button onPress={inspect}>查看</Button><Button onPress={allow}>允许</Button></>} />
    </NotificationStack>);
    const article = card("发布申请");
    expect(cardRef.current).toBe(article);
    expect(stackRef.current).toBe(region("审批请求"));
    expect(stackRef.current?.classList.contains("requests")).toBe(true);
    expect(within(article).getByRole("heading", { level: 2 }).textContent).toBe("发布申请");
    expect(within(article).getByRole("listitem").closest("p")).toBeNull();
    fireEvent.click(within(article).getByRole("button", { name: "查看" }));
    fireEvent.click(within(article).getByRole("button", { name: "只从这里忽略" }));
    fireEvent.keyDown(article, { key: "Escape" });
    expect(inspect).toHaveBeenCalledTimes(1);
    expect(ignore).toHaveBeenCalledTimes(1);
    expect(allow).not.toHaveBeenCalled();
    expect(card("发布申请")).toBe(article);
  });

  it("初始历史、同 key 重排或语言切换不播报；每批新 key 只读一次，包括同数量替换", () => {
    const ui = render(<StrictMode>{view(["甲"])}</StrictMode>);
    expect(announcements()).toEqual([]);
    ui.rerender(<StrictMode>{view(["甲", "乙", "丙"])}</StrictMode>);
    ui.rerender(<StrictMode>{view(["丙", "乙", "甲"])}</StrictMode>);
    ui.rerender(<StrictMode>{view(["丙", "乙", "甲"], "en-US")}</StrictMode>);
    expect(region("Pending notifications")).toBeTruthy();
    ui.rerender(<StrictMode>{view(["丙", "乙", "丁"], "en-US")}</StrictMode>);
    expect(announcements()).toEqual(["新增 2 条待处理通知", "1 new pending notification"]);
    expect(screen.queryByRole("button", { name: "Dismiss notification" })).toBeNull();
  });

  it("按 key 保留业务组件的状态和焦点；删除先到旧序下一卡、再到上一卡、最后还给入口", () => {
    const ui = render(view([]));
    const outside = fromPage();
    act(() => outside.focus());
    ui.rerender(view(["甲", "乙", "丙"]));
    expect(document.activeElement).toBe(outside);
    fireEvent.keyDown(outside, { key: "F6" });
    expect(document.activeElement).toBe(region());
    const middle = card("乙");
    const inspect = within(middle).getByRole("button", { name: "查看" });
    act(() => inspect.focus());
    fireEvent.click(inspect);
    ui.rerender(view(["丙", "乙", "甲"]));
    expect(card("乙")).toBe(middle);
    expect(middle.textContent).toContain("详情 1");
    expect(document.activeElement).toBe(inspect);
    ui.rerender(view(["丙", "甲"]));
    expect(document.activeElement).toBe(card("甲"));
    expect(middle.closest("[data-exiting]")?.hasAttribute("inert")).toBe(true);
    expect(screen.queryByRole("article", { name: "乙" })).toBeNull();
    ui.rerender(view(["丙"]));
    expect(document.activeElement).toBe(card("丙"));
    ui.rerender(view([]));
    expect(document.activeElement).toBe(outside);
    expect(screen.queryByRole("region", { name: "待处理通知" })).toBeNull();
  });

  it("操作已聚焦另一处时移除卡片，不抢走外部焦点", () => {
    function Demo() {
      const [present, setPresent] = useState(true);
      const external = createRef<HTMLButtonElement>();
      return <><button type="button">原入口</button><button type="button" ref={external}>详情</button>
        <NotificationStack>{present && <NotificationCard key="a" heading="请求" actions={
          <Button onPress={() => { external.current?.focus(); setPresent(false); }}>转到详情</Button>
        } />}</NotificationStack></>;
    }
    render(<Demo />);
    const entry = screen.getByRole("button", { name: "原入口" });
    act(() => entry.focus());
    fireEvent.keyDown(entry, { key: "F6" });
    const go = screen.getByRole("button", { name: "转到详情" });
    act(() => go.focus());
    fireEvent.click(go);
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "详情" }));
  });

  it("空栈不占 F6 目的地，退出中重新加入同一 key 会保留区域", async () => {
    const ui = render(view([]));
    expect(document.querySelector(".ui-notification-dock")).toBeNull();
    const outside = fromPage();
    act(() => outside.focus());
    expect(fireEvent.keyDown(outside, { key: "F6" })).toBe(true);
    ui.rerender(view(["甲"]));
    ui.rerender(view([]));
    expect(fireEvent.keyDown(outside, { key: "F6" })).toBe(true);
    ui.rerender(view(["甲"]));
    expect(card("甲").closest("[inert]")).toBeNull();
    fireEvent.keyDown(outside, { key: "F6" });
    expect(document.activeElement).toBe(region());
    ui.rerender(view([]));
    await waitFor(() => expect(document.querySelector(".ui-notification-dock")).toBeNull());
    expect(document.activeElement).toBe(outside);
  });

  it("尊重 portal 容器；同一角仅共享布局，两个区域有各自的名字并在最后一次卸载后清理", async () => {
    const portal = document.createElement("div");
    document.body.append(portal);
    const target = () => portal;
    const widget = (id: string) => <NotificationStack key={id} placement="bottom-end" aria-label={id}>
      <NotificationCard key="same" heading={id} />
    </NotificationStack>;
    const screenOf = (both: boolean) => <UNSAFE_PortalProvider getContainer={target}>
      {both && widget("来电")}{widget("审批")}
    </UNSAFE_PortalProvider>;
    const ui = render(screenOf(true));
    try {
      expect(portal.querySelectorAll(".ui-notification-dock")).toHaveLength(1);
      expect(region("来电").parentElement).toBe(region("审批").parentElement);
      const kept = region("审批");
      ui.rerender(screenOf(false));
      expect(region("审批")).toBe(kept);
      expect(kept.closest('[data-placement="bottom-end"]')).toBeTruthy();
      ui.unmount();
      await waitFor(() => expect(portal.childElementCount).toBe(0));
    } finally { portal.remove(); }
  });

  it("同一个 F6 管理器能正反经过实际 Toast 与待处理区域", () => {
    render(<><button type="button">正文</button><ToastRegion aria-label="临时反馈" />
      <NotificationStack><NotificationCard key="a" heading="请求" /></NotificationStack></>);
    act(() => void toast({ title: "已完成", timeout: 0 }));
    act(() => fromPage().focus());
    const reached = new Set<Element | null>();
    for (let i = 0; i < 2; i++) {
      fireEvent.keyDown(document.activeElement!, { key: "F6" });
      reached.add(document.activeElement);
    }
    expect(reached).toEqual(new Set([region(), region("临时反馈")]));
    const second = document.activeElement;
    fireEvent.keyDown(second!, { key: "F6", shiftKey: true });
    expect(document.activeElement).not.toBe(second);
    expect(reached.has(document.activeElement)).toBe(true);
  });

  it("已有待办也不在服务器上创建宿主，水合后只挂一份且不误报新增", async () => {
    const portal = document.createElement("div");
    const mount = document.createElement("div");
    document.body.append(portal, mount);
    const target = vi.fn(() => portal);
    const content = <UNSAFE_PortalProvider getContainer={target}>{view(["已有申请"])}</UNSAFE_PortalProvider>;
    const recover = vi.fn();
    let root: Root | null = null;
    try {
      mount.innerHTML = renderToString(content);
      expect(target).not.toHaveBeenCalled();
      expect(mount.textContent).not.toContain("已有申请");
      await act(async () => { root = hydrateRoot(mount, content, { onRecoverableError: recover }); });
      expect(within(portal).getAllByRole("article", { name: "已有申请" })).toHaveLength(1);
      expect(recover).not.toHaveBeenCalled();
      expect(announcements()).toEqual([]);
    } finally {
      await act(async () => { root?.unmount(); });
      mount.remove();
      portal.remove();
    }
  });

  it("模态屏蔽待处理操作，但从模态内产生的 Toast 仍可操作，且不会代为关闭对话框", async () => {
    const read = vi.fn();
    function Demo() {
      const [confirm, dialog] = useConfirm();
      const notify = () => toast({ title: "回执", timeout: 0, action: { label: "查收", onAction: read } });
      return <><Button onPress={() => void confirm({
        heading: "确认交接", confirmLabel: "完成", description: <Button onPress={notify}>产生回执</Button>,
      })}>打开交接</Button>{dialog}<ToastRegion /><NotificationStack>
        <NotificationCard key="a" heading="等待核对" actions={<Button>核对</Button>} />
      </NotificationStack></>;
    }
    render(<Demo />);
    fireEvent.click(screen.getByRole("button", { name: "打开交接" }));
    const dialog = await screen.findByRole("alertdialog", { name: "确认交接" });
    await waitFor(() => expect(screen.queryByRole("region", { name: "待处理通知" })).toBeNull());
    fireEvent.click(within(dialog).getByRole("button", { name: "产生回执" }));
    fireEvent.click(within(region("通知")).getByRole("button", { name: "查收" }));
    expect(read).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("alertdialog", { name: "确认交接" })).toBe(dialog);
    fireEvent.click(within(dialog).getByRole("button", { name: "完成" }));
    await screen.findByRole("region", { name: "待处理通知" });
  });

  it("直接子项缺少或重复 key 时不以数组下标冒充业务身份", () => {
    expect(() => render(<NotificationStack><NotificationCard heading="无标识" /></NotificationStack>))
      .toThrow("stable React key");
    expect(() => render(<NotificationStack>
      <NotificationCard key="same" heading="甲" /><NotificationCard key="same" heading="乙" />
    </NotificationStack>)).toThrow("Duplicate NotificationStack key");
  });

  it("整区被宿主卸载时也只归还仍属于本区的焦点", () => {
    const app = (show: boolean) => <><button type="button">入口</button>
      {show && <NotificationStack><NotificationCard key="a" heading="来电" /></NotificationStack>}</>;
    const ui = render(app(true));
    const trigger = screen.getByRole("button", { name: "入口" });
    act(() => trigger.focus());
    fireEvent.keyDown(trigger, { key: "F6" });
    expect(document.activeElement).toBe(region());
    ui.rerender(app(false));
    expect(document.activeElement).toBe(trigger);
  });

  it("collapsible 在多条通知时默认叠放，展开与折叠切换可访问性，延后队首时把焦点移给新的队首", () => {
    const deck = (ids: string[], locale = "zh-CN") => (
      <I18nProvider locale={locale}>
        <NotificationStack collapsible>
          {ids.map((id) => <Request key={id} id={id} />)}
        </NotificationStack>
      </I18nProvider>
    );
    const ui = render(deck(["甲", "乙", "丙"]));
    expect(region().hasAttribute("data-collapsed")).toBe(true);
    expect(screen.getAllByRole("article")).toHaveLength(1);
    expect(card("甲")).toBeTruthy();
    const toggle = screen.getByRole("button", { name: "展开其余 2 条" });
    expect(toggle.getAttribute("aria-expanded")).toBe("false");

    // 折叠状态下延后队首（移到末尾）后，焦点应移到新的队首而不是留在被叠起的 inert 卡片上
    const inspect = within(card("甲")).getByRole("button", { name: "查看" });
    act(() => inspect.focus());
    ui.rerender(deck(["乙", "丙", "甲"]));
    expect(document.activeElement).toBe(card("乙"));

    // 展开后全部卡片都可交互
    fireEvent.click(toggle);
    expect(region().hasAttribute("data-collapsed")).toBe(false);
    expect(screen.getAllByRole("article")).toHaveLength(3);
    const collapse = screen.getByRole("button", { name: "折叠通知" });
    expect(collapse.getAttribute("aria-expanded")).toBe("true");

    // 英文文案
    ui.rerender(deck(["乙", "丙", "甲"], "en-US"));
    expect(screen.getByRole("button", { name: "Collapse notifications" })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Collapse notifications" }));
    expect(screen.getByRole("button", { name: "Show 2 more" })).toBeTruthy();

    // 减少到 1 条时不显示折叠按钮，再次增加到 2 条时重新默认叠放
    ui.rerender(deck(["乙"]));
    expect(screen.queryByRole("button", { name: /展开|折叠/ })).toBeNull();
    expect(region().hasAttribute("data-collapsed")).toBe(false);
    ui.rerender(deck(["乙", "丁"]));
    expect(region().hasAttribute("data-collapsed")).toBe(true);
    expect(screen.getByRole("button", { name: "展开其余 1 条" })).toBeTruthy();
  });
});
