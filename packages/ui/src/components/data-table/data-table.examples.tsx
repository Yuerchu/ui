"use client";

import { useState } from "react";
import { useDateFormatter } from "react-aria";
import type { Key } from "react-aria-components";
import { Badge } from "../badge/badge";
import { Button } from "../button/button";
import { EmptyState } from "../empty-state/empty-state";
import { Segment, SegmentedControl } from "../segmented-control/segmented-control";
import { toast } from "../toast/toast";
import type { DataTableColumn } from "./data-table";
import { DataTable } from "./data-table";
import { Grid } from "../grid/grid";

interface Deployment {
  id: string;
  project: string;
  status: "运行中" | "构建中" | "失败";
  branch: string;
  seconds: number;
  at: Date;
}

// 示例数据按序号生成（不用随机数：服务端和浏览器渲染出来要一样）
const PROJECTS = ["gateway-core", "billing-worker", "docs-portal", "ops-console", "auth-center"];
const BRANCHES = ["main", "feat/search", "fix/login", "release/2.4"];
const STATUS: Deployment["status"][] = ["运行中", "运行中", "构建中", "运行中", "失败"];
const DEPLOYMENTS: Deployment[] = Array.from({ length: 47 }, (_, i) => ({
  id: `dpl_${String(i + 1).padStart(3, "0")}`,
  project: PROJECTS[i % PROJECTS.length]!,
  status: STATUS[(i * 7) % STATUS.length]!,
  branch: BRANCHES[(i * 3) % BRANCHES.length]!,
  seconds: 30 + ((i * 37) % 240),
  at: new Date(Date.UTC(2026, 9, 28, 9, 0) - i * 47 * 60_000),
}));

/** 时间跟随 UIProvider 的语言（useDateFormatter），不写死 zh-CN；时区固定，服务端和浏览器渲染一致 */
function DeployTime({ date }: { date: Date }) {
  const format = useDateFormatter({ month: "numeric", day: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "Asia/Shanghai" });
  return <>{format.format(date)}</>;
}
const TONE = { 运行中: "success", 构建中: "warning", 失败: "danger" } as const;

const COLUMNS: DataTableColumn<Deployment>[] = [
  { id: "project", header: "项目", isRowHeader: true, sortValue: (d) => d.project },
  { id: "status", header: "状态", cell: (d) => <Badge tone={TONE[d.status]}>{d.status}</Badge>, sortValue: (d) => d.status },
  { id: "branch", header: "分支" },
  { id: "seconds", header: "耗时（秒）", align: "end", sortValue: (d) => d.seconds },
  { id: "at", header: "时间", align: "end", cell: (d) => <DeployTime date={d.at} />, sortValue: (d) => d.at },
];

/**
 * 部署记录：排序、多选、分页。翻页后之前选中的保留；表头的勾选框全选当前页。
 */
export function Deployments() {
  const [selected, setSelected] = useState<Set<Key>>(new Set(["dpl_002"]));
  return (
    <DataTable
      aria-label="部署记录"
      columns={COLUMNS}
      rows={DEPLOYMENTS}
      selectionMode="multiple"
      selectedKeys={selected}
      onSelectionChange={setSelected}
      defaultSortDescriptor={{ column: "at", direction: "descending" }}
      pageSize={10}
    />
  );
}

interface LogLine {
  id: number;
  level: "INFO" | "WARN" | "ERROR";
  message: string;
}

const LOGS: LogLine[] = Array.from({ length: 10_000 }, (_, i) => ({
  id: i + 1,
  level: i % 97 === 0 ? "ERROR" : i % 13 === 0 ? "WARN" : "INFO",
  message: `请求 /v1/clusters/prod-hz/services/${(i * 31) % 500} 完成，耗时 ${(i * 17) % 900} ms`,
}));

/**
 * 一万行日志：虚拟滚动（只渲染看得见的行），sm 行高。
 */
export function Virtualized() {
  return (
    <DataTable
      aria-label="请求日志"
      size="sm"
      columns={[
        { id: "id", header: "#", align: "end", width: 80, sortValue: (l) => l.id },
        { id: "level", header: "级别", width: 100, sortValue: (l) => l.level },
        { id: "message", header: "内容", isRowHeader: true },
      ]}
      rows={LOGS}
      virtualized={{ height: 360 }}
    />
  );
}

/**
 * 没有数据：用 EmptyState 说明原因。
 */
export function Empty() {
  return (
    <DataTable
      aria-label="成员"
      size="md"
      columns={[
        { id: "name", header: "姓名", isRowHeader: true },
        { id: "role", header: "角色" },
      ]}
      rows={[] as { id: string; name: string; role: string }[]}
      renderEmptyState={() => <EmptyState size="sm" headingLevel={3} heading="暂无成员" description="邀请同事加入当前微服务集群。" />}
    />
  );
}

/**
 * 加载中显示骨架占位，出错时展示原因与“重试”按钮。
 */
export function LoadingAndError() {
  const [state, setState] = useState<"loading" | "error" | "done">("loading");
  return (
    <Grid style={{ width: "100%" }}>
      <SegmentedControl aria-label="状态" size="sm" selectedKey={state} onSelectionChange={(k) => setState(k as typeof state)}>
        <Segment id="loading">加载中</Segment>
        <Segment id="error">出错</Segment>
        <Segment id="done">已加载</Segment>
      </SegmentedControl>
      <DataTable
        aria-label="部署记录"
        columns={COLUMNS}
        rows={state === "done" ? DEPLOYMENTS.slice(0, 5) : []}
        isLoading={state === "loading"}
        error={state === "error" ? "部署记录加载失败：网络连接中断。" : undefined}
        onRetry={() => setState("loading")}
        pageSize={5}
      />
    </Grid>
  );
}

/**
 * 批量操作：选中行后表格上方出现操作栏，按钮拿到选中的行。删掉的行自动不再算选中。
 */
export function BulkActions() {
  const [rows, setRows] = useState(DEPLOYMENTS.slice(0, 8));
  return (
    <DataTable
      aria-label="部署记录"
      columns={COLUMNS}
      rows={rows}
      selectionMode="multiple"
      bulkActions={(selected) => (
        <>
          <Button size="sm" variant="secondary" onPress={() => toast({ title: `已重新部署 ${selected.length} 个`, tone: "success" })}>
            重新部署
          </Button>
          <Button
            size="sm"
            variant="destructive"
            onPress={() => {
              const ids = new Set(selected.map((d) => d.id));
              setRows((all) => all.filter((d) => !ids.has(d.id)));
              toast({ title: `已删除 ${selected.length} 条记录` });
            }}
          >
            删除
          </Button>
        </>
      )}
    />
  );
}

/**
 * 无限滚动：maxHeight 让表格自己滚动（表头固定），滚到底部时 onLoadMore 加载下一批。
 */
export function InfiniteScroll() {
  const [count, setCount] = useState(20);
  const [isLoading, setIsLoading] = useState(false);
  return (
    <DataTable
      aria-label="部署记录"
      columns={COLUMNS}
      rows={DEPLOYMENTS.slice(0, count)}
      maxHeight={320}
      isLoading={isLoading}
      onLoadMore={
        count < DEPLOYMENTS.length
          ? () => {
              if (isLoading) return;
              setIsLoading(true);
              setTimeout(() => {
                setCount((n) => n + 10);
                setIsLoading(false);
              }, 800);
            }
          : undefined
      }
    />
  );
}

const MESSAGES = ["修复登录页在窄屏下按钮被挤出的问题", "搜索结果按相关度排序", "升级依赖", "订单导出支持按月份筛选，超过一万行时改为后台生成"];

type Commit = Deployment & { message: string };

/**
 * 可调列宽：拖动表头右边缘，双击按内容自动调整；键盘在表头上按 Alt + ←/→。
 * 松开后 onColumnResizeEnd 给出各列宽度，保存起来写回 width（这里存在 state 里，实际可以存到 localStorage 或用户设置）。
 */
export function ResizableColumns() {
  const [widths, setWidths] = useState<Record<string, number | string>>({ project: 140, message: "2fr" });
  const base: DataTableColumn<Commit>[] = [
    { id: "project", header: "项目", isRowHeader: true, sortValue: (d) => d.project, minWidth: 96 },
    { id: "message", header: "提交说明", sortValue: (d) => d.message },
    { id: "branch", header: "分支" },
    { id: "seconds", header: "耗时（秒）", align: "end", sortValue: (d) => d.seconds, maxWidth: 160 },
  ];
  const columns = base.map((c) => ({ ...c, width: (widths[c.id] as DataTableColumn<Commit>["width"]) ?? c.width }));
  return (
    <DataTable
      aria-label="部署记录（可调列宽）"
      columns={columns}
      rows={DEPLOYMENTS.slice(0, 6).map((d, i) => ({ ...d, message: MESSAGES[i % MESSAGES.length]! }))}
      allowsColumnResizing
      onColumnResizeEnd={setWidths}
    />
  );
}

const WIDE_COLUMNS: DataTableColumn<Deployment>[] = [
  { id: "project", header: "项目", isRowHeader: true, width: 140, pinned: "start" },
  { id: "status", header: "状态", width: 110, cell: (d) => <Badge tone={TONE[d.status]}>{d.status}</Badge> },
  { id: "branch", header: "分支", width: 160 },
  { id: "id", header: "部署 ID", width: 120 },
  { id: "region", header: "区域", width: 140, cell: (d) => (d.seconds % 2 ? "上海" : "法兰克福") },
  { id: "author", header: "触发人", width: 120, cell: (d) => ["沈砚", "许涛", "顾明"][d.seconds % 3] },
  { id: "seconds", header: "耗时（秒）", width: 120, align: "end" },
  { id: "at", header: "时间", width: 140, align: "end", cell: (d) => <DeployTime date={d.at} /> },
  {
    id: "actions",
    header: "操作",
    width: 96,
    align: "end",
    pinned: "end",
    cell: (d) => (
      <Button size="sm" variant="ghost" onPress={() => toast({ title: `已确认 ${d.project}` })}>
        确认
      </Button>
    ),
  },
];

/**
 * 首尾固定列：通过列定义 `pinned: "start" | "end"` 将首列（多选模式下含勾选列）与末尾操作列分别固定在起始侧和末尾侧，容器宽度不足“固定列总宽 + 96px”时自动取消固定。
 */
export function PinnedColumns() {
  return (
    <DataTable
      aria-label="部署记录（首尾固定列）"
      columns={WIDE_COLUMNS}
      rows={DEPLOYMENTS.slice(0, 6)}
      selectionMode="multiple"
    />
  );
}

interface SessionUsage {
  id: string;
  name: string;
  model: string;
  tokens: number;
  cost: number;
  children?: SessionUsage[];
}

const SESSION_USAGE: SessionUsage[] = [
  {
    id: "sess-1",
    name: "冷链巡检主会话",
    model: "claude-sonnet",
    tokens: 18420,
    cost: 0.42,
    children: [
      { id: "sess-1-a", name: "子任务 · 传感器日志检索", model: "claude-haiku", tokens: 6120, cost: 0.08 },
      { id: "sess-1-b", name: "子任务 · 温湿度异常归因", model: "claude-sonnet", tokens: 12300, cost: 0.34 },
    ],
  },
  {
    id: "sess-2",
    name: "网关路由变更审阅",
    model: "gpt-5",
    tokens: 9650,
    cost: 0.25,
    children: [{ id: "sess-2-a", name: "子任务 · 灰度规则校验", model: "gpt-5-mini", tokens: 3400, cost: 0.05 }],
  },
  {
    id: "sess-3",
    name: "周报摘要生成",
    model: "claude-haiku",
    tokens: 4210,
    cost: 0.04,
  },
];

/**
 * 树形子行（`treegrid`）：通过 `getChildren` 与 `treeColumn` 展示父会话及其子代理运行明细，支持点击箭头或键盘 `→` / `←` 展开收起，排序仅在同级内进行。
 */
export function TreeRows() {
  const columns: DataTableColumn<SessionUsage>[] = [
    { id: "name", header: "会话 / 子代理", isRowHeader: true, sortValue: (r) => r.name },
    { id: "model", header: "模型" },
    { id: "tokens", header: "Token 数", align: "end", sortValue: (r) => r.tokens },
    { id: "cost", header: "费用（美元）", align: "end", sortValue: (r) => r.cost, cell: (r) => `$${r.cost.toFixed(2)}` },
  ];
  return (
    <DataTable
      aria-label="会话用量明细"
      columns={columns}
      rows={SESSION_USAGE}
      getChildren={(row) => row.children}
      treeColumn="name"
      defaultExpandedKeys={["sess-1"]}
    />
  );
}

interface Task {
  id: string;
  title: string;
  owner: string;
  estimate: number;
  status: "todo" | "doing" | "done";
}

const TASK_STATUS = [
  { id: "todo", label: "待开始" },
  { id: "doing", label: "进行中" },
  { id: "done", label: "已完成" },
];
const TASK_TONE = { todo: "neutral", doing: "warning", done: "success" } as const;

/**
 * 单元格行内编辑：任务名为文本（必填）、估时为数字输入、状态为下拉选择（非编辑态以 Badge 展示）。
 */
export function Editable() {
  const [tasks, setTasks] = useState<Task[]>([
    { id: "1", title: "登录页窄屏适配", owner: "陈默", estimate: 3, status: "doing" },
    { id: "2", title: "搜索结果排序", owner: "唐宁", estimate: 5, status: "todo" },
    { id: "3", title: "导出改为后台任务", owner: "周衡", estimate: 8, status: "done" },
  ]);
  const update = (id: string, patch: Partial<Task>) => setTasks((all) => all.map((t) => (t.id === id ? { ...t, ...patch } : t)));
  const columns: DataTableColumn<Task>[] = [
    {
      id: "title",
      header: "任务",
      isRowHeader: true,
      editable: { onCommit: (row, v) => update(row.id, { title: v }), validate: (v) => (v.trim() ? null : "任务名不能为空") },
    },
    { id: "owner", header: "负责人" },
    {
      id: "estimate",
      header: "估时（天）",
      align: "end",
      editable: { type: "number", minValue: 0, getValue: (row) => String(row.estimate), onCommit: (row, v) => update(row.id, { estimate: Number(v) || 0 }) },
    },
    {
      id: "status",
      header: "状态",
      cell: (row) => <Badge tone={TASK_TONE[row.status]}>{TASK_STATUS.find((s) => s.id === row.status)?.label}</Badge>,
      editable: { type: "select", options: TASK_STATUS, onCommit: (row, v) => update(row.id, { status: v as Task["status"] }) },
    },
  ];
  return <DataTable aria-label="任务（可编辑）" columns={columns} rows={tasks} size="sm" />;
}
