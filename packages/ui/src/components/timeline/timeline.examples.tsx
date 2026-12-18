"use client";

import { useState } from "react";
import { Badge } from "../badge/badge";
import { Button } from "../button/button";
import { Link } from "../link/link";
import { Timeline } from "./timeline";
import { Grid } from "../grid/grid";

const at = (day: number, h: number, m: number) => new Date(Date.UTC(2026, 9, day, h - 8, m));

/**
 * 按天分组的干线服务发布历史，通过圆点与文字色调标示成功、告警与构建失败，并固定时区以确保展示一致。
 */
export function Deployments() {
  return (
    <Timeline
      aria-label="发布历史"
      timeZone="Asia/Shanghai"
      items={[
        { id: "6", time: at(28, 17, 0), title: "周志远发布 干线时效追踪服务 v2.4", description: "main · 2 分 10 秒", tone: "success" },
        { id: "5", time: at(28, 16, 13), title: "运单路由计算服务 构建失败", description: <Link href="#log">查看日志</Link>, tone: "danger" },
        { id: "4", time: at(28, 9, 30), title: "赵敏更新 生产环境调度配置", description: <Badge>DISPATCH_QUEUE_URL</Badge> },
        { id: "3", time: at(27, 22, 5), title: "冷链温控上报证书将在 7 天后过期", tone: "warning" },
        { id: "2", time: at(27, 15, 40), title: "周志远发布 运营周报看板", tone: "success" },
        { id: "1", time: at(27, 10, 2), title: "华东干线监控大盘已初始化" },
      ]}
    />
  );
}

/**
 * 关闭按天分组，适合展示同一工作日内的连续工单流转记录。
 */
export function Ungrouped() {
  return (
    <Timeline
      aria-label="工单处理记录"
      groupByDay={false}
      timeZone="Asia/Shanghai"
      items={[
        { id: "3", time: at(28, 17, 2), title: "运单异常赔付审批通过", tone: "success" },
        { id: "2", time: at(28, 16, 50), title: "赵敏提交赔付审批" },
        { id: "1", time: at(28, 16, 41), title: "周志远登记异常工单" },
      ]}
    />
  );
}

/**
 * 仅精确到日期的里程碑记录：设置 `dateOnly: true` 后不展示假时分，按天分组时自动收起左侧时刻列。
 */
export function DateOnly() {
  return (
    <Timeline
      aria-label="版本里程碑"
      timeZone="Asia/Shanghai"
      items={[
        { id: "2", time: at(28, 12, 0), dateOnly: true, title: "v0.10.0 发布", description: "新增交互组件演示与正文组件族", tone: "success" },
        { id: "1", time: at(25, 12, 0), dateOnly: true, title: "v0.9.0 发布", description: "代码高亮迁至 CLI 预渲染" },
      ]}
    />
  );
}

/**
 * 加载状态切换示例，尚无数据时展示与真实条目结构对齐的占位骨架。
 */
export function Loading() {
  const [isLoading, setLoading] = useState(true);
  return (
    <Grid>
      <div>
        <Button variant="secondary" size="sm" onPress={() => setLoading((v) => !v)}>
          {isLoading ? "加载完成" : "重新加载"}
        </Button>
      </div>
      <Timeline
        aria-label="发布历史"
        timeZone="Asia/Shanghai"
        groupByDay={false}
        isLoading={isLoading}
        loadingLabel="正在加载发布历史"
        items={
          isLoading
            ? []
            : [
                { id: "3", time: at(28, 17, 0), title: "周志远发布 干线时效追踪服务 v2.4", description: "main · 2 分 10 秒", tone: "success" },
                { id: "2", time: at(28, 16, 13), title: "运单路由计算服务 构建失败", description: "main · 48 秒", tone: "danger" },
                { id: "1", time: at(28, 9, 30), title: "赵敏发布 运营周报看板", description: "main · 1 分 02 秒", tone: "success" },
              ]
        }
      />
    </Grid>
  );
}
