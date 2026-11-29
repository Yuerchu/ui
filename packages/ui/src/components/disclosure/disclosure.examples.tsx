"use client";

import { Switch } from "../switch/switch";
import { Accordion, Disclosure } from "./disclosure";

/**
 * 单个折叠面板，默认收起次要配置项，收起的内容仍支持浏览器页内查找自动展开。
 */
export function Basic() {
  return (
    <Disclosure heading="高级设置">
      <Switch>允许外部协作者访问</Switch>
    </Disclosure>
  );
}

/**
 * 手风琴分组示例，默认同时仅展开一项，并演示禁用项的样式与状态。
 */
export function AccordionExample() {
  return (
    <Accordion defaultExpandedKeys={["billing"]}>
      <Disclosure id="billing" heading="对公转账后多久确认到账？">
        请在“费用中心 → 对公汇款”上传回执单，工作日财务通常在 2 小时内完成核销并恢复算力配额。
      </Disclosure>
      <Disclosure id="refund" heading="季度资源包未用完可以退订吗？">
        开通后 7 个工作日内且未产生实际用量可申请全额退订；已开始计费的资源包支持按剩余天数折算结转。
      </Disclosure>
      <Disclosure id="invoice" heading="如何申请增值税专用发票？" isDisabled>
        需先完成企业实名认证与开票资质审核。
      </Disclosure>
    </Accordion>
  );
}

/**
 * 开启 `allowsMultipleExpanded` 后可同时展开多个面板。
 */
export function MultipleExpanded() {
  return (
    <Accordion allowsMultipleExpanded defaultExpandedKeys={["props", "events"]}>
      <Disclosure id="props" heading="属性" level={4}>
        variant、size、isDisabled
      </Disclosure>
      <Disclosure id="events" heading="事件" level={4}>
        onPress、onHoverStart、onFocus
      </Disclosure>
    </Accordion>
  );
}
