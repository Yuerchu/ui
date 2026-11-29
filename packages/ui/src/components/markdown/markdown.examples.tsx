"use client";

import { useEffect, useState } from "react";
import { Button } from "../button/button";
import { Markdown } from "./markdown";

const ANSWER = `## 构建耗时异常排查报告

上周的平均构建耗时从 **2 分 10 秒** 上升到 **3 分 40 秒**，主要有两项原因：

1. \`order-service\` 的依赖缓存在周二失效，之后每次触发流水线都完整重装依赖。
2. 新并入的端到端回归测试在构建阶段串行执行，额外占用了约 70 秒。

| 服务模块 | 上上周 | 上周 |
| --- | ---: | ---: |
| order-service | 128 秒 | 231 秒 |
| billing-worker | 96 秒 | 102 秒 |

建议先恢复构建缓存：

\`\`\`yaml
- uses: actions/cache@v4
  with:
    path: ~/.pnpm-store
    key: pnpm-\${{ hashFiles('pnpm-lock.yaml') }}
\`\`\`

> 将端到端测试拆分为独立并行任务后可明显提速，详见 [GitHub Actions 文档](https://docs.github.com/actions)。

- [x] 定位耗时波动原因
- [ ] 恢复 pnpm 依赖缓存
- [ ] 拆分并行测试任务`;

/**
 * 完整富文本回复：展示标题、有序列表、表格、代码块、引用、链接与只读任务列表。
 */
export function Answer() {
  return <Markdown>{ANSWER}</Markdown>;
}

/**
 * 流式输出防闪烁：启用 `isStreaming` 后自动补全未闭合的加粗、反引号与链接，并暂缓显示末尾空标记行。
 */
export function Streaming() {
  const [length, setLength] = useState(0);
  const [run, setRun] = useState(0);
  useEffect(() => {
    setLength(0);
    const timer = setInterval(() => setLength((n) => (n >= ANSWER.length ? n : n + 3)), 30);
    return () => clearInterval(timer);
  }, [run]);
  const done = length >= ANSWER.length;
  return (
    <div style={{ display: "grid", gap: 12, width: "100%" }}>
      <Button variant="secondary" size="sm" onPress={() => setRun((r) => r + 1)} isDisabled={!done}>
        重新播放
      </Button>
      <Markdown isStreaming={!done}>{ANSWER.slice(0, length)}</Markdown>
    </div>
  );
}

/**
 * 骨架占位加载：按预计字数（如“约 600 字”）与容器宽度估算占位行数，加载完成后过渡为正式内容。
 */
export function Loading() {
  const [isLoading, setLoading] = useState(true);
  return (
    <div style={{ display: "grid", gap: "var(--space-3)" }}>
      <div>
        <Button variant="secondary" size="sm" onPress={() => setLoading((v) => !v)}>
          {isLoading ? "加载完成" : "重新加载"}
        </Button>
      </div>
      <Markdown isLoading={isLoading} estimatedLength={600}>
        {isLoading ? "" : ANSWER}
      </Markdown>
    </div>
  );
}
