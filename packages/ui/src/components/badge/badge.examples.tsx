"use client";

import { Badge } from "./badge";

/**
 * 五种语气。状态含义写在文字中，颜色仅作辅助区分。
 */
export function Tones() {
  return (
    <>
      <Badge tone="neutral">待审核</Badge>
      <Badge tone="accent">上新</Badge>
      <Badge tone="success">运行正常</Badge>
      <Badge tone="warning">容量预警</Badge>
      <Badge tone="danger">节点离线</Badge>
    </>
  );
}

/**
 * 两种尺寸。`sm` 适合表格行与紧凑列表，`md` 适合标题旁。
 */
export function Sizes() {
  return (
    <>
      <Badge size="sm">光伏并网</Badge>
      <Badge size="md">光伏并网</Badge>
    </>
  );
}

/**
 * 带前导圆点的状态徽章，适合表达发电中、已停机等持续状态。
 */
export function WithDot() {
  return (
    <>
      <Badge tone="success" hasDot>
        发电中
      </Badge>
      <Badge tone="neutral" hasDot>
        已停机
      </Badge>
    </>
  );
}
