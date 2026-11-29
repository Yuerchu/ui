"use client";

import { JsonViewer } from "./json-viewer";

const RESPONSE = {
  id: "dpl_042",
  project: "trail-atlas-api",
  status: "ready",
  production: true,
  durationMs: 130_400,
  error: null,
  "build-env": { NODE_ENV: "production", NEXT_TELEMETRY_DISABLED: "1" },
  steps: [
    { name: "install", ms: 41_200 },
    { name: "build", ms: 78_900 },
    { name: "upload", ms: 10_300 },
  ],
  logs: Array.from({ length: 240 }, (_, i) => `[17:00:${String(i % 60).padStart(2, "0")}] 第 ${i + 1} 行日志`),
};

/**
 * 接口响应数据：默认展开第一层，支持方向键展开折叠与行内复制；240 项日志先展示前 100 项，点击“显示另外 140 项”继续加载。
 */
export function ApiResponse() {
  return <JsonViewer aria-label="部署接口的响应" value={RESPONSE} defaultExpandDepth={1} />;
}

/**
 * 全部折叠状态：设置 `defaultExpandDepth={0}` 仅展示最外层摘要。
 */
export function Collapsed() {
  return <JsonViewer aria-label="配置" value={{ theme: "dark", locale: "zh-CN", features: ["ai", "billing"] }} defaultExpandDepth={0} />;
}

/**
 * 关键字搜索：输入键名或值（如“failed”或“safari”）自动展开匹配路径并支持 `Enter` / `Shift + Enter` 跳转。
 */
export function Search() {
  const value = {
    run: { id: "run_8812", status: "failed", startedAt: "2026-11-07T07:00:00Z" },
    steps: [
      { name: "install", status: "ok", seconds: 42 },
      { name: "build", status: "ok", seconds: 118 },
      { name: "e2e", status: "failed", seconds: 301, failures: [{ test: "checkout on Safari", error: "Timed out waiting for autofill" }] },
    ],
    env: { NODE_ENV: "production", BROWSERS: ["chromium", "webkit"] },
  };
  return <JsonViewer aria-label="CI 运行记录" value={value} defaultExpandDepth={0} searchable />;
}
