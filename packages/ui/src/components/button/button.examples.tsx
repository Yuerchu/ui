"use client";

import { useState } from "react";
import { CheckIcon, CopyIcon, SearchIcon, XIcon } from "../../lib/icons";
import { Button } from "./button";
import { Stack } from "../stack/stack";

/**
 * 四种按钮外观，同一操作区域内 primary 建议最多只使用一个。
 */
export function Variants() {
  return (
    <>
      <Button variant="primary">保存修改</Button>
      <Button variant="secondary">导出</Button>
      <Button variant="ghost">取消</Button>
      <Button variant="destructive">删除项目</Button>
    </>
  );
}

/**
 * 三种控件尺寸，在触屏设备上 sm 与 md 会自动增加可点击高度。
 */
export function Sizes() {
  return (
    <>
      <Button size="sm">小按钮</Button>
      <Button size="md">中按钮</Button>
      <Button size="lg">大按钮</Button>
    </>
  );
}

const docIconSrc =
  "data:image/svg+xml," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#64748b" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/></svg>',
  );

/**
 * 搭配图标使用；支持内置 SVG 或 img 元素（均跟随按钮尺寸约束），仅保留图标而不展示文字时必须提供 aria-label。
 */
export function WithIcon() {
  return (
    <>
      <Button variant="secondary" icon={<SearchIcon />}>
        搜索
      </Button>
      <Button variant="ghost" size="sm" icon={<img src={docIconSrc} alt="" />}>
        方案说明.md
      </Button>
      <Button variant="secondary" icon={<CopyIcon />} aria-label="复制链接" />
      <Button variant="ghost" size="sm" icon={<XIcon />} aria-label="关闭" />
    </>
  );
}

/**
 * 等待状态示例：按钮保持原有宽度与可聚焦状态，期间会拦截重复点击，2 秒后恢复。
 */
export function Pending() {
  const [isPending, setPending] = useState(false);
  const run = () => {
    setPending(true);
    setTimeout(() => setPending(false), 2000);
  };
  return (
    <>
      <Button isPending={isPending} onPress={run}>
        部署到生产环境
      </Button>
      <Button variant="secondary" icon={<CopyIcon />} isPending={isPending} onPress={run}>
        复制配置
      </Button>
    </>
  );
}

/**
 * 标签与图标动态切换示例：点击后展示等待态过渡及文字逐字增量替换效果。
 */
export function ChangingLabel() {
  const [state, setState] = useState<"idle" | "saving" | "saved">("idle");
  const [copied, setCopied] = useState(false);
  const save = () => {
    setState("saving");
    setTimeout(() => setState("saved"), 1200);
    setTimeout(() => setState("idle"), 3200);
  };
  const copy = () => {
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  return (
    <>
      <Button isPending={state === "saving"} onPress={save}>
        {state === "saved" ? "已保存" : "保存修改"}
      </Button>
      <Button variant="secondary" icon={copied ? <CheckIcon /> : <CopyIcon />} onPress={copy}>
        {copied ? "已复制" : "复制链接"}
      </Button>
    </>
  );
}

/**
 * 禁用状态下的各类外观示例。
 */
export function Disabled() {
  return (
    <>
      <Button isDisabled>保存修改</Button>
      <Button variant="secondary" isDisabled>
        导出
      </Button>
      <Button variant="ghost" isDisabled>
        取消
      </Button>
      <Button variant="destructive" isDisabled>
        删除项目
      </Button>
    </>
  );
}

/**
 * 传入 href 渲染为链接形态，用于“开始使用”等需要按钮外观的路由跳转。
 */
export function AsLink() {
  return (
    <Stack direction="horizontal" gap={2}>
      <Button href="#install">开始使用</Button>
      <Button href="#components" variant="secondary">
        浏览组件
      </Button>
    </Stack>
  );
}

