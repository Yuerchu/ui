"use client";

import { Card } from "../card/card";
import { Heading } from "../heading/heading";
import { Text } from "../text/text";
import { Grid } from "./grid";

/**
 * 按最小列宽自动填充（`minColumnWidth={200}`），宽屏自动并排、窄屏自动折列为单列。
 */
export function AutoFit() {
  return (
    <Grid minColumnWidth={200} gap={4} style={{ width: "100%" }}>
      <Card>
        <Heading level={3} size="headline">
          今日发车
        </Heading>
        <Text tone="secondary" size="small">
          共 128 趟干线班次已按时发运。
        </Text>
      </Card>
      <Card>
        <Heading level={3} size="headline">
          准点达成
        </Heading>
        <Text tone="secondary" size="small">
          最近 7 日综合准点率 98.6%。
        </Text>
      </Card>
      <Card>
        <Heading level={3} size="headline">
          异常预警
        </Heading>
        <Text tone="secondary" size="small">
          当前 3 笔运单待现场调度复核。
        </Text>
      </Card>
    </Grid>
  );
}

/**
 * 固定两列网格（`columns={2}`），适合并排对照的卡片或字段区域。
 */
export function FixedColumns() {
  return (
    <Grid columns={2} gap={3} style={{ width: "100%", maxWidth: 520 }}>
      <Card>
        <Heading level={3} size="headline">
          已入库
        </Heading>
        <Text tone="secondary" size="small">
          4,210 件货品已完成扫描上架。
        </Text>
      </Card>
      <Card>
        <Heading level={3} size="headline">
          待分拣
        </Heading>
        <Text tone="secondary" size="small">
          316 件急件等待下一波次分拨。
        </Text>
      </Card>
    </Grid>
  );
}
