"use client";

import { Badge } from "../badge/badge";
import { Button } from "../button/button";
import { Heading } from "../heading/heading";
import { Text } from "../text/text";
import { Stack } from "./stack";

/**
 * 默认纵向堆叠，按规范间距档位组织标题、正文与操作。
 */
export function Vertical() {
  return (
    <Stack gap={3} style={{ width: "100%", maxWidth: 420 }}>
      <Heading level={3} size="title-3">
        班次调度提醒
      </Heading>
      <Text tone="secondary" size="small">
        华东干线 21:00 班次已完成装车，预计明日 06:30 抵达苏州分拨中心。
      </Text>
      <Stack direction="horizontal" gap={2} wrap>
        <Button size="sm">确认发车</Button>
        <Button variant="secondary" size="sm">
          查看清单
        </Button>
      </Stack>
    </Stack>
  );
}

/**
 * 横向排列，配合 `align="center"`、`justify="between"` 与 `wrap` 处理状态栏或操作条。
 */
export function Horizontal() {
  return (
    <Stack direction="horizontal" align="center" justify="between" gap={4} wrap style={{ width: "100%", maxWidth: 480 }}>
      <Stack direction="horizontal" align="center" gap={2}>
        <Text weight="medium">冷链温控</Text>
        <Badge tone="success">2.4 °C</Badge>
      </Stack>
      <Stack direction="horizontal" align="center" gap={2}>
        <Button variant="ghost" size="sm">
          历史曲线
        </Button>
        <Button variant="secondary" size="sm">
          导出记录
        </Button>
      </Stack>
    </Stack>
  );
}
