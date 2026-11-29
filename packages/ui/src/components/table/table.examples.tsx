"use client";

import { useMemo, useState } from "react";
import type { Selection, SortDescriptor } from "react-aria-components";
import { Badge } from "../badge/badge";
import { Button } from "../button/button";
import { Cell, Column, Row, Table, TableBody, TableHeader } from "./table";

const SPECIMENS = [
  { id: "JY-20261120-01", name: "血常规五分类", dept: "临检室", status: "已复核", updated: "08:42" },
  { id: "JY-20261120-02", name: "肝功能八项", dept: "生化室", status: "待复核", updated: "09:15" },
  { id: "JY-20261120-03", name: "凝血四项", dept: "血液室", status: "已复核", updated: "09:30" },
];

/**
 * 检验科标本队列，支持点击“检验项目”或“送检时间”表头按列排序。
 */
export function Sortable() {
  const [sort, setSort] = useState<SortDescriptor>({ column: "updated", direction: "descending" });
  const rows = useMemo(() => {
    const key = sort.column as keyof (typeof SPECIMENS)[number];
    const sorted = [...SPECIMENS].sort((a, b) => a[key].localeCompare(b[key]));
    return sort.direction === "descending" ? sorted.reverse() : sorted;
  }, [sort]);
  return (
    <Table aria-label="检验标本" sortDescriptor={sort} onSortChange={setSort}>
      <TableHeader>
        <Column id="name" isRowHeader allowsSorting>
          检验项目
        </Column>
        <Column id="dept">检验组</Column>
        <Column id="status">复核状态</Column>
        <Column id="updated" allowsSorting>
          送检时间
        </Column>
      </TableHeader>
      <TableBody items={rows}>
        {(s) => (
          <Row id={s.id}>
            <Cell>{s.name}</Cell>
            <Cell>{s.dept}</Cell>
            <Cell>
              <Badge size="sm" tone={s.status === "已复核" ? "success" : "neutral"} hasDot>
                {s.status}
              </Badge>
            </Cell>
            <Cell>{s.updated}</Cell>
          </Row>
        )}
      </TableBody>
    </Table>
  );
}

const MEMBERS = Array.from({ length: 30 }, (_, i) => ({ id: `m${i + 1}`, name: `成员 ${i + 1}`, role: i % 4 === 0 ? "管理员" : "成员" }));

/**
 * 启用鼠标框选的多选表格，按住 `Ctrl` / `⌘` / `Shift` 可追加选中行。
 */
export function Marquee() {
  const [selected, setSelected] = useState<Selection>(new Set());
  return (
    <div style={{ display: "grid", gap: "var(--space-2)", width: "100%" }}>
      <Table aria-label="成员" size="sm" maxHeight={240} selectionMode="multiple" allowsMarqueeSelection selectedKeys={selected} onSelectionChange={setSelected}>
        <TableHeader>
          <Column isRowHeader>名称</Column>
          <Column>角色</Column>
        </TableHeader>
        <TableBody items={MEMBERS}>
          {(m) => (
            <Row id={m.id}>
              <Cell>{m.name}</Cell>
              <Cell>{m.role}</Cell>
            </Row>
          )}
        </TableBody>
      </Table>
      <p>已选 {selected === "all" ? MEMBERS.length : selected.size} 人</p>
    </div>
  );
}

/**
 * 对比 `sm` 紧凑行高与 `md` 默认行高两种尺寸。
 */
export function Sizes() {
  return (
    <div>
      <Table size="sm" aria-label="检验参考范围（紧凑）">
        <TableHeader>
          <Column isRowHeader>检验指标</Column>
          <Column>参考范围</Column>
        </TableHeader>
        <TableBody>
          <Row>
            <Cell>白细胞计数</Cell>
            <Cell>3.5–9.5 ×10⁹/L</Cell>
          </Row>
          <Row>
            <Cell>血红蛋白</Cell>
            <Cell>130–175 g/L</Cell>
          </Row>
        </TableBody>
      </Table>
      <Table size="md" aria-label="检验参考范围（默认）">
        <TableHeader>
          <Column isRowHeader>检验指标</Column>
          <Column>参考范围</Column>
        </TableHeader>
        <TableBody>
          <Row>
            <Cell>白细胞计数</Cell>
            <Cell>3.5–9.5 ×10⁹/L</Cell>
          </Row>
        </TableBody>
      </Table>
    </div>
  );
}

/**
 * 空数据状态。
 */
export function Empty() {
  return (
    <Table aria-label="待检标本">
      <TableHeader>
        <Column isRowHeader>标本编号</Column>
        <Column>检验项目</Column>
      </TableHeader>
      <TableBody>{[]}</TableBody>
    </Table>
  );
}

/**
 * 空表体加载状态，保留表头并按 `loadingRowCount` 绘制占位骨架。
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
      <Table aria-label="检验标本" isLoading={isLoading} loadingRowCount={SPECIMENS.length} loadingLabel="正在加载检验标本">
        <TableHeader>
          <Column isRowHeader>检验项目</Column>
          <Column>检验组</Column>
          <Column>送检时间</Column>
        </TableHeader>
        <TableBody items={isLoading ? [] : SPECIMENS}>
          {(s) => (
            <Row>
              <Cell>{s.name}</Cell>
              <Cell>{s.dept}</Cell>
              <Cell>{s.updated}</Cell>
            </Row>
          )}
        </TableBody>
      </Table>
    </div>
  );
}
