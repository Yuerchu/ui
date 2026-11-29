"use client";

import { parseDate } from "@internationalized/date";
import { useState } from "react";
import type { Key } from "react-aria-components";
import { Badge } from "../badge/badge";
import { DataTable } from "../data-table/data-table";
import type { DataTableColumn } from "../data-table/data-table";
import { SearchField } from "../search-field/search-field";
import { FilterBar, FilterDateRange, FilterMenu, matchesQuickFilter, useFilterParams } from "./filter-bar";

interface Deployment {
  id: string;
  project: string;
  status: "运行中" | "构建中" | "失败";
  branch: string;
  env: "生产" | "预发" | "开发";
}

// 示例数据按序号生成，确保服务端与浏览器渲染一致
const PROJECTS = ["yunque-web", "yunque-api", "文档站", "管理后台"];
const BRANCHES = ["main", "feat/search", "fix/login", "release/2.4"];
const STATUS: Deployment["status"][] = ["运行中", "运行中", "构建中", "失败"];
const ENVS: Deployment["env"][] = ["生产", "预发", "开发"];
const ROWS: Deployment[] = Array.from({ length: 24 }, (_, i) => ({
  id: `dpl_${String(i + 1).padStart(3, "0")}`,
  project: PROJECTS[i % PROJECTS.length]!,
  status: STATUS[(i * 3) % STATUS.length]!,
  branch: BRANCHES[(i * 5) % BRANCHES.length]!,
  env: ENVS[(i * 7) % ENVS.length]!,
}));
const TONE = { 运行中: "success", 构建中: "warning", 失败: "danger" } as const;
const COLUMNS: DataTableColumn<Deployment>[] = [
  { id: "id", header: "编号", isRowHeader: true },
  { id: "project", header: "项目", sortValue: (d) => d.project },
  { id: "status", header: "状态", cell: (d) => <Badge tone={TONE[d.status]}>{d.status}</Badge> },
  { id: "branch", header: "分支" },
  { id: "env", header: "环境" },
];
const options = (values: readonly string[]) => values.map((v) => ({ id: v, label: v }));

/**
 * 组合搜索框与两个下拉条件筛选 `DataTable`，搜索词按空格拆分并在所有列中匹配，同条件内多选为“或者”，条件之间为“并且”。
 */
export function WithTable() {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<Set<Key>>(new Set());
  const [env, setEnv] = useState<Set<Key>>(new Set(["生产"]));
  const rows = ROWS.filter(
    (r) =>
      matchesQuickFilter([r.id, r.project, r.status, r.branch, r.env], query) &&
      (status.size === 0 || status.has(r.status)) &&
      (env.size === 0 || env.has(r.env)),
  );
  const isFiltered = query !== "" || status.size > 0 || env.size > 0;
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-3)", width: "100%" }}>
      <FilterBar
        aria-label="筛选部署记录"
        isFiltered={isFiltered}
        onClearAll={() => {
          setQuery("");
          setStatus(new Set());
          setEnv(new Set());
        }}
        resultLabel={`${rows.length} 条结果`}
      >
        <SearchField aria-label="搜索部署记录" placeholder="搜索项目、分支…" size="sm" value={query} onChange={setQuery} />
        <FilterMenu label="状态" options={options(["运行中", "构建中", "失败"])} selectedKeys={status} onSelectionChange={setStatus} />
        <FilterMenu label="环境" options={options(ENVS)} selectedKeys={env} onSelectionChange={setEnv} />
      </FilterBar>
      <DataTable
        aria-label="部署记录"
        size="sm"
        columns={COLUMNS}
        rows={rows}
        // 结果数已经在筛选栏里（会被读出），表格不再分页显示“共 N 条”
        maxHeight={360}
        renderEmptyState={() => <div className="ui-table__empty">没有符合条件的部署记录</div>}
      />
    </div>
  );
}

/**
 * 单选模式条件菜单（`selectionMode="single"`），选中一项后自动关闭菜单。
 */
export function SingleSelect() {
  return (
    <FilterBar>
      <FilterMenu label="时间" selectionMode="single" options={options(["今天", "最近 7 天", "最近 30 天"])} defaultSelectedKeys={["最近 7 天"]} />
      <FilterMenu label="负责人" options={options(["韩宇", "高远", "许宁", "王一然"])} defaultSelectedKeys={["韩宇", "许宁", "王一然"]} />
    </FilterBar>
  );
}

const OWNERS = ["韩宇", "高远", "许宁", "王一然", "陈思", "赵明轩", "孙悦", "李沐", "吴桐", "郑一", "冯晓", "褚航"];
// 部署日期从 2026-10-01 起按天递增，保证服务端与客户端一致
const DATED = ROWS.map((r, i) => ({ ...r, owner: OWNERS[(i * 5) % OWNERS.length]!, date: parseDate("2026-10-01").add({ days: i }) }));

/**
 * 使用 `useFilterParams` 将搜索词、负责人与日期区间同步到地址栏查询参数，支持刷新及分享链接后还原；超过 8 位负责人时菜单支持拼音首字母搜索（如输入“hy”匹配“韩宇”）。
 */
export function UrlSync() {
  const [filters, setFilters, clear] = useFilterParams({ q: "text", owner: "list", date: "dateRange" });
  const rows = DATED.filter(
    (r) =>
      matchesQuickFilter([r.id, r.project, r.branch], filters.q) &&
      (filters.owner.length === 0 || filters.owner.includes(r.owner)) &&
      (!filters.date || (r.date.compare(filters.date.start) >= 0 && r.date.compare(filters.date.end) <= 0)),
  );
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-3)", width: "100%" }}>
      <FilterBar aria-label="筛选部署记录" isFiltered={filters.q !== "" || filters.owner.length > 0 || !!filters.date} onClearAll={clear} resultLabel={`${rows.length} 条结果`}>
        <SearchField aria-label="搜索部署记录" placeholder="搜索项目、分支…" size="sm" value={filters.q} onChange={(q) => setFilters({ q })} />
        <FilterMenu label="负责人" options={options(OWNERS)} selectedKeys={filters.owner} onSelectionChange={(keys) => setFilters({ owner: [...keys].map(String) })} />
        <FilterDateRange label="时间" value={filters.date} onChange={(date) => setFilters({ date })} presets={false} />
      </FilterBar>
      <DataTable
        aria-label="部署记录（地址栏同步）"
        size="sm"
        columns={[...COLUMNS.slice(0, 2), { id: "owner", header: "负责人" }, { id: "date", header: "日期", cell: (r) => r.date.toString() }]}
        rows={rows}
        maxHeight={300}
        renderEmptyState={() => <div className="ui-table__empty">没有符合条件的部署记录</div>}
      />
    </div>
  );
}
