"use client";

import { Button } from "../button/button";
import { Separator } from "./separator";

/**
 * 默认横向分隔线，用于划分页面中的不同设置模块。
 */
export function Horizontal() {
  return (
    <div>
      <p>干线调度规则</p>
      <Separator />
      <p>异常预警通知</p>
    </div>
  );
}

/**
 * 竖向分隔线，用于在横向工具栏中隔开不同功能的按钮组。
 */
export function Vertical() {
  return (
    <>
      <Button variant="ghost" size="sm">
        撤销
      </Button>
      <Button variant="ghost" size="sm">
        重做
      </Button>
      <Separator orientation="vertical" />
      <Button variant="ghost" size="sm">
        导出周报
      </Button>
    </>
  );
}

/**
 * 通过 `label` 在横线中间嵌入文字，配合 `labelAlign` 可切换居中分隔或靠左分组标题。
 */
export function WithLabel() {
  return (
    <div style={{ width: "min(100%, 360px)", alignItems: "stretch" }}>
      <Button variant="secondary">企业微信扫码登录</Button>
      <Separator label="或" />
      <Button>工作邮箱登录</Button>
      <Separator label="高阶调度参数" labelAlign="start" />
      <Separator label="以上为全部配置项" labelAlign="end" />
    </div>
  );
}
