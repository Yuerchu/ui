"use client";

import { BellIcon, MenuIcon, SearchIcon } from "../../lib/icons";
import { Avatar } from "../avatar/avatar";
import { Breadcrumb, Breadcrumbs } from "../breadcrumbs/breadcrumbs";
import { Button } from "../button/button";
import { Kbd } from "../kbd/kbd";
import { Stack } from "../stack/stack";
import { Text } from "../text/text";
import { AppBar } from "./app-bar";

/**
 * 完整应用顶栏：左侧放侧栏开关与面包屑，中间放全局搜索入口，右侧放通知与头像；在独立滚动容器内向下滚动后浮现底部分隔线与投影。
 */
export function ScrollElevation() {
  return (
    <div style={{ width: "100%", maxHeight: 220, overflowY: "auto", border: "1px solid var(--border)", borderRadius: "var(--radius-panel)" }}>
      <AppBar
        embedded
        start={
          <>
            <Button variant="ghost" size="sm" icon={<MenuIcon />} aria-label="打开侧栏" />
            <Breadcrumbs>
              <Breadcrumb href="#ops">调度工作台</Breadcrumb>
              <Breadcrumb>班次监控</Breadcrumb>
            </Breadcrumbs>
          </>
        }
        center={
          <Button variant="secondary" size="sm" icon={<SearchIcon />}>
            <span>搜索运单或车辆</span>
            <Kbd keys={["⌘", "K"]} />
          </Button>
        }
        end={
          <>
            <Button variant="ghost" size="sm" icon={<BellIcon />} aria-label="查看通知" />
            <Avatar name="周启明" size="sm" />
          </>
        }
      />
      <Stack gap={3} style={{ padding: "var(--space-4)" }}>
        {Array.from({ length: 8 }, (_, i) => (
          <Text key={i} size="small" tone="secondary">
            干线调度记录 #{i + 1} · 向下滚动以查看顶栏底线与投影浮现效果。
          </Text>
        ))}
      </Stack>
    </div>
  );
}

/**
 * 常驻底线模式（`bordered`）：无需滚动即展示清晰边界，适合紧凑型工具页或移动端顶栏。
 */
export function Bordered() {
  return (
    <div style={{ width: "100%", border: "1px solid var(--border)", borderRadius: "var(--radius-panel)", overflow: "hidden" }}>
      <AppBar
        embedded
        sticky={false}
        bordered
        start={
          <>
            <Button variant="ghost" size="sm" icon={<MenuIcon />} aria-label="打开导航" />
            <Text as="span" weight="medium">
              冷链监控中心
            </Text>
          </>
        }
        end={
          <>
            <Button variant="ghost" size="sm" icon={<SearchIcon />} aria-label="搜索" />
            <Button size="sm">新建任务</Button>
          </>
        }
      />
    </div>
  );
}
