import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { checkComponent, REQUIRED_SECTIONS } from "../src/structure/check.ts";

const fullMd = REQUIRED_SECTIONS.map((s) => `## ${s}\n\n- 内容\n`).join("\n");

function makeComponent(files: Record<string, string>) {
  const dir = path.join(mkdtempSync(path.join(tmpdir(), "ui-check-")), "button");
  mkdirSync(dir);
  for (const [name, content] of Object.entries(files)) writeFileSync(path.join(dir, name), content);
  return checkComponent(dir, (f) => readFileSync(f, "utf8"));
}

describe("ui/struct-files + ui/struct-md-sections", () => {
  it("四个文件齐全、必填章节完整时通过", () => {
    expect(makeComponent({ "button.tsx": "", "button.css": "", "button.md": fullMd, "button.examples.tsx": "" })).toEqual([]);
  });
  it("只写何时使用和无障碍、省略无内容的可选章节时通过", () => {
    const md = "## 何时使用\n\n- 展示静态信息。\n\n## 无障碍\n\n- 语义清晰。\n";
    expect(makeComponent({ "button.tsx": "", "button.css": "", "button.md": md, "button.examples.tsx": "" })).toEqual([]);
  });
  it("章节标题后面有空格也能识别", () => {
    const md = fullMd.replaceAll("\n\n", "  \n\n");
    expect(makeComponent({ "button.tsx": "", "button.css": "", "button.md": md, "button.examples.tsx": "" })).toEqual([]);
  });
  it("三级标题不算", () => {
    const md = fullMd.replace("## 无障碍", "### 无障碍");
    expect(makeComponent({ "button.tsx": "", "button.css": "", "button.md": md, "button.examples.tsx": "" })).toHaveLength(1);
  });
  it("缺少示例文件时报错", () => {
    const problems = makeComponent({ "button.tsx": "", "button.css": "", "button.md": fullMd });
    expect(problems[0]?.message).toContain("button.examples.tsx");
  });
  it("缺少 css 和 md 时报错，并列出缺少的文件", () => {
    const problems = makeComponent({ "button.tsx": "", "button.examples.tsx": "" });
    expect(problems[0]?.message).toContain("button.css");
    expect(problems[0]?.message).toContain("button.md");
  });
  it("md 缺少必填章节时报错", () => {
    const problems = makeComponent({ "button.tsx": "", "button.css": "", "button.md": "## 何时使用\n", "button.examples.tsx": "" });
    expect(problems[0]?.message).toContain("无障碍");
  });
});

describe("ui/struct-md-no-internal-ref", () => {
  const base = { "button.tsx": "", "button.css": "", "button.examples.tsx": "" };

  it("合法：常规说明中提到其他组件名或参考其键盘行为时通过", () => {
    const md = `${fullMd}\n## 键盘\n\n- 键盘行为参考 Tree，按方向键移动。\n`;
    expect(makeComponent({ ...base, "button.md": md })).toEqual([]);
  });
  it("合法：普通句中出现“不做”但不是备忘录列表项时通过", () => {
    const md = `${fullMd}\n- 组件只做格式化展示，不做金额运算。\n`;
    expect(makeComponent({ ...base, "button.md": md })).toEqual([]);
  });
  it("合法：围栏代码块与行内代码中的示例文本不误报", () => {
    const md = `${fullMd}\n- 示例标记 \`设计参考\`。\n\n\`\`\`ts\n// 只借决定\nconst note = "不做：示例";\n\`\`\`\n`;
    expect(makeComponent({ ...base, "button.md": md })).toEqual([]);
  });

  it("违规：出现“设计参考”等内部调研标注时报错", () => {
    const md = `${fullMd}\n## 动效\n\n- 设计参考外部方案的展开节奏。\n`;
    const problems = makeComponent({ ...base, "button.md": md });
    expect(problems).toHaveLength(1);
    expect(problems[0]?.message).toContain("ui/struct-md-no-internal-ref");
  });
  it("违规：出现“只借决定”或“设计参考”等内部调研口令时报错", () => {
    const md = `${fullMd}\n- 展开与折叠参考外部方案，只借决定。\n`;
    const problems = makeComponent({ ...base, "button.md": md });
    expect(problems).toHaveLength(1);
    expect(problems[0]?.message).toContain("只借决定");
  });
  it("违规：出现“不学：”或“不做：”内部备忘条目时报错", () => {
    const md = `${fullMd}\n- 不学：倒计时在悬停时暂停。\n- 不做：主观打分条。\n`;
    const problems = makeComponent({ ...base, "button.md": md });
    expect(problems).toHaveLength(1);
    expect(problems[0]?.message).toContain("不学：");
    expect(problems[0]?.message).toContain("不做：");
  });
});

describe("ui/struct-md-cn-quotes", () => {
  const base = { "button.tsx": "", "button.css": "", "button.examples.tsx": "" };

  it("合法：中文弯引号与嵌套单引号通过", () => {
    const md = `${fullMd}\n- 提示文本使用“已保存”或“确认删除‘草稿’？”。\n`;
    expect(makeComponent({ ...base, "button.md": md })).toEqual([]);
  });
  it("合法：反引号和波浪线围栏代码块里的英文直引号不误报", () => {
    const md = `${fullMd}\n\`\`\`tsx\n<Button aria-label="关闭" />\n\`\`\`\n\n~~~md\n"示例"\n~~~\n`;
    expect(makeComponent({ ...base, "button.md": md })).toEqual([]);
  });
  it("合法：单反引号与多反引号行内代码里的直引号不误报", () => {
    const md = `${fullMd}\n- 设置 \`role="list"\` 或字符 \`\` \`a"b\` \`\` 以及 \`\` \` \`\`。\n`;
    expect(makeComponent({ ...base, "button.md": md })).toEqual([]);
  });
  it("合法：行内 HTML 标签属性与 HTML 注释里的直引号不误报", () => {
    const md = `${fullMd}\n<!-- 内部注释 "保留" -->\n- 参考 <a href="https://example.com" title="a > b">文档</a>。\n`;
    expect(makeComponent({ ...base, "button.md": md })).toEqual([]);
  });
  it("合法：Markdown 链接与图片标题里的直引号不误报", () => {
    const md = `${fullMd}\n- 查看[规范](https://example.com "设计规范")与![示意](demo.png "图例")。\n`;
    expect(makeComponent({ ...base, "button.md": md })).toEqual([]);
  });
  it("合法：链接文字含嵌套方括号或内嵌链接、URL 含成对圆括号以及 title 含转义引号时不误报", () => {
    const md = [
      fullMd,
      '- [![img](a.png "t")](b.html "t2")',
      '- [text [inner]](url "t")',
      '- [wiki](https://en.wikipedia.org/wiki/Button_(computing) "按钮")',
      '- [a]([b](url "t")) 与 [a](foo [b](url "t"))',
      '- [带转义](url "a \\"b\\"")',
    ].join("\n");
    expect(makeComponent({ ...base, "button.md": md })).toEqual([]);
  });

  it("违规：中文正文里使用英文直引号包裹中文词语时报错并给出行号", () => {
    const md = `${fullMd}\n- 点击"保存"按钮提交。\n`;
    const problems = makeComponent({ ...base, "button.md": md });
    expect(problems).toHaveLength(1);
    expect(problems[0]?.message).toContain("ui/struct-md-cn-quotes");
    expect(problems[0]?.message).toContain("第 9 行");
  });
  it("违规：链接文字内部或链接后面的正文直引号仍被检出", () => {
    const md = [
      fullMd,
      '- [带"引号"的链接](url)',
      '- [带"引号"的链接](url "t")',
      '- [text](url "t") 和 "直引号"',
      '- [![img "图"](a.png "t")](b.html "t2")',
    ].join("\n");
    const problems = makeComponent({ ...base, "button.md": md });
    expect(problems).toHaveLength(1);
    expect(problems[0]?.message).toContain("ui/struct-md-cn-quotes");
    expect(problems[0]?.message).toContain("第 9 行");
    expect(problems[0]?.message).toContain("第 10 行");
    expect(problems[0]?.message).toContain("第 11 行");
    expect(problems[0]?.message).toContain("第 12 行");
  });
  it("违规：中文正文里使用英文直引号包裹数字或英文词时报错", () => {
    const md = `${fullMd}\n- 指标显示为 "+12.4%"。\n`;
    const problems = makeComponent({ ...base, "button.md": md });
    expect(problems).toHaveLength(1);
    expect(problems[0]?.message).toContain("ui/struct-md-cn-quotes");
  });
  it("违规：未放进反引号的 ARIA / HTML 属性写法报错", () => {
    const md = `${fullMd}\n- 容器带有 role="progressbar"。\n`;
    const problems = makeComponent({ ...base, "button.md": md });
    expect(problems).toHaveLength(1);
    expect(problems[0]?.message).toContain("ui/struct-md-cn-quotes");
  });
  it("违规：跨过围栏代码块后的直引号能定位到准确行号", () => {
    const md = `${fullMd}\n~~~tsx\nconst ok = "inside fence";\n~~~\n- 外部 "直引号"。\n`;
    const problems = makeComponent({ ...base, "button.md": md });
    expect(problems).toHaveLength(1);
    expect(problems[0]?.message).toContain("第 12 行");
  });
  it("违规：比较表达式或伪 HTML 标签片段里的英文直引号不漏报", () => {
    const md = `${fullMd}\n- 当数量 <Button 且按钮显示 "保存" 时 > 阈值。\n`;
    const problems = makeComponent({ ...base, "button.md": md });
    expect(problems).toHaveLength(1);
    expect(problems[0]?.message).toContain("ui/struct-md-cn-quotes");
    expect(problems[0]?.message).toContain("第 9 行");
  });
  it("性能：大量未闭合标签、注释与方括号在线性时间内完成且不误报", () => {
    const md = [
      fullMd,
      `<a ${" ".repeat(50000)}`,
      "<!--".repeat(20000),
      "[".repeat(20000),
      `${"[".repeat(20000)}]`,
    ].join("\n");
    const started = performance.now();
    const problems = makeComponent({ ...base, "button.md": md });
    const elapsedMs = performance.now() - started;
    expect(problems).toEqual([]);
    expect(elapsedMs).toBeLessThan(200);
  });
  it("性能：大量重复链接前缀、空链接与圆括号在线性时间内完成且不误报", () => {
    const md = [
      fullMd,
      "[a](".repeat(20000),
      `${"[a](".repeat(20000)})`,
      "[a](x) ".repeat(20000),
      "(".repeat(20000),
      `[a](${"(".repeat(20000)}`,
    ].join("\n");
    const started = performance.now();
    const problems = makeComponent({ ...base, "button.md": md });
    const elapsedMs = performance.now() - started;
    expect(problems).toEqual([]);
    expect(elapsedMs).toBeLessThan(200);
  });
  it("性能：大量未闭合引号链接与未闭合属性引号在线性时间内完成并准确报错", () => {
    const md = [
      fullMd,
      '[a](url"x'.repeat(20000),
      `[a](url "${"[a](".repeat(20000)}`,
      `<a x="${"<b ".repeat(20000)}`,
    ].join("\n");
    const started = performance.now();
    const problems = makeComponent({ ...base, "button.md": md });
    const elapsedMs = performance.now() - started;
    expect(problems).toHaveLength(1);
    expect(problems[0]?.message).toContain("ui/struct-md-cn-quotes");
    expect(problems[0]?.message).toContain("第 9 行");
    expect(problems[0]?.message).toContain("第 10 行");
    expect(problems[0]?.message).toContain("第 11 行");
    expect(elapsedMs).toBeLessThan(200);
  });
});

describe("ui/struct-md-no-empty-section", () => {
  const base = { "button.tsx": "", "button.css": "", "button.examples.tsx": "" };

  it("合法：只写必填章节并省略无内容的可选小节时通过", () => {
    expect(makeComponent({ ...base, "button.md": fullMd })).toEqual([]);
  });
  it("合法：可选小节写有实质内容或代码块时通过", () => {
    const md = `${fullMd}\n## 动效\n\n- 标准模式下切换无闪烁，减弱模式下直接到位。\n\n## 示例\n\n\`\`\`tsx\n<Button>确认</Button>\n\`\`\`\n`;
    expect(makeComponent({ ...base, "button.md": md })).toEqual([]);
  });
  it("合法：以“无。”或“没有动效。”开头但紧接实质说明时不误报", () => {
    const md = [
      fullMd,
      "## 动效",
      "",
      "- 无。出现和收起不动画（它挡住页面底部，动画会让人以为还能点下面的东西）。",
      "- 没有动效。加载中的占位闪光同 Skeleton（减弱模式下停止）。",
    ].join("\n");
    expect(makeComponent({ ...base, "button.md": md })).toEqual([]);
  });
  it("合法：以“无特殊处理。”开头但紧接完整键盘顺序时不误报", () => {
    const md = `${fullMd}\n## 键盘\n\n- 无特殊处理。Tab 顺序：标志 → 附加内容 → 卡片 → 页脚。\n`;
    expect(makeComponent({ ...base, "button.md": md })).toEqual([]);
  });
  it("合法：代码块内的二级标题注释不被误认为空章节", () => {
    const md = `${fullMd}\n## 用法示例\n\n\`\`\`md\n## 占位标题\n\`\`\`\n`;
    expect(makeComponent({ ...base, "button.md": md })).toEqual([]);
  });

  it("违规：可选小节仅有标题或只有 HTML 注释时报错", () => {
    const md = `${fullMd}\n## 动效\n\n<!-- TODO -->\n`;
    const problems = makeComponent({ ...base, "button.md": md });
    expect(problems).toHaveLength(1);
    expect(problems[0]?.message).toContain("ui/struct-md-no-empty-section");
    expect(problems[0]?.message).toContain("空章节");
  });
  it("违规：必填章节有标题但正文为空时报错", () => {
    const md = "## 何时使用\n\n## 无障碍\n\n- 语义清晰。\n";
    const problems = makeComponent({ ...base, "button.md": md });
    expect(problems).toHaveLength(1);
    expect(problems[0]?.message).toContain("ui/struct-md-no-empty-section");
  });
  it("违规：可选小节只写“- 无。”或“- 暂无。”时报错", () => {
    const md = `${fullMd}\n## 何时不用\n\n- 暂无。\n\n## 键盘\n\n- 无。\n`;
    const problems = makeComponent({ ...base, "button.md": md });
    expect(problems).toHaveLength(1);
    expect(problems[0]?.message).toContain("## 何时不用");
    expect(problems[0]?.message).toContain("## 键盘");
  });
  it("违规：可选小节只写“- 没有自己的动效。”时报错", () => {
    const md = `${fullMd}\n## 动效\n\n- 没有自己的动效。\n`;
    const problems = makeComponent({ ...base, "button.md": md });
    expect(problems).toHaveLength(1);
    expect(problems[0]?.message).toContain("ui/struct-md-no-empty-section");
  });
  it("违规：可选小节只写“由 XX 处理”或“同各自组件”凑数时报错", () => {
    const md = `${fullMd}\n## 动效\n\n- 没有自己的动效；按钮、菜单同各自组件。\n\n## 键盘\n\n- 无。按钮由 Button 处理。\n`;
    const problems = makeComponent({ ...base, "button.md": md });
    expect(problems).toHaveLength(1);
    expect(problems[0]?.message).toContain("## 动效");
    expect(problems[0]?.message).toContain("## 键盘");
  });
  it("违规：引用块列表凑数（> - 无。）、注释列表占位（- <!-- TODO -->）与纯分隔线（---）均报错", () => {
    const md = [
      fullMd,
      "## 何时不用",
      "",
      "> - 无。",
      "",
      "## 动效",
      "",
      "- <!-- TODO -->",
      "",
      "## 键盘",
      "",
      "---",
    ].join("\n");
    const problems = makeComponent({ ...base, "button.md": md });
    expect(problems).toHaveLength(1);
    expect(problems[0]?.message).toContain("“## 何时不用”");
    expect(problems[0]?.message).toContain("“## 动效”（空章节）");
    expect(problems[0]?.message).toContain("“## 键盘”（空章节）");
  });
});
