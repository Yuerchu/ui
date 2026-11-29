"use client";

import { ListBox, ListBoxItem, ListBoxSection } from "./listbox";

/**
 * 单选模式，用于切换微服务实例列表的排序规则。
 */
export function SingleSelection() {
  return (
    <ListBox aria-label="实例排序方式" selectionMode="single" defaultSelectedKeys={["latency"]}>
      <ListBoxItem id="latency">P99 响应耗时</ListBoxItem>
      <ListBoxItem id="cpu">CPU 使用率</ListBoxItem>
      <ListBoxItem id="name">节点名称</ListBoxItem>
    </ListBox>
  );
}

/**
 * 多选分组列表，支持选项补充说明与禁用项。
 */
export function MultipleWithSections() {
  return (
    <ListBox aria-label="监控列表显示列" selectionMode="multiple" defaultSelectedKeys={["service", "namespace"]}>
      <ListBoxSection header="基础信息">
        <ListBoxItem id="service">服务名称</ListBoxItem>
        <ListBoxItem id="namespace" description="实例所在的逻辑隔离环境">
          所属命名空间
        </ListBoxItem>
      </ListBoxSection>
      <ListBoxSection header="运行指标">
        <ListBoxItem id="replicas">实例副本数</ListBoxItem>
        <ListBoxItem id="trace" isDisabled>
          全链路采样率（需开启追踪插件）
        </ListBoxItem>
      </ListBoxSection>
    </ListBox>
  );
}

/**
 * 列表为空时显示默认空状态提示（暂无选项）。
 */
export function Empty() {
  return <ListBox aria-label="节点筛选结果" items={[] as { id: string }[]}>{() => <ListBoxItem>不会出现</ListBoxItem>}</ListBox>;
}
