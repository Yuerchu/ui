"use client";

import { useState } from "react";
import { PlusIcon, SearchIcon, UploadIcon } from "../../lib/icons";
import { Button } from "../button/button";
import { Cell, Column, Row, Table, TableBody, TableHeader } from "../table/table";
import { EmptyState } from "./empty-state";

/**
 * 页面首次使用尚未接入站点时，说明用途并提供引导操作。
 */
export function FirstUse() {
  return (
    <EmptyState
      icon={<UploadIcon />}
      heading="还没有接入光伏站点"
      description="绑定并网逆变器采集网关后，即可查看发电曲线与离线告警。"
      actions={
        <>
          <Button icon={<PlusIcon />}>接入站点</Button>
          <Button variant="ghost">查看接入指南</Button>
        </>
      }
    />
  );
}

/**
 * 表格筛选无结果时的紧凑空状态（`size="sm"`），提示搜索关键词并提供清除操作。
 */
export function NoResults() {
  const [query, setQuery] = useState("浦东旗舰店");
  const rows = [{ id: "jingan", name: "静安寺中心店" }].filter((r) => r.name.includes(query));
  return (
    <Table aria-label="门店列表">
      <TableHeader>
        <Column isRowHeader>门店名称</Column>
      </TableHeader>
      <TableBody
        items={rows}
        renderEmptyState={() => (
          <EmptyState
            size="sm"
            headingLevel={3}
            icon={<SearchIcon />}
            heading="没有找到匹配的门店"
            description={`没有名称包含“${query}”的门店。`}
            actions={
              <Button size="sm" variant="secondary" onPress={() => setQuery("")}>
                清除搜索
              </Button>
            }
          />
        )}
      >
        {(row) => (
          <Row>
            <Cell>{row.name}</Cell>
          </Row>
        )}
      </TableBody>
    </Table>
  );
}

/**
 * 展示 `md` 与 `sm` 两种尺寸的纯文本空状态。
 */
export function Sizes() {
  return (
    <div>
      <EmptyState size="md" heading="暂无慢查询记录" description="当数据库单次查询耗时超过 500 毫秒时，采样详情会显示在这里。" />
      <EmptyState size="sm" headingLevel={3} heading="暂无慢查询记录" description="当数据库单次查询耗时超过 500 毫秒时，采样详情会显示在这里。" />
    </div>
  );
}
