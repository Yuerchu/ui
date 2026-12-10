/*
 * 默认值一致性：文档里写的 @default，必须等于组件实际渲染出的 data-* 属性。
 * 数据来自 docgen（和文档站同一份），所以文档和代码不可能悄悄对不上。
 */
import path from "node:path";
import { cleanup, render } from "@testing-library/react";
import { extractComponents, VARIANT_PROPS } from "@yuerchu/docgen/extract";
import type { ComponentType, ReactNode } from "react";
import { Button as AriaButton, DialogTrigger, Menu as AriaMenu, RadioGroup as AriaRadioGroup } from "react-aria-components";
import { afterEach, describe, expect, it } from "vitest";

afterEach(cleanup);

const uiRoot = path.resolve(import.meta.dirname, "..");
const { components } = extractComponents(uiRoot);
const modules = import.meta.glob<Record<string, ComponentType>>("../src/components/*/*.tsx", { eager: true });

/** 不能单独渲染的组件，测试时套一层最简单的容器：集合里的项、需要打开才渲染的弹层 */
const openDialog = (children: ReactNode) => (
  <DialogTrigger defaultOpen>
    <AriaButton>打开</AriaButton>
    {children}
  </DialogTrigger>
);
const containers: Record<string, (children: ReactNode) => ReactNode> = {
  Menu: openDialog,
  MenuItem: (children) => <AriaMenu aria-label="测试">{children}</AriaMenu>,
  Radio: (children) => <AriaRadioGroup aria-label="测试">{children}</AriaRadioGroup>,
  Dialog: openDialog,
  AlertDialog: openDialog,
  Drawer: openDialog,
};

/** 有必填 prop、不传就没法渲染的组件 */
const requiredProps: Record<string, Record<string, unknown>> = {
  Avatar: { name: "张三" },
  AvatarGroup: { "aria-label": "成员" },
  LanguageSwitcher: { locales: ["zh-CN", "en-US"] },
  FileIcon: { name: "index.ts" },
  DataTable: { "aria-label": "表格", columns: [], rows: [] },
  LineChart: { "aria-label": "图表", data: [], x: "x", series: [] },
  BarChart: { "aria-label": "图表", data: [], x: "x", series: [] },
  Sparkline: { data: [] },
  Testimonial: { quote: "引言", name: "张三" },
  QRCode: { value: "https://example.com" },
  PostCard: { post: { title: "标题", href: "/p" } },
  Poll: { question: "问题", options: [] },
  TableOfContents: { items: [{ id: "a", label: "总览", level: 2 }] },
  UnitField: { label: "容量", units: [{ id: "b", label: "B", factor: 1 }] },
  PageHeader: { heading: "标题" },
};

const cases = components.flatMap((c) =>
  c.exports.flatMap((e) =>
    e.props
      // 只查变体类 prop（variant / size / tone），它们按约定写在 data-* 上；其他 prop（例如 type）是原生属性
      .filter((p) => VARIANT_PROPS.has(p.name) && p.default !== undefined && !p.from)
      .map((p) => ({ slug: c.slug, component: e.name, prop: p.name, expected: p.default!.replace(/^["']|["']$/g, "") })),
  ),
);

describe("默认值和 data 属性一致", () => {
  it("至少有一个组件被检查到", () => expect(cases.length).toBeGreaterThan(0));

  it.each(cases)("$component 的 $prop 默认值是 $expected", ({ slug, component, prop, expected }) => {
    const Component = modules[`../src/components/${slug}/${slug}.tsx`]?.[component];
    expect(Component, `${slug}.tsx 没有导出 ${component}`).toBeDefined();
    const C = Component!;
    // 不传 children：有些组件的 children 是选项集合（Select），不接受纯文字
    const wrap = containers[component] ?? ((children: ReactNode) => children);
    // 弹层渲染在 body 下（portal），所以在整个 body 里找
    const { baseElement } = render(wrap(<C {...requiredProps[component]} />));
    const el = baseElement.querySelector(`[data-${prop}]`);
    expect(el, `${component} 没有渲染 data-${prop} 属性`).not.toBeNull();
    expect(el!.getAttribute(`data-${prop}`)).toBe(expected);
  });
});
