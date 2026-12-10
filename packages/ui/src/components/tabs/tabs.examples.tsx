"use client";

import { useState } from "react";
import { SearchIcon } from "../../lib/icons";
import { Button } from "../button/button";
import { Switch } from "../switch/switch";
import { Tab, TabList, TabPanel, Tabs } from "./tabs";
import { Grid } from "../grid/grid";
import { Stack } from "../stack/stack";

/**
 * 下划线样式用于页面级主要分区切换。
 */
export function Underline() {
  return (
    <Tabs variant="underline">
      <TabList aria-label="项目设置">
        <Tab id="general">常规</Tab>
        <Tab id="members">成员</Tab>
        <Tab id="billing">账单</Tab>
        <Tab id="danger">危险操作</Tab>
      </TabList>
      <TabPanel id="general">项目名称、编号前缀与默认归档路径设置。</TabPanel>
      <TabPanel id="members">管理项目成员与审批权限角色。</TabPanel>
      <TabPanel id="billing">核算周期、开票信息与对账单下载。</TabPanel>
      <TabPanel id="danger">移交项目负责人或归档封存项目。</TabPanel>
    </Tabs>
  );
}

/**
 * 胶囊滑块样式用于卡片或统计面板内的次级切换。
 */
export function Pill() {
  return (
    <Tabs variant="pill" defaultSelectedKey="week">
      <TabList aria-label="统计周期">
        <Tab id="day">今天</Tab>
        <Tab id="week">本周</Tab>
        <Tab id="month">本月</Tab>
      </TabList>
      <TabPanel id="day">今日已完成 128 例生化标本检测。</TabPanel>
      <TabPanel id="week">本周累计复核 940 例检测报告。</TabPanel>
      <TabPanel id="month">本月室间质评项目通过率 99.6%。</TabPanel>
    </Tabs>
  );
}

/**
 * 纵向排列标签页并演示禁用标签，纵向模式下使用上下方向键切换。
 */
export function Vertical() {
  return (
    <Tabs orientation="vertical" disabledKeys={["audit"]}>
      <TabList aria-label="检验工作站设置">
        <Tab id="profile">工作站信息</Tab>
        <Tab id="qc">质控规则</Tab>
        <Tab id="audit">审计日志</Tab>
      </TabList>
      <TabPanel id="profile">设备编号、所属检验组与默认打印模板。</TabPanel>
      <TabPanel id="qc">
        <Switch defaultSelected>失控自动拦截报告签发</Switch>
      </TabPanel>
      <TabPanel id="audit">当前账号无权修改全局审计策略。</TabPanel>
    </Tabs>
  );
}

/**
 * 通过外层 `data-control="accent"` 启用蓝色指示条，图标仅作视觉辅助。
 */
export function AccentWithIcon() {
  return (
    <div data-control="accent">
      <Tabs>
        <TabList aria-label="检索范围">
          <Tab id="all" icon={<SearchIcon />}>
            全部
          </Tab>
          <Tab id="reports">检验报告</Tab>
          <Tab id="qc">质控记录</Tab>
        </TabList>
        <TabPanel id="all">检索全部标本报告、质控曲线与操作日志。</TabPanel>
        <TabPanel id="reports">仅检索已签发与待复核的临床检验报告。</TabPanel>
        <TabPanel id="qc">仅检索各仪器的室内质控在控与失控记录。</TabPanel>
      </Tabs>
    </div>
  );
}

const SECTIONS = ["概览", "部署", "日志", "监控", "环境变量", "域名", "存储", "函数", "定时任务", "集成", "成员", "账单", "设置"];

/**
 * 标签较多时横向滚动并在两端显示渐隐提示，初始选中项会自动滚入可视范围。
 */
export function Overflow() {
  return (
    <div style={{ display: "block", width: "100%", maxWidth: 360 }}>
      <Tabs defaultSelectedKey="成员">
        <TabList aria-label="项目">
          {SECTIONS.map((s) => (
            <Tab key={s} id={s}>
              {s}
            </Tab>
          ))}
        </TabList>
        {SECTIONS.map((s) => (
          <TabPanel key={s} id={s}>
            {s}分区的配置与运行明细。
          </TabPanel>
        ))}
      </Tabs>
    </div>
  );
}

/**
 * 带数量角标的标签页，超过 99 显示“99+”，数量增减时仅变动数字位滚动。
 */
export function WithCount() {
  const [unread, setUnread] = useState(8);
  return (
    <Grid>
      <Tabs variant="pill">
        <TabList aria-label="消息通知">
          <Tab id="unread" count={unread}>
            未读
          </Tab>
          <Tab id="mentions" count={128}>
            危急值提醒
          </Tab>
          <Tab id="all">全部</Tab>
        </TabList>
        <TabPanel id="unread">{unread} 条未读工作通知。</TabPanel>
        <TabPanel id="mentions">128 条待确认危急值记录。</TabPanel>
        <TabPanel id="all">全部检验消息与系统通知。</TabPanel>
      </Tabs>
      <Stack direction="horizontal" gap={2}>
        <Button size="sm" variant="secondary" onPress={() => setUnread((n) => n + 1)}>
          收到一条
        </Button>
        <Button size="sm" variant="secondary" isDisabled={unread === 0} onPress={() => setUnread((n) => Math.max(0, n - 1))}>
          读掉一条
        </Button>
      </Stack>
    </Grid>
  );
}

/**
 * 窄容器下标签栏宽度不足 420px 时自动收起为下拉选择器。
 */
export function Collapsed() {
  return (
    <div style={{ maxWidth: 280 }}>
      <Tabs>
        <TabList aria-label="图纸专业分区" collapse={420}>
          <Tab id="site">总图</Tab>
          <Tab id="structure">结构</Tab>
          <Tab id="plumbing">给排水</Tab>
          <Tab id="notes">说明</Tab>
        </TabList>
        <TabPanel id="site">场区坐标定位、道路标高与管网综合规划。</TabPanel>
        <TabPanel id="structure">基础、柱网、梁板配筋及节点大样图。</TabPanel>
        <TabPanel id="plumbing">给水、排水及消防喷淋系统平面与系统图。</TabPanel>
        <TabPanel id="notes">设计变更汇总与竣工验收签章清单。</TabPanel>
      </Tabs>
    </div>
  );
}
