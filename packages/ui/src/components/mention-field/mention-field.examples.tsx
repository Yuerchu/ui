"use client";

import { useState } from "react";
import { Button } from "../button/button";
import type { MentionSegment } from "./mention-field";
import { MentionField, mentionText } from "./mention-field";
import type { MentionOption } from "./mention-field";

const DOCTORS = [
  { id: "u1", label: "张明远", description: "心内科" },
  { id: "u2", label: "顾清浅", description: "呼吸内科" },
  { id: "u3", label: "许文博", description: "骨科" },
  { id: "u4", label: "苏婉宁", description: "导诊台" },
  { id: "u5", label: "梁志成", description: "检验科" },
];

/**
 * 会诊留言：输入 @ 选择接诊医生，按 Enter 发送（候选列表打开时 Enter 为选中）。发送时可收集被提及医生的 id 用于提醒。
 */
export function Comment() {
  const [value, setValue] = useState<MentionSegment[]>([]);
  const [sent, setSent] = useState("");
  const send = () => {
    const ids = value.filter((s) => s.type === "mention").map((s) => s.id);
    setSent(`${mentionText(value)}（通知 ${ids.length} 人）`);
  };
  return (
    <div style={{ display: "grid", gap: "var(--space-2)", width: "100%", maxWidth: 480 }}>
      <MentionField label="会诊留言" placeholder="输入 @ 提及接诊医生" options={DOCTORS} onChange={setValue} onSubmit={send} />
      <div>
        <Button size="sm" variant="secondary" onPress={send}>
          发送
        </Button>
      </div>
      <p aria-live="polite" style={{ margin: 0, color: "var(--text-secondary)", font: "var(--text-small)" }}>
        {sent ? `已发送：${sent}` : ""}
      </p>
    </div>
  );
}

/**
 * 多行输入：支持通过 Shift + Enter 换行，初始内容中可预置结构化提及片段。
 */
export function Multiline() {
  return (
    <div style={{ width: "100%", maxWidth: 480 }}>
      <MentionField
        label="分诊备注"
        description="Shift + Enter 换行"
        allowsNewlines
        options={DOCTORS}
        defaultValue={[{ type: "text", text: "患者右膝关节肿痛三日，请 " }, { type: "mention", id: "u3", label: "许文博" }, { type: "text", text: " 优先复核影像。" }]}
      />
    </div>
  );
}

const ALL_TAGS = ["复诊", "加急", "空腹检查", "医保结算", "门诊手术", "核磁预约", "报告审核", "疫苗接种"];

/**
 * 多触发器与异步搜索：输入 @ 本地筛选医生，输入 # 模拟异步检索标签（加载中显示“正在搜索…”），各自保留独立的触发前缀。
 */
export function MultipleTriggers() {
  const [tags, setTags] = useState<MentionOption[]>([]);
  const [searching, setSearching] = useState(false);
  const [value, setValue] = useState<MentionSegment[]>([]);
  return (
    <div style={{ display: "grid", gap: "var(--space-2)", width: "100%", maxWidth: 480 }}>
      <MentionField
        label="预约备注"
        placeholder="@ 提及医生，# 关联检查标签"
        triggers={[
          { char: "@", options: DOCTORS, label: "医生" },
          {
            char: "#",
            label: "标签",
            options: tags,
            isLoading: searching,
            onSearch: (query) => {
              setSearching(true);
              setTimeout(() => {
                setTags(ALL_TAGS.filter((name) => name.includes(query)).map((name) => ({ id: name, label: name })));
                setSearching(false);
              }, 300);
            },
          },
        ]}
        onChange={setValue}
      />
      <p style={{ margin: 0, color: "var(--text-secondary)", font: "var(--text-small)" }}>纯文本：{mentionText(value) || "（空）"}</p>
    </div>
  );
}

const COMMANDS = [
  { id: "help", label: "help", description: "查看可用命令" },
  { id: "clear", label: "clear", description: "清空当前对话" },
  { id: "model", label: "model", description: "切换模型" },
  { id: "export", label: "export", description: "把对话导出为文件" },
];

/**
 * `/` 命令：只在输入的最开头输入 `/` 才弹出候选，选中后写成普通文字（“/model ”）并留在输入框里继续写参数；前面有文字时的 `/` 不触发。
 */
export function SlashCommands() {
  const [value, setValue] = useState<MentionSegment[]>([]);
  const [sent, setSent] = useState("");
  return (
    <div style={{ display: "grid", gap: "var(--space-2)", width: "100%", maxWidth: 480 }}>
      <MentionField
        label="命令"
        placeholder="输入 / 选择命令"
        triggers={[{ char: "/", label: "命令", options: COMMANDS, onlyAtStart: true, insert: "text" }]}
        onChange={setValue}
        onSubmit={() => setSent(mentionText(value))}
      />
      <p aria-live="polite" style={{ margin: 0, color: "var(--text-secondary)", font: "var(--text-small)" }}>
        {sent ? `已提交：${sent}` : ""}
      </p>
    </div>
  );
}