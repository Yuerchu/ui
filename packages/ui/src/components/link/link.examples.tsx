"use client";

import { Link } from "./link";

/**
 * 嵌入正文段落的链接，采用强调色与下划线。
 */
export function Inline() {
  return (
    <p>
      2026 秋季学期选课将于周五 18:00 截止，请前往<Link variant="inline" href="/components/link">选课确认单</Link>核对已选学分。
    </p>
  );
}

/**
 * 用于导航栏或独立链接列表，通过 aria-current="page" 标识当前页面。
 */
export function Standalone() {
  return (
    <nav aria-label="服务配置">
      <Link variant="standalone" href="/components/link" aria-current="page">
        实例概览
      </Link>
      <Link variant="standalone" href="/components/button">
        路由规则
      </Link>
      <Link variant="standalone" href="/components/select">
        告警策略
      </Link>
    </nav>
  );
}

/**
 * 外部链接在新窗口打开并附带箭头标识，读屏会额外播报“（在新窗口打开）”。
 */
export function External() {
  return (
    <p>
      容器镜像打包遵循 <Link href="https://opencontainers.org/" isExternal>OCI 镜像规范</Link>，支持多架构清单。
    </p>
  );
}
