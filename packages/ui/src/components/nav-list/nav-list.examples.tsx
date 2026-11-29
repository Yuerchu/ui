"use client";

import { useState } from "react";
import { MoreIcon, PlusIcon, SearchIcon } from "../../lib/icons";
import { Badge } from "../badge/badge";
import { Button } from "../button/button";
import { NavGroup, NavItem, NavList, NavSection } from "./nav-list";

/**
 * 按模块分组的侧边导航，根据 currentHref 自动高亮当前页面。
 */
export function Grouped() {
  return (
    <NavList aria-label="控制台主导航" currentHref="/services/gateway">
      <NavSection header="集群总览">
        <NavItem href="/cluster/nodes">节点监控</NavItem>
        <NavItem href="/cluster/alerts">告警策略</NavItem>
      </NavSection>
      <NavSection header="服务治理">
        <NavItem href="/services/gateway">API 网关</NavItem>
        <NavItem href="/services/mesh">服务网格</NavItem>
        <NavItem href="/services/config">配置中心</NavItem>
      </NavSection>
    </NavList>
  );
}

/**
 * 带前缀图标、尾部计数或徽章以及非路由动作项的导航列表。
 */
export function WithIconAndTrailing() {
  return (
    <NavList aria-label="微服务工作台" size="md">
      <NavItem icon={<PlusIcon />} onPress={() => {}}>
        新建任务
      </NavItem>
      <NavItem href="/search" icon={<SearchIcon />} isCurrent>
        全局检索
      </NavItem>
      <NavItem href="/alerts" trailing="12">
        待处理告警
      </NavItem>
      <NavItem href="/canary" trailing={<Badge size="sm" tone="accent">新</Badge>}>
        灰度发布
      </NavItem>
    </NavList>
  );
}

/**
 * 紧凑尺寸的可折叠分组与多层级联导航，开启垂直引导线并演示悬停行尾操作切换。
 */
export function Cascading() {
  const [selectedProject, setSelectedProject] = useState<string | null>("docs-hub");
  return (
    <NavList aria-label="工作区项目导航" size="sm" showGuides currentHref="#thread-1">
      <NavSection
        header="项目"
        isCollapsible
        defaultExpanded
        actions={<Button variant="ghost" size="sm" icon={<PlusIcon />} aria-label="新建项目" />}
      >
        <NavGroup
          label="文档中心"
          defaultExpanded
          isSelected={selectedProject === "docs-hub"}
          onPress={() => setSelectedProject((prev) => (prev === "docs-hub" ? null : "docs-hub"))}
          actions={
            <>
              <Button variant="ghost" size="sm" icon={<PlusIcon />} aria-label="在文档中心中新建对话" />
              <Button variant="ghost" size="sm" icon={<MoreIcon />} aria-label="文档中心更多操作" />
            </>
          }
        >
          <NavItem
            href="#thread-1"
            trailing="8分钟前"
            actions={<Button variant="ghost" size="sm" icon={<MoreIcon />} aria-label="更多操作" />}
          >
            设置页导出入口
          </NavItem>
          <NavItem
            href="#thread-2"
            trailing="25分钟前"
            actions={<Button variant="ghost" size="sm" icon={<MoreIcon />} aria-label="更多操作" />}
          >
            流式输出滚动锚点
          </NavItem>
          <NavGroup label="审查记录" trailing="2">
            <NavItem href="#review-1" trailing="1小时前">
              导出功能计划审查
            </NavItem>
          </NavGroup>
        </NavGroup>
        <NavGroup label="固件工程">
          <NavItem href="#fw-1" trailing="昨天">
            按键矩阵扫描时序
          </NavItem>
        </NavGroup>
      </NavSection>
    </NavList>
  );
}
