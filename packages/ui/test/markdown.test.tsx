/*
 * Markdown：GFM 元素、标题级别、链接（外部、危险协议）、代码块交给 CodeBlock、表格可聚焦滚动、任务列表、不渲染原始 HTML、流式补全。
 */
import { act, cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { completePartialMarkdown, Markdown } from "../src/components/markdown/markdown";
import { loading } from "../src/lib/motion-tokens";

afterEach(cleanup);

describe("Markdown", () => {
  it("# 默认是 h3，## 是 h4；headingLevel 可以改", () => {
    const { rerender } = render(<Markdown>{"# 一\n\n## 二"}</Markdown>);
    expect(screen.getByRole("heading", { name: "一" }).tagName).toBe("H3");
    expect(screen.getByRole("heading", { name: "二" }).tagName).toBe("H4");
    rerender(<Markdown headingLevel={2}>{"# 一"}</Markdown>);
    expect(screen.getByRole("heading", { name: "一" }).tagName).toBe("H2");
    expect(screen.getByRole("heading", { name: "一" }).dataset.depth).toBe("1");
  });

  it("外部链接带外部标记；javascript: 链接被去掉", () => {
    render(<Markdown>{"[文档](https://example.com) 和 [坏的](javascript:alert(1))"}</Markdown>);
    const external = screen.getByRole("link", { name: /文档/ });
    expect(external.getAttribute("href")).toBe("https://example.com");
    expect(external.getAttribute("target")).toBe("_blank");
    const bad = screen.queryByRole("link", { name: /坏的/ });
    expect(bad?.getAttribute("href") ?? "").not.toContain("javascript");
  });

  it("代码块交给 CodeBlock（可聚焦的区域，名称带语言），去掉结尾换行", () => {
    render(<Markdown>{"```ts\nconst a = 1;\n```"}</Markdown>);
    const region = screen.getByRole("region", { name: "ts 代码" });
    expect(region.textContent).toBe("const a = 1;");
    expect(screen.getByRole("button", { name: "复制代码" })).toBeTruthy();
  });

  it("表格在可聚焦的滚动区域里；GFM 删除线、任务列表", () => {
    render(<Markdown>{"| 项目 | 状态 |\n| --- | --- |\n| 文档站 | ~~失败~~ |\n\n- [x] 写测试\n- [ ] 发布"}</Markdown>);
    const region = screen.getByRole("region", { name: "表格" });
    expect(region.getAttribute("tabindex")).toBe("0");
    expect(within(region).getByRole("table")).toBeTruthy();
    expect(document.querySelector("del")?.textContent).toBe("失败");
    // GFM 在勾选框后面留一个空格
    const items = screen.getAllByRole("listitem").map((li) => li.textContent?.replace(/\s+/g, ""));
    expect(items).toEqual(["已完成：写测试", "未完成：发布"]);
    expect(screen.queryByRole("checkbox")).toBeNull();
  });

  it("传入 getHeadingId 时会给标题加上对应 id", () => {
    render(
      <Markdown headingLevel={1} getHeadingId={(text, depth) => `h${depth}-${text}`}>
        {"## 第一节\n\n### 带 `code` 的小节"}
      </Markdown>,
    );
    expect(screen.getByRole("heading", { level: 2, name: "第一节" }).id).toBe("h2-第一节");
    expect(screen.getByRole("heading", { level: 3, name: "带 code 的小节" }).id).toBe("h3-带 code 的小节");
  });

  it("多个表格或同语言代码块会自动编号，保证 region 地标名称唯一", () => {
    render(
      <Markdown>
        {"| A |\n| --- |\n| 1 |\n\n| B |\n| --- |\n| 2 |\n\n```css\n.a {}\n```\n\n```css\n.b {}\n```"}
      </Markdown>,
    );
    expect(screen.getByRole("region", { name: "表格 1" })).toBeTruthy();
    expect(screen.getByRole("region", { name: "表格 2" })).toBeTruthy();
    expect(screen.getByRole("region", { name: "css 代码 1" })).toBeTruthy();
    expect(screen.getByRole("region", { name: "css 代码 2" })).toBeTruthy();
  });

  it("不渲染原始 HTML（含带属性的 br），但白名单支持纯 <br> 换行", () => {
    render(
      <Markdown>
        {"<img src=x onerror=alert(1)> <br onclick=alert(1)> **粗**\n\n| 列 |\n| --- |\n| 2.5：`8,847,360`（4K）<br>2.0：`8,295,044`<br/>1.0：`100`<br />end |"}
      </Markdown>,
    );
    expect(document.querySelector(".ui-markdown img")).toBeNull();
    // 只有白名单里的 3 个纯 <br> 渲染为真实 <br>，带属性的 <br onclick=...> 必须被转义为文本
    const brs = document.querySelectorAll(".ui-markdown br");
    expect(brs).toHaveLength(3);
    expect(document.querySelector(".ui-markdown td")?.textContent).not.toContain("<br");
    expect(document.querySelector(".ui-markdown")?.textContent).toContain("<br onclick=alert(1)>");
    expect(document.querySelector("strong")?.textContent).toBe("粗");
  });

  it("中文全角标点紧贴加粗、斜体与删除线时正常渲染，不露出星号或波浪号", () => {
    const sample = [
      "国内站定案**华北2（北京）**且 B1–B5 实测全通；",
      "确认两者均为**「大类 + 子类」两级结构**：",
      "说明*强调（中文括号）*继续，~~旧方案（已废弃）~~不再使用。",
    ].join("\n\n");
    render(<Markdown>{sample}</Markdown>);
    const strongs = [...document.querySelectorAll(".ui-markdown strong")].map((el) => el.textContent);
    expect(strongs).toEqual(["华北2（北京）", "「大类 + 子类」两级结构"]);
    expect(document.querySelector(".ui-markdown em")?.textContent).toBe("强调（中文括号）");
    expect(document.querySelector(".ui-markdown del")?.textContent).toBe("旧方案（已废弃）");
    expect(document.querySelector(".ui-markdown")?.textContent).not.toMatch(/\*\*|~~/);
  });

  it("单个波浪号（~15、~1 μs、0.16~0.37 ms）不误渲染为删除线，双波浪号正常渲染", () => {
    render(
      <Markdown>
        {"可在进 `libmagic` 前加 ~15 行快路径，保持 ~1 μs，冷门落入 `libmagic`（0.16~0.37 ms），~~旧方案（已废弃）~~不再使用。"}
      </Markdown>,
    );
    const dels = [...document.querySelectorAll(".ui-markdown del")].map((el) => el.textContent);
    expect(dels).toEqual(["旧方案（已废弃）"]);
    const text = document.querySelector(".ui-markdown")?.textContent ?? "";
    expect(text).toContain("~15");
    expect(text).toContain("~1 μs");
    expect(text).toContain("0.16~0.37 ms");
  });
});

describe("completePartialMarkdown（流式）", () => {
  it.each([
    ["这是 **粗", "这是 **粗**"],
    ["运行 `pnpm", "运行 `pnpm`"],
    ["删掉 ~~旧", "删掉 ~~旧~~"],
    ["见 [文档](https://exa", "见 文档"],
    ["见 [文档", "见 文档"],
    ["列表：\n-", "列表：\n"],
    ["标题\n\n##", "标题\n\n"],
    ["步骤\n1.", "步骤\n"],
    ["年份\n2024", "年份\n2024"],
    ["2 * 3 = 6", "2 * 3 = 6"],
    // 开头的标记后面还没有字：先不显示（补成 **** 会原样露出来，e2e 抓到过）
    ["涨到了 **", "涨到了 "],
    ["运行 `", "运行 "],
    ["删掉 ~~", "删掉 "],
    // 补的结尾标记放在末尾空白之前（e2e 抓到过 "**2 **" 原样露出）
    ["从 **2 ", "从 **2** "],
    ["运行 `pnpm ", "运行 `pnpm` "],
    // 结尾标记写了一半
    ["~~旧方案~", "~~旧方案~~"],
    ["**粗*", "**粗**"],
    ["2 * 3 = 6 *", "2 * 3 = 6 *"],
    // 结尾的是闭合标记：保留
    ["这是 **粗**", "这是 **粗**"],
    ["`a` 和 `", "`a` 和 "],
    ["```ts\nconst a = 1;\n", "```ts\nconst a = 1;"],
    ["**完整的** 和 `代码`", "**完整的** 和 `代码`"],
    ["第一段 **未闭合\n\n第二段", "第一段 **未闭合\n\n第二段"],
  ])("%j → %j", (input, output) => {
    expect(completePartialMarkdown(input)).toBe(output);
  });

  it("isStreaming 时不闪出星号", () => {
    render(<Markdown isStreaming>{"这是 **粗"}</Markdown>);
    expect(document.querySelector("strong")?.textContent).toBe("粗");
    expect(document.querySelector(".ui-markdown")?.textContent).not.toContain("*");
  });

  it("任意位置截断都不露出标记（逐个前缀渲染）", () => {
    const answer = [
      "## 部署变慢的原因",
      "",
      "从 **2 分 10 秒** 涨到 **3 分 40 秒**，国内站定案**华北2（北京）**且 `order-service` 的缓存失效，~~旧方案（已废弃）~~不再适用。",
      "",
      "1. 详见 [文档](https://docs.github.com/actions) 和 `pnpm-lock.yaml`。",
      "2. **并行**运行测试",
      "",
      "> 引用里的 **重点**",
    ].join("\n");
    const leaks: string[] = [];
    const { rerender, container } = render(<Markdown isStreaming>{""}</Markdown>);
    for (let i = 1; i <= answer.length; i++) {
      rerender(<Markdown isStreaming>{answer.slice(0, i)}</Markdown>);
      const text = container.textContent ?? "";
      if (/\*\*|`|\]\(|~~/.test(text)) leaks.push(JSON.stringify(answer.slice(0, i).slice(-12)));
    }
    expect(leaks).toEqual([]);
  });
});

describe("Markdown 加载中", () => {
  it("按预计字数画占位行（量不到宽度时一行按 36 字）；aria-busy + 读屏说明；到了换成正文", () => {
    vi.useFakeTimers();
    try {
      const { container, rerender } = render(
        <Markdown isLoading estimatedLength={360}>
          {""}
        </Markdown>,
      );
      const reveal = container.querySelector(".ui-reveal")!;
      expect(reveal.getAttribute("aria-busy")).toBe("true");
      expect(screen.getByText("正在加载正文")).toBeTruthy();
      expect(container.querySelectorAll(".ui-skeleton__line")).toHaveLength(10);
      act(() => vi.advanceTimersByTime(loading.showDelay + loading.minVisible));
      rerender(<Markdown isLoading={false}>{"# 标题"}</Markdown>);
      act(() => vi.advanceTimersByTime(0));
      expect(reveal.getAttribute("aria-busy")).toBe("false");
      expect(screen.getByRole("heading", { name: "标题" })).toBeTruthy();
    } finally {
      vi.useRealTimers();
    }
  });

  it("没传 isLoading 时不多包一层", () => {
    const { container } = render(<Markdown>{"正文"}</Markdown>);
    expect(container.querySelector(".ui-reveal")).toBeNull();
  });
});
