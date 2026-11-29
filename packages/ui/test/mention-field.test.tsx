/*
 * MentionField：名称、默认内容里的提及渲染成整体、mentionText。输入和候选的交互在浏览器测试里（jsdom 的 contenteditable 不可靠）。
 */
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import type { MentionSegment } from "../src/components/mention-field/mention-field";
import { MentionField, mentionText } from "../src/components/mention-field/mention-field";

afterEach(cleanup);

const OPTIONS = [{ id: "u3", label: "许文博" }];
const VALUE: MentionSegment[] = [
  { type: "text", text: "请 " },
  { type: "mention", id: "u3", label: "许文博" },
  { type: "text", text: " 看下" },
];

describe("MentionField", () => {
  it("是一个带名称的文本框；默认内容里的提及是一个整体", () => {
    render(<MentionField label="会诊留言" options={OPTIONS} defaultValue={VALUE} />);
    const box = screen.getByRole("textbox", { name: "会诊留言" });
    expect(box.getAttribute("contenteditable")).toBe("true");
    const mention = box.querySelector(".ui-mention");
    expect(mention?.textContent).toBe("@许文博");
    expect(box.textContent?.replace(/​/g, "")).toBe("请 @许文博 看下");
  });

  it("allowsNewlines 时是多行文本框", () => {
    render(<MentionField aria-label="描述" options={OPTIONS} allowsNewlines />);
    expect(screen.getByRole("textbox", { name: "描述" }).getAttribute("aria-multiline")).toBe("true");
  });

  it("空内容时显示占位文字（伪元素读的 data-placeholder）", () => {
    render(<MentionField aria-label="会诊留言" options={OPTIONS} placeholder="输入 @ 提及接诊医生" />);
    const box = screen.getByRole("textbox");
    expect(box.getAttribute("data-placeholder")).toBe("输入 @ 提及接诊医生");
    expect(box.hasAttribute("data-empty")).toBe(true);
    expect(box.getAttribute("aria-placeholder")).toBe("输入 @ 提及接诊医生");
  });

  it("mentionText 把提及写成 @名称", () => {
    expect(mentionText(VALUE)).toBe("请 @许文博 看下");
    expect(mentionText(VALUE, "#")).toBe("请 #许文博 看下");
  });
});

describe("MentionField 多种提及", () => {
  it("提及记着自己的触发字符：显示和 mentionText 都用它", () => {
    const value: MentionSegment[] = [
      { type: "mention", id: "u3", label: "许文博", trigger: "@" },
      { type: "text", text: " " },
      { type: "mention", id: "t1", label: "复诊", trigger: "#" },
    ];
    render(
      <MentionField
        aria-label="描述"
        triggers={[
          { char: "@", options: OPTIONS },
          { char: "#", options: [{ id: "t1", label: "复诊" }] },
        ]}
        defaultValue={value}
      />,
    );
    const mentions = [...screen.getByRole("textbox").querySelectorAll(".ui-mention")].map((m) => m.textContent);
    expect(mentions).toEqual(["@许文博", "#复诊"]);
    expect(mentionText(value)).toBe("@许文博 #复诊");
  });
});
