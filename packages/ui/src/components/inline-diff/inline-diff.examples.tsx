"use client";

import { useEffect, useState } from "react";
import { Button } from "../button/button";
import { splitWords } from "../../lib/words";
import { InlineDiff } from "./inline-diff";

const ORIGINAL = "本次文献检索共筛出四十二篇近五年的随机对照试验，重点分析低剂量干预对睡眠质量的长期影响。下一步计划把未提供原始方差的数据也纳入合并分析。";
const SUGGESTED = "本次文献检索共筛选出 42 篇近五年发表的随机对照试验，主要评估低剂量干预对睡眠质量的长期影响。下一步将对未提供原始方差的文献补充敏感性分析。";

/**
 * 科研文献检索综述的逐处行内审阅：支持键盘逐处接受、拒绝，或通过工具栏批量处理与撤销。
 */
export function Review() {
  const [text, setText] = useState(ORIGINAL);
  const [done, setDone] = useState(false);
  return (
    <div style={{ display: "grid", gap: 12, width: "100%" }}>
      <InlineDiff
        original={ORIGINAL}
        suggested={SUGGESTED}
        onChange={(t) => {
          setText(t);
          setDone(false);
        }}
        onDone={() => setDone(true)}
      />
      <p style={{ margin: 0, color: "var(--text-secondary)" }}>
        {done ? "定稿：" : "当前："}
        {text}
      </p>
    </div>
  );
}

/**
 * 英文文献摘要的单词级差异对比，空白字符随相邻改动一并处理。
 */
export function English() {
  return (
    <InlineDiff
      original="The literature search screened forty-two randomized trials from the past five years, focusing on long-term sleep outcomes. Next we will pool studies without raw variance data."
      suggested="The literature search screened 42 randomized trials published in the past five years, evaluating long-term sleep outcomes. Next we will run sensitivity analyses for studies lacking raw variance."
    />
  );
}

/**
 * 流式生成中的行内差异预览：已生成部分实时标出修改，未输出部分以次要颜色保留，生成结束后切入逐处审阅。
 */
export function Streaming() {
  const words = splitWords(SUGGESTED);
  const [count, setCount] = useState(0);
  const [running, setRunning] = useState(false);
  useEffect(() => {
    if (!running) return;
    if (count >= words.length) return setRunning(false);
    const timer = setTimeout(() => setCount((c) => c + 1), 120);
    return () => clearTimeout(timer);
  }, [running, count, words.length]);
  return (
    <div style={{ display: "grid", gap: 12, width: "100%" }}>
      <InlineDiff aria-label="正在润色的检索综述" original={ORIGINAL} suggested={words.slice(0, count).join("")} isStreaming={running || count === 0} />
      <div>
        <Button
          size="sm"
          variant="secondary"
          isDisabled={running}
          onPress={() => {
            setCount(0);
            setRunning(true);
          }}
        >
          {count === 0 ? "开始改写" : "重新改写"}
        </Button>
      </div>
    </div>
  );
}
