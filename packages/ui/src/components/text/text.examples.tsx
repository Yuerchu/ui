"use client";

import { Text } from "./text";
import { Grid } from "../grid/grid";

/**
 * 三档字号（`body`、`small`、`caption`）与字重（`regular`、`medium`）。
 */
export function Sizes() {
  return (
    <Grid gap={2}>
      <Text size="body">正文（body）：所有出库波次会在每日 18:00 自动归档。</Text>
      <Text size="body" weight="medium">
        加粗正文（body / medium）：请确认承运商回单编号无误后再提交。
      </Text>
      <Text size="small">小号文字（small）：支持导出最近 90 天内的发运明细。</Text>
      <Text size="small" weight="medium">
        小号加粗（small / medium）：当前批次共 48 件货品待核验。
      </Text>
      <Text size="caption">注释文字（caption）：数据更新于 5 分钟前。</Text>
    </Grid>
  );
}

/**
 * 三种语义色（`default`、`secondary`、`danger`）与行内标签及截断用法。
 */
export function Tones() {
  return (
    <Grid gap={2} style={{ maxWidth: 320 }}>
      <Text tone="default">主色文字：用于主要说明与核心内容。</Text>
      <Text tone="secondary" size="small">
        次要文字：用于补充说明、时间与次级元信息。
      </Text>
      <Text tone="danger" size="small" role="alert">
        错误提示：未找到对应的提货单号，请检查后重试。
      </Text>
      <Text size="small" truncate>
        单行截断示例：华东分拨中心跨省冷链夜班运输路线复核说明文档全文
      </Text>
      <Text size="small">
        行内混排：当前状态为{" "}
        <Text as="span" size="small" weight="medium">
          待复核
        </Text>
        。
      </Text>
    </Grid>
  );
}
