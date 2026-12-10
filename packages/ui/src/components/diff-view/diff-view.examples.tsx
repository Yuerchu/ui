"use client";

import { useState } from "react";
import type { Key } from "react-aria-components";
import { Segment, SegmentedControl } from "../segmented-control/segmented-control";
import { DiffView } from "./diff-view";
import { Grid } from "../grid/grid";

const PLAN_V1 = `# 给公开 API 加限流

1. 在网关加一个按 IP 的限流中间件，每分钟 60 次。
2. 超出时返回 429，带 Retry-After。
3. 在监控面板加一张限流次数的图。

## 暂不纳入

- 按用户的配额。`;

const PLAN_V2 = `# 给公开 API 加限流

1. 在网关加一个按 API Key 的限流中间件，每分钟 120 次；没有 Key 的请求按 IP，每分钟 30 次。
2. 超出时返回 429，带 Retry-After。
3. 在监控面板加一张限流次数的图。
4. 在文档里写清楚限额。

## 暂不纳入

- 按用户的配额。`;

/**
 * 展示方案的两个版本对比：新增行与删除行分别以“+”“−”和底色标出，顶部显示增删行数。
 */
export function Versions() {
  return <DiffView oldText={PLAN_V1} newText={PLAN_V2} filename="plan.md" layout="unified" />;
}

const OLD_CODE = Array.from({ length: 30 }, (_, i) => `const step${i + 1} = run(${i + 1});`).join("\n");
const NEW_CODE = OLD_CODE.replace("const step5 = run(5);", "const step5 = await run(5);").replace("const step24 = run(24);", "const step24 = run(24, { retry: 3 });");

/**
 * 上下文折叠与排列切换：改动前后各保留 `context` 行，其余未改动行折叠为可展开行，并通过 `layout="split"` 切换双列对照。
 */
export function FoldAndSplit() {
  const [layout, setLayout] = useState<Key>("split");
  return (
    <Grid style={{ width: "100%" }}>
      <SegmentedControl aria-label="排列方式" selectedKey={layout} onSelectionChange={setLayout}>
        <Segment id="unified">一列</Segment>
        <Segment id="split">左右两列</Segment>
      </SegmentedControl>
      <DiffView oldText={OLD_CODE} newText={NEW_CODE} filename="pipeline.ts" layout={layout as "unified" | "split"} />
    </Grid>
  );
}

/**
 * 两段文本完全一致时显示“没有改动”。
 */
export function NoChanges() {
  return <DiffView oldText="timeout = 30" newText="timeout = 30" filename="config.toml" />;
}
