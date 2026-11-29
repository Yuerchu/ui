"use client";

import { Button } from "../button/button";
import { Link } from "../link/link";
import { SiteHeader, SiteNavGroup, SiteNavGroupLink, SiteNavGroupSection, SiteNavLink } from "./site-header";

/**
 * 工程协同平台顶栏，包含品牌标识、两个下拉分组、两个页面链接及右侧操作按钮。
 */
export function Basic() {
  return (
    <div style={{ width: "100%" }}>
      <SiteHeader
        brand={
          <Link variant="standalone" href="#">
            <strong>筑云图档</strong>
          </Link>
        }
        actions={
          <>
            <Button variant="ghost" size="sm">
              登录
            </Button>
            <Button size="sm">新建项目</Button>
          </>
        }
      >
        <SiteNavGroup label="图纸管理">
          <SiteNavGroupLink href="#catalog" description="按单体、楼层与专业归集施工图版本">
            图纸目录
          </SiteNavGroupLink>
          <SiteNavGroupLink href="#review" description="自动核对图号、比例与会签状态">
            图签校审
          </SiteNavGroupLink>
          <SiteNavGroupLink href="#changes" description="关联设计变更单与现场签证归档">
            变更记录
          </SiteNavGroupLink>
        </SiteNavGroup>
        <SiteNavGroup label="规范标准">
          <SiteNavGroupLink href="#atlas">国标图集</SiteNavGroupLink>
          <SiteNavGroupLink href="#guide">归档指南</SiteNavGroupLink>
        </SiteNavGroup>
        <SiteNavLink href="#board" isCurrent>
          项目看板
        </SiteNavLink>
        <SiteNavLink href="#help">帮助中心</SiteNavLink>
      </SiteHeader>
    </div>
  );
}

/**
 * 开启向下滚动收起、向上滚动出现的顶栏，适用于技术月刊与长文阅读页。
 */
export function HideOnScroll() {
  return (
    <div style={{ width: "100%" }}>
      <SiteHeader
        hideOnScroll
        brand={
          <Link variant="standalone" href="#">
            <strong>营造月刊</strong>
          </Link>
        }
      >
        <SiteNavLink href="#issue" isCurrent>
          本期导读
        </SiteNavLink>
        <SiteNavLink href="#structure">结构专题</SiteNavLink>
        <SiteNavLink href="#board">编委会</SiteNavLink>
      </SiteHeader>
    </div>
  );
}

/**
 * 与内容区同宽的大菜单分组，通过分栏容器并排展示检验设备与试剂目录。
 */
export function MegaMenu() {
  return (
    <div style={{ width: "100%" }}>
      <SiteHeader
        brand={
          <Link variant="standalone" href="#">
            <strong>临检物资台</strong>
          </Link>
        }
        actions={<Button size="sm">登录</Button>}
      >
        <SiteNavGroup label="全部目录" layout="mega">
          <SiteNavGroupSection heading="生化与免疫">
            <SiteNavGroupLink href="#biochem">全自动生化仪</SiteNavGroupLink>
            <SiteNavGroupLink href="#chemilum">化学发光试剂</SiteNavGroupLink>
            <SiteNavGroupLink href="#qc-serum">质控血清</SiteNavGroupLink>
          </SiteNavGroupSection>
          <SiteNavGroupSection heading="分子与微生物">
            <SiteNavGroupLink href="#extraction">核酸提取试剂</SiteNavGroupLink>
            <SiteNavGroupLink href="#pcr">PCR 耗材</SiteNavGroupLink>
            <SiteNavGroupLink href="#culture">培养皿与培养基</SiteNavGroupLink>
          </SiteNavGroupSection>
          <SiteNavGroupSection heading="技术支持">
            <SiteNavGroupLink href="#calibration" description="定期校准与溯源报告查询">
              校准服务
            </SiteNavGroupLink>
            <SiteNavGroupLink href="#cold-chain" description="2–8℃ 全程温控物流追踪">
              冷链配送
            </SiteNavGroupLink>
          </SiteNavGroupSection>
        </SiteNavGroup>
        <SiteNavLink href="#procurement">集采目录</SiteNavLink>
        <SiteNavLink href="#consumables">新品耗材</SiteNavLink>
      </SiteHeader>
    </div>
  );
}
