"use client";

import { useState } from "react";
import type { Key } from "react-aria-components";
import { Button } from "../button/button";
import { Segment, SegmentedControl } from "../segmented-control/segmented-control";
import { PricingPlan } from "./pricing-plan";

const CNY = { style: "currency", currency: "CNY", maximumFractionDigits: 0 } as const;

/**
 * 工业零件云端选型与采购协同套餐：三张卡片并排等高且底部按钮对齐，切换月付与年付时价格动态过渡。
 */
export function Plans() {
  const [billing, setBilling] = useState<Key>("yearly");
  const yearly = billing === "yearly";
  return (
    <div style={{ display: "grid", gap: "var(--space-6)", width: "100%" }}>
      <SegmentedControl aria-label="付费周期" selectedKey={billing} onSelectionChange={setBilling}>
        <Segment id="monthly">月付</Segment>
        <Segment id="yearly">年付（省 17%）</Segment>
      </SegmentedControl>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: "var(--space-4)" }}>
        <PricingPlan
          name="基础采购版"
          description="适合单人工程师在线选型与单次报价"
          price={0}
          priceFormat={CNY}
          period="/ 月"
          features={[{ label: "每月 20 份 CAD 模型导出" }, { label: "30 天历史询价记录" }, { label: "多人协同审单", included: false }]}
          action={<Button variant="secondary">免费开通</Button>}
        />
        <PricingPlan
          name="企业协同版"
          description="适合中小制造团队共享物料清单与比价"
          price={yearly ? 99 : 119}
          priceFormat={CNY}
          period="/ 席位 / 月"
          priceNote={yearly ? "按年结算，省 17%" : "按月结算，可随时调整席位"}
          isRecommended
          features={[{ label: "不限 CAD 模型导出" }, { label: "永久保留历史询价单" }, { label: "多人协同审单与审批" }, { label: "ERP 对接接口", included: false }]}
          action={<Button>立即升级</Button>}
        />
        <PricingPlan
          name="集团定制版"
          description="适合多厂区集中采购与私有化部署"
          price="按需报价"
          features={[{ label: "企业协同版的全部功能" }, { label: "ERP / PLM 系统对接" }, { label: "专属客户经理与对公月结" }]}
          action={<Button variant="secondary">预约方案演示</Button>}
        />
      </div>
    </div>
  );
}
