"use client";

import { useState } from "react";
import { Markdown } from "../markdown/markdown";
import type { Annotation } from "./annotated-document";
import { AnnotatedDocument } from "./annotated-document";

const PLAN = `## 给公开 API 加限流

1. 在网关加一个按 API Key 的限流中间件，每分钟 120 次；没有 Key 的请求按 IP，每分钟 30 次。
2. 超出时返回 429，带 Retry-After。
3. 在监控面板加一张限流次数的图。

上线前先在预发环境跑一天，观察误伤。`;

/**
 * 审阅接口限流方案：划词或通过键盘方向键选择段落后按 Enter 添加批注，点击右侧引文可滚动并高亮对应正文。
 * 草稿批注支持编辑和删除；第三条批注因正文调整找不到对应原文，标记为“原文已改”。
 */
export function Review() {
  const [annotations, setAnnotations] = useState<Annotation[]>([
    {
      id: "a1",
      quote: { exact: "每分钟 30 次", prefix: "没有 Key 的请求按 IP，", suffix: "。" },
      body: "按 IP 限流容易误伤同一企业出口流量，建议先放宽到每分钟 60 次。",
      author: "陈默",
      state: "submitted",
    },
    { id: "a2", quote: { exact: "观察误伤", prefix: "上线前先在预发环境跑一天，", suffix: "。" }, body: "要先定误伤的标准。", state: "draft" },
    { id: "a3", quote: { exact: "按用户的配额", prefix: "- ", suffix: "" }, body: "这一项是否在二期再补上？", author: "许清", state: "submitted" },
  ]);
  return (
    <AnnotatedDocument
      aria-label="计划正文"
      annotations={annotations}
      onAdd={(quote, body) => setAnnotations((all) => [...all, { id: `a${all.length + 1}-${Date.now()}`, quote, body, state: "draft" }])}
      onEdit={(id, body) => setAnnotations((all) => all.map((a) => (a.id === id ? { ...a, body } : a)))}
      onRemove={(id) => setAnnotations((all) => all.filter((a) => a.id !== id))}
    >
      <Markdown>{PLAN}</Markdown>
    </AnnotatedDocument>
  );
}

/**
 * 只读模式：未传入 onAdd 时仅展示已有批注，不显示添加与编辑入口。
 */
export function ReadOnly() {
  return (
    <AnnotatedDocument
      aria-label="合同条款"
      annotations={[{ id: "c1", quote: { exact: "30 天内" }, body: "改成 15 个工作日。", author: "法务", state: "submitted" }]}
    >
      <Markdown>{"乙方应在收到发票后 30 天内付款。逾期每日按未付金额的万分之五计算违约金。"}</Markdown>
    </AnnotatedDocument>
  );
}
