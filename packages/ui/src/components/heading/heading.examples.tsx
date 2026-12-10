"use client";

import { Heading } from "./heading";
import { Grid } from "../grid/grid";

/**
 * 全部四档视觉字号（`title-1`、`title-2`、`title-3`、`headline`），示例中因嵌入文档页统一使用语义 `level={3}`。
 */
export function Sizes() {
  return (
    <Grid>
      <Heading level={3} size="title-1">
        仓储调度总览（title-1）
      </Heading>
      <Heading level={3} size="title-2">
        分拨中心出库进度（title-2）
      </Heading>
      <Heading level={3} size="title-3">
        冷链温控预警明细（title-3）
      </Heading>
      <Heading level={3} size="headline">
        华东三号仓 · 夜班交接清单（headline）
      </Heading>
    </Grid>
  );
}

/**
 * 语义层级与视觉字号分离：同为 `h3`，可按场景选用主色（`default`）或次要色（`secondary`），也可以在窄容器里开启单行截断。
 */
export function TonesAndTruncate() {
  return (
    <Grid gap={2} style={{ maxWidth: 280 }}>
      <Heading level={3} size="title-3" tone="default">
        订单异常复核
      </Heading>
      <Heading level={3} size="headline" tone="secondary">
        最近 24 小时待处理事项
      </Heading>
      <Heading level={4} size="headline" truncate>
        长标题截断示例：跨省冷链干线夜间中转调度及温控复核记录表
      </Heading>
    </Grid>
  );
}
