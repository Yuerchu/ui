"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { Dialog, DialogTrigger } from "react-aria-components";
import { Button } from "../button/button";
import { Popover } from "../popover/popover";
import { TextArea } from "../text-area/text-area";
import type { EmojiPack, EmojiPackItem, EmojiPickerSelection } from "./emoji-picker";
import { EmojiPicker } from "./emoji-picker";

/** 为消息添加表情反应。可尝试搜索“笑”或输入 xiaolian，选中后面板保持打开。 */
export function Inline() {
  const [reaction, setReaction] = useState("");
  return (
    <div style={{ display: "grid", gap: "var(--space-3)", minWidth: 0 }}>
      <EmojiPicker aria-label="选择消息反应" onSelect={setReaction} />
      <output aria-label="已选反应">{reaction === "" ? "未选择" : reaction}</output>
    </div>
  );
}

/** 放入 Popover 弹层，在文本框光标处插入表情，并在外部状态中保留最近使用记录。 */
export function InPopover() {
  const [text, setText] = useState("");
  const [open, setOpen] = useState(false);
  const [recent, setRecent] = useState<string[]>([]);
  const input = useRef<HTMLTextAreaElement>(null);
  const caret = useRef<number | null>(null);
  useLayoutEffect(() => {
    if (caret.current !== null) input.current?.setSelectionRange(caret.current, caret.current);
    caret.current = null;
  }, [text, open]);
  return (
    <div style={{ display: "grid", gap: "var(--space-2)", width: "100%", maxWidth: 360, justifyItems: "start" }}>
      <TextArea ref={input} label="消息" rows={2} value={text} onChange={setText} />
      <DialogTrigger isOpen={open} onOpenChange={setOpen}>
        <Button variant="secondary" size="sm">插入表情</Button>
        <Popover placement="bottom start">
          <Dialog aria-label="插入表情">
            <EmojiPicker recentEmojis={recent} onSelect={(glyph) => {
              const start = input.current?.selectionStart ?? text.length;
              const end = input.current?.selectionEnd ?? start;
              caret.current = start + glyph.length;
              setText(text.slice(0, start) + glyph + text.slice(end));
              setRecent((prev) => [glyph, ...prev.filter((item) => item !== glyph)].slice(0, 16));
              setOpen(false);
            }} />
          </Dialog>
        </Popover>
      </DialogTrigger>
    </div>
  );
}

/** 占位图片：自定义表情由使用方供图，这里用内联 SVG 形状，不请求任何外部资源。 */
const shape = (body: string) => `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">${body}</svg>`)}`;
const SHAPES = [
  shape('<circle cx="16" cy="16" r="13"/>'),
  shape('<rect x="4" y="4" width="24" height="24" rx="4"/>'),
  shape('<path d="M16 3 29 28H3Z"/>'),
  shape('<path d="m16 2 4 10h11l-9 6 4 12-10-7-10 7 4-12-9-6h11Z"/>'),
];
const item = (id: string, label: string, keywords: string[], index: number): EmojiPackItem => ({ id, label, keywords, src: SHAPES[index % SHAPES.length]! });

const TEAM_PACK: EmojiPack = {
  id: "team",
  label: "团队",
  items: [
    item("like", "点赞", ["zan", "like"], 0),
    item("cheer", "加油", ["jiayou", "cheer"], 1),
    item("ack", "收到", ["shoudao"], 2),
    item("clap", "鼓掌", ["guzhang", "clap"], 3),
  ],
};
const STICKER_PACK: EmojiPack = {
  id: "stickers",
  label: "贴图",
  kind: "sticker",
  // 第一次打开这一包才加载
  items: async () => [
    item("big-star", "大星星", ["star"], 3),
    item("big-triangle", "大三角", ["triangle"], 2),
    item("big-square", "大方块", ["square"], 1),
  ],
};

/** 自定义表情和贴图包：顶部切换“表情 / 团队 / 贴图”，每一包可以搜索（含拼音）和记住最近使用；`onSelectItem` 区分内置表情和自定义条目。 */
export function CustomPacks() {
  const [last, setLast] = useState("未选择");
  const select = (selection: EmojiPickerSelection) => {
    setLast(selection.kind === "unicode" ? `内置表情 ${selection.emoji}` : `自定义 ${selection.packId}/${selection.id}：${selection.item.label}`);
  };
  return (
    <div style={{ display: "grid", gap: "var(--space-3)", minWidth: 0 }}>
      <EmojiPicker aria-label="选择表情或贴图" packs={[TEAM_PACK, STICKER_PACK]} onSelect={(emoji) => setLast(`内置表情 ${emoji}`)} onSelectItem={select} />
      <output aria-label="已选内容">{last}</output>
    </div>
  );
}