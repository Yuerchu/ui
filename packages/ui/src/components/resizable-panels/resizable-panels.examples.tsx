"use client";

import { CodeBlock } from "../code-block/code-block";
import { ResizablePanels } from "./resizable-panels";

const box = { padding: 16, height: "100%", boxSizing: "border-box" } as const;

/**
 * 左右分栏布局，展示微服务实例列表与详情面板，并通过 storageKey 在刷新后保留面板比例。
 */
export function Horizontal() {
  return (
    <div style={{ display: "block", width: "100%", height: 280, border: "1px solid var(--border)", borderRadius: "var(--radius-panel)", overflow: "hidden" }}>
      <ResizablePanels aria-label="调整列表宽度" defaultSize={35} storageKey="docs-resizable-demo" orientation="horizontal">
        <div style={box}>微服务实例列表（auth-gateway-v2 / order-worker-04）</div>
        <div style={box}>实例详情：CPU 28% · 内存 412 MiB · 华东一区</div>
      </ResizablePanels>
    </div>
  );
}

/**
 * 上下分栏布局，上方展示网关路由配置，下方显示构建与发布日志。
 */
export function Vertical() {
  return (
    <div style={{ display: "block", width: "100%", height: 320, border: "1px solid var(--border)", borderRadius: "var(--radius-panel)", overflow: "hidden" }}>
      <ResizablePanels aria-label="调整配置区高度" orientation="vertical" defaultSize={60} minSize={20} maxSize={80}>
        <div style={box}>
          <CodeBlock code={'export const routeConfig = {\n  upstream: "order-worker-prod",\n  timeoutMs: 3000,\n};'} aria-label="网关路由配置" />
        </div>
        <div style={box}>发布输出：已完成 3 个服务实例灰度切换，耗时 1.2 秒。</div>
      </ResizablePanels>
    </div>
  );
}

/**
 * 以像素和 rem 约束面板边界：左侧变更列表始终不低于 `240px`，右侧审阅区至少保留 `12rem`，容器缩放时自动重算有效范围。
 */
export function PixelBounds() {
  return (
    <div style={{ display: "block", width: "100%", height: 260, border: "1px solid var(--border)", borderRadius: "var(--radius-panel)", overflow: "hidden" }}>
      <ResizablePanels aria-label="调整变更列表宽度" defaultSize={30} minSize="240px" maxSize="-12rem">
        <div style={box}>变更文件（最小 240px）：auth.ts · billing.ts · webhook.ts</div>
        <div style={box}>差异审阅区（右侧至少保留 12rem，窄屏时仍保持左侧最小宽度）</div>
      </ResizablePanels>
    </div>
  );
}
