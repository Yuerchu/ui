"use client";

import { useState } from "react";
import { Breadcrumb, Breadcrumbs } from "../breadcrumbs/breadcrumbs";
import { Button } from "../button/button";
import { Card } from "../card/card";
import { Segment, SegmentedControl } from "../segmented-control/segmented-control";
import { Stack } from "../stack/stack";
import { Text } from "../text/text";
import { PageHeader } from "./page-header";

/**
 * 完整页头（`size="page"`）：包含面包屑、主标题、说明、右侧操作与底部视图切换插槽；示例中因嵌入文档页而将 `headingLevel` 设为 `3`。
 */
export function Full() {
  const [view, setView] = useState("all");
  return (
    <Stack gap={4} style={{ width: "100%" }}>
      <PageHeader
        size="page"
        headingLevel={3}
        bordered
        breadcrumbs={
          <Breadcrumbs>
            <Breadcrumb href="#dispatch">干线调度</Breadcrumb>
            <Breadcrumb href="#routes">华东片区</Breadcrumb>
            <Breadcrumb>班次列表</Breadcrumb>
          </Breadcrumbs>
        }
        heading="干线班次"
        description="管理华东片区所有在途与待发车班次，查看准点率与中转交接进度。"
        actions={
          <>
            <Button variant="secondary" size="sm">
              导出排班
            </Button>
            <Button size="sm">新建班次</Button>
          </>
        }
        footer={
          <SegmentedControl aria-label="班次视图" size="sm" selectedKey={view} onSelectionChange={(k) => setView(String(k))}>
            <Segment id="all">全部班次</Segment>
            <Segment id="active">在途运输</Segment>
            <Segment id="delayed">延误预警</Segment>
          </SegmentedControl>
        }
      />
      <Text tone="secondary" size="small">
        {view === "all" ? "共 42 条班次记录。" : view === "active" ? "当前 18 趟班次正在干线途中。" : "当前 2 趟班次存在温控或时效预警。"}
      </Text>
    </Stack>
  );
}

/**
 * 分区规格（`size="section"`）与窄容器自适应：在卡片或窄栏里字号降为 `--text-title-2`，宽度不足时操作自动落到标题下方。
 */
export function SectionAndNarrow() {
  return (
    <Stack gap={4} style={{ width: "100%", maxWidth: 420 }}>
      <Card>
        <PageHeader
          size="section"
          headingLevel={3}
          heading="成员权限"
          description="调整仓库调度员的审批范围与导出权限。"
          actions={
            <>
              <Button variant="secondary" size="sm">
                重置默认
              </Button>
              <Button size="sm">添加成员</Button>
            </>
          }
        />
      </Card>
    </Stack>
  );
}

/**
 * 吸顶页头（`sticky`）：在独立滚动区域内向下滚动超过 16px 后浮现底部分隔线与投影。
 */
export function Sticky() {
  return (
    <div style={{ width: "100%", maxHeight: 240, overflowY: "auto", border: "1px solid var(--border)", borderRadius: "var(--radius-panel)", paddingInline: "var(--space-4)" }}>
      <PageHeader
        sticky
        size="section"
        headingLevel={3}
        heading="审批记录"
        description="向下滚动查看吸顶后的分隔线变化。"
        actions={<Button size="sm">导出日志</Button>}
      />
      <Stack gap={3} style={{ paddingBlock: "var(--space-4)" }}>
        {Array.from({ length: 8 }, (_, i) => (
          <Text key={i} size="small" tone="secondary">
            第 {i + 1} 条调度审批记录 · 已由华东分拨值班经理复核通过。
          </Text>
        ))}
      </Stack>
    </div>
  );
}
