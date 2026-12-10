"use client";

import { BellIcon, SearchIcon, ShieldCheckIcon } from "../../lib/icons";
import { Link } from "../link/link";
import { NavItem, NavList, NavSection } from "../nav-list/nav-list";
import { Sidebar, SidebarLayout } from "./sidebar";

/**
 * 教务管理后台基础侧边栏，包含产品标志、分组导航与学期状态底栏，窄屏下自动转为顶栏与抽屉。
 */
export function Basic() {
  return (
    <div style={{ height: 360 }}>
      <Sidebar
        aria-label="教务侧边栏"
        header={
          <Link variant="standalone" href="/">
            教务管理平台
          </Link>
        }
        footer={<span>教务处 · 春季学期</span>}
      >
        <NavList aria-label="教务导航" currentHref="/components/sidebar">
          <NavSection header="教学日常">
            <NavItem href="/tokens">排课总览</NavItem>
          </NavSection>
          <NavSection header="教务管理">
            <NavItem href="/components/button">课程目录</NavItem>
            <NavItem href="/components/nav-list">选课名单</NavItem>
            <NavItem href="/components/sidebar">成绩审核</NavItem>
            <NavItem href="/components/table">考务安排</NavItem>
          </NavSection>
        </NavList>
      </Sidebar>
    </div>
  );
}

/**
 * 支持宽屏收起为图标条的仓配工作台侧边栏，收起后保留图标与首字标识并在悬停或聚焦时展示完整名称。
 */
export function Collapsible() {
  return (
    <div style={{ height: 380 }}>
      <Sidebar
        aria-label="仓配侧边栏"
        isCollapsible
        header={
          <Link variant="standalone" href="/">
            云仓配控制台
          </Link>
        }
        collapsedHeader={<strong aria-label="云仓配控制台">仓</strong>}
        footer={<span>华东保税仓</span>}
      >
        <NavList aria-label="仓配导航" currentHref="/components/sidebar">
          <NavSection header="仓储作业">
            <NavItem href="/components/search-field" icon={<SearchIcon />}>
              搜索
            </NavItem>
            <NavItem href="/components/notification-center" icon={<BellIcon />} trailing="3">
              通知
            </NavItem>
            <NavItem href="/components/sidebar" icon={<ShieldCheckIcon />}>
              清关
            </NavItem>
          </NavSection>
          <NavSection header="系统">
            <NavItem href="/components/table">设置</NavItem>
          </NavSection>
        </NavList>
      </Sidebar>
    </div>
  );
}

/**
 * 配合 SidebarLayout 的可调宽侧边栏示例，拖动右边缘分隔条可实时改变图纸目录栏与预览区的宽度分配。
 */
export function Resizable() {
  return (
    <div style={{ height: 320, width: "100%" }}>
      <SidebarLayout embedded sidebar={
        <Sidebar aria-label="图纸目录侧边栏" isResizable minWidth={180} maxWidth={360}
          header={<Link variant="standalone" href="/">工程图纸库</Link>}>
          <NavList aria-label="图纸目录导航" currentHref="/components/sidebar">
            <NavItem href="/components/sidebar">我的图纸</NavItem>
            <NavItem href="/components/table">结构专业归档</NavItem>
            <NavItem href="/components/tree">历史作废版本</NavItem>
          </NavList>
        </Sidebar>
      }>
        <p style={{ padding: "var(--space-4)" }}>主体：拖动侧边栏右边缘，右侧图纸预览区会同步调整宽度。</p>
      </SidebarLayout>
    </div>
  );
}

/**
 * 主区收成一张圆角卡片，和侧栏共用下沉底。顶栏放在卡片里面。
 */
export function Inset() {
  return (
    <div style={{ height: 360 }}>
      <SidebarLayout
        embedded
        variant="inset"
        sidebar={
          <Sidebar aria-label="教务内嵌侧边栏" header={<Link variant="standalone" href="/">教务管理平台</Link>}>
            <NavList aria-label="教务内嵌导航" currentHref="/components/sidebar">
              <NavItem href="/components/sidebar">成绩审核</NavItem>
              <NavItem href="/components/table">考务安排</NavItem>
            </NavList>
          </Sidebar>
        }
      >
        <p style={{ padding: "var(--space-4)" }}>本学期成绩审核</p>
      </SidebarLayout>
    </div>
  );
}
