"use client";

import { useState } from "react";
import { Switch } from "./switch";
import { Grid } from "../grid/grid";

/**
 * 基础用法，切换后立即生效的桌面端设置项。
 */
export function Basic() {
  return (
    <Switch variant="default" defaultSelected>
      开机自动启动
    </Switch>
  );
}

/**
 * 带补充说明的浏览器插件设置项。
 */
export function WithDescription() {
  return <Switch description="识别网页中的企业税号时自动弹出抬头联想卡片。">划词识别税号</Switch>;
}

/**
 * 小号与中号两种尺寸，sm 常用于工具栏或紧凑表格行。
 */
export function Sizes() {
  return (
    <>
      <Switch size="sm" defaultSelected>
        紧凑工具栏
      </Switch>
      <Switch size="md" defaultSelected>
        默认表单
      </Switch>
    </>
  );
}

/**
 * 配合 data-control="accent" 在需要强调的开关上启用蓝色开启态。
 */
export function Accent() {
  return (
    <div data-control="accent">
      <Switch defaultSelected>自动归集进项发票</Switch>
      <Switch>同步至电子税务局</Switch>
    </div>
  );
}

/**
 * 受控模式，根据当前开关状态动态更新说明文字。
 */
export function Controlled() {
  const [on, setOn] = useState(false);
  return (
    <Switch isSelected={on} onChange={setOn} description={on ? "电子发票开具后自动同步至企业网盘。" : "仅保存在本地开票客户端。"}>
      云端自动归档
    </Switch>
  );
}

/**
 * 禁用与只读状态，只读态仍可聚焦并由读屏读出当前状态，但不可切换。
 */
export function DisabledAndReadOnly() {
  return (
    <>
      <Switch isDisabled>实验性票面识别</Switch>
      <Switch isDisabled defaultSelected>
        税控盘自动签名（由财务管理员锁定）
      </Switch>
      <Switch isReadOnly defaultSelected>
        开票操作留痕
      </Switch>
    </>
  );
}

/**
 * 卡片形态，适用于带详细说明的设置项列表。
 */
export function Cards() {
  return (
    <Grid gap={2} style={{ width: "min(100%, 420px)" }}>
      <Switch variant="card" defaultSelected description="税控连接断开或余票不足时发送邮件提醒">
        发票异常提醒
      </Switch>
      <Switch variant="card" description="每周一早上汇总上周的部署和访问量">
        周报
      </Switch>
    </Grid>
  );
}
