"use client";

import { Badge } from "../badge/badge";
import { Button } from "../button/button";
import { Card } from "./card";

/**
 * 设置分组卡片，包含标题、说明、正文与底部保存栏。
 */
export function Settings() {
  return (
    <Card
      heading="节点名称"
      description="用于监控看板、告警通知与日志检索。"
      footer={
        <>
          <span>最多 32 个字。</span>
          <Button size="sm">保存</Button>
        </>
      }
    >
      <p>华东光伏 01 号站</p>
    </Card>
  );
}

/**
 * 传入 `href` 使整张卡片可点击跳转，同时保留右上角与底栏按钮的独立点击行为。
 */
export function Linked() {
  return (
    <div>
      <Card
        heading="华东光伏 01 号站"
        href="/components/card?project=web"
        description="3 分钟前发布 · 主干分支"
        actions={
          <Button size="sm" variant="ghost">
            重新部署
          </Button>
        }
      >
        <Badge tone="success">运行中</Badge>
      </Card>
      <Card
        heading="华南储能调度网关"
        href="/components/card?project=api"
        description="昨天 18:20 发布 · 主干分支"
        footer={
          <>
            <span>第 3 步，共 5 步</span>
            <Button size="sm" variant="secondary">
              查看日志
            </Button>
          </>
        }
      >
        <Badge tone="warning">构建中</Badge>
      </Card>
    </div>
  );
}

/**
 * 纯统计信息卡片，未传入标题时渲染为普通 `div`。
 */
export function Stat() {
  return (
    <Card>
      <p>本月并网巡检请求数</p>
      <p>1,284,302</p>
    </Card>
  );
}
