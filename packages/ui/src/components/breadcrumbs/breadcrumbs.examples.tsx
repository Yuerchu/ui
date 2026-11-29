"use client";

import { Breadcrumb, Breadcrumbs } from "./breadcrumbs";

/**
 * 三级路径导航，最后一项表示当前页且不可点击。
 */
export function Basic() {
  return (
    <Breadcrumbs>
      <Breadcrumb href="/components/breadcrumbs?level=cluster">华东生产集群</Breadcrumb>
      <Breadcrumb href="/components/breadcrumbs?level=service">订单结算服务</Breadcrumb>
      <Breadcrumb>环境变量</Breadcrumb>
    </Breadcrumbs>
  );
}

/**
 * 名称过长时会在 24 个字符宽度处截断省略，窄屏下整行自动换行；同页存在多组面包屑时通过 aria-label 区分。
 */
export function LongNames() {
  return (
    <Breadcrumbs aria-label="发布路径">
      <Breadcrumb href="/components/breadcrumbs?level=center">华南跨境仓配中心</Breadcrumb>
      <Breadcrumb href="/components/breadcrumbs?level=repo">crossborder-fulfillment-customs-gateway-v2</Breadcrumb>
      <Breadcrumb href="/components/breadcrumbs?level=deploy">灰度发布</Breadcrumb>
      <Breadcrumb>rel_20261120_0842</Breadcrumb>
    </Breadcrumbs>
  );
}
