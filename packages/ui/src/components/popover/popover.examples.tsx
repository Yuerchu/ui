"use client";

import { Dialog, DialogTrigger } from "react-aria-components";
import { Button } from "../button/button";
import { Switch } from "../switch/switch";
import { Popover } from "./popover";

/**
 * 浏览器插件快捷偏好面板，使用 DialogTrigger 搭配 Popover 和 Dialog 呈现。
 */
export function WithDialog() {
  return (
    <DialogTrigger>
      <Button variant="secondary">插件快捷设置</Button>
      <Popover placement="bottom start">
        <Dialog aria-label="插件快捷设置">
          <Switch defaultSelected>划词自动识别税号</Switch>
          <Switch>复制抬头后弹出提醒</Switch>
        </Dialog>
      </Popover>
    </DialogTrigger>
  );
}

const PLACEMENTS = [
  { placement: "top", label: "上方" },
  { placement: "bottom", label: "下方" },
  { placement: "left", label: "左侧" },
  { placement: "right", label: "右侧" },
] as const;

/**
 * 四个弹出方向示例，空间不足时自动翻转至对侧。
 */
export function Placements() {
  return (
    <>
      {PLACEMENTS.map(({ placement, label }) => (
        <DialogTrigger key={placement}>
          <Button variant="secondary">{label}</Button>
          <Popover placement={placement}>
            <Dialog aria-label={`${label}弹层`}>从{label}弹出</Dialog>
          </Popover>
        </DialogTrigger>
      ))}
    </>
  );
}
