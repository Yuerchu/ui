"use client";

import { Link } from "../link/link";
import { SiteFooter } from "./site-footer";

/**
 * 展示包含品牌简介、三列服务导航、版权备案与合规链接的站点页脚，随容器宽度自适应多列排布。
 */
export function Basic() {
  return (
    <div style={{ width: "100%" }}>
      <SiteFooter
        brand={
          <Link variant="standalone" href="#">
            <strong>航标云擎</strong>
          </Link>
        }
        tagline="面向生产环境的服务治理、链路追踪与弹性调度平台。"
        columns={[
          { heading: "产品能力", links: [{ label: "服务注册中心", href: "#registry" }, { label: "链路追踪", href: "#tracing" }, { label: "流量灰度", href: "#canary" }] },
          { heading: "开发者资源", links: [{ label: "接入文档", href: "#docs" }, { label: "版本日志", href: "#changelog" }, { label: "SDK 下载", href: "#sdk" }] },
          { heading: "支持与公司", links: [{ label: "关于我们", href: "#about" }, { label: "工单支持", href: "#support" }] },
        ]}
        copyright="© 2026 航标云擎科技有限公司"
        legal={[{ label: "隐私政策", href: "#privacy" }, { label: "服务协议", href: "#terms" }, { label: "沪ICP备20260184号", href: "#icp" }]}
      />
    </div>
  );
}
