"use client";

import { useState } from "react";
import { DialogTrigger } from "react-aria-components";
import { Badge } from "../badge/badge";
import { Button } from "../button/button";
import { Card } from "../card/card";
import { CopyButton } from "../copy-button/copy-button";
import { Drawer } from "../drawer/drawer";
import { Link } from "../link/link";
import { RelativeTime } from "../relative-time/relative-time";
import { Stack } from "../stack/stack";
import { Tray, TrayPanel } from "../tray/tray";
import { DescriptionItem, DescriptionList } from "./description-list";

const NOW = new Date(Date.UTC(2026, 11, 7, 10, 0));
const CREATED_AT = new Date(Date.UTC(2026, 11, 7, 7, 30));

/**
 * 默认横排（`layout="horizontal"`、`variant="plain"`、`size="md"`）：支持徽章、复制按钮、链接、相对时间以及空值统一回退为“—”。
 */
export function Basic() {
  return (
    <DescriptionList aria-label="工单详情" layout="horizontal" variant="plain" size="md">
      <DescriptionItem label="运单编号">
        <span>SF-20261207-0492</span>
        <CopyButton value="SF-20261207-0492" iconOnly variant="ghost" size="sm" label="复制运单编号" />
      </DescriptionItem>
      <DescriptionItem label="当前状态">
        <Badge tone="success">已装车发运</Badge>
      </DescriptionItem>
      <DescriptionItem label="负责调度">陈志远</DescriptionItem>
      <DescriptionItem label="创建时间">
        <RelativeTime date={CREATED_AT} now={NOW} timeZone="Asia/Shanghai" />
      </DescriptionItem>
      <DescriptionItem label="电子回单">
        <Link href="#receipt">查看签收联</Link>
      </DescriptionItem>
      <DescriptionItem label="异常处理备注">{null}</DescriptionItem>
    </DescriptionList>
  );
}

/**
 * 多列网格与线框形态（`layout="grid"`、`variant="bordered"`），宽容器三列排布，长字段通过 `span={2}` 跨列。
 */
export function GridBordered() {
  return (
    <DescriptionList aria-label="订单汇总" layout="grid" columns={3} variant="bordered" size="md">
      <DescriptionItem label="客户单位">澄明冷链物流</DescriptionItem>
      <DescriptionItem label="计费方式" description="按实际体积重量核算">
        月结对账
      </DescriptionItem>
      <DescriptionItem label="核定件数">48 件</DescriptionItem>
      <DescriptionItem label="起运站点">苏州工业园二号仓</DescriptionItem>
      <DescriptionItem label="目的地址" span={2}>
        上海市嘉定区安亭镇物流园北门 6 号月台（冷链专属通道）
      </DescriptionItem>
    </DescriptionList>
  );
}

/**
 * 竖排与紧凑尺寸（`layout="vertical"`、`size="sm"`），配合 `isLoading` 展示骨架态：名称保持可见，值切为占位骨架。
 */
export function VerticalAndLoading() {
  const [isLoading, setLoading] = useState(true);
  return (
    <Stack gap={3} style={{ width: "100%", maxWidth: 420 }}>
      <Stack direction="horizontal">
        <Button variant="secondary" size="sm" onPress={() => setLoading((v) => !v)}>
          {isLoading ? "模拟加载完成" : "切换加载态"}
        </Button>
      </Stack>
      <DescriptionList aria-label="车辆信息" layout="vertical" variant="bordered" size="sm" isLoading={isLoading}>
        <DescriptionItem label="车牌号" skeletonWidth="45%">
          苏E·8921D
        </DescriptionItem>
        <DescriptionItem label="车厢温度" skeletonWidth="30%">
          2.6 °C
        </DescriptionItem>
        <DescriptionItem label="承运班次" skeletonWidth="70%">
          华东冷链夜班 #14
        </DescriptionItem>
      </DescriptionList>
    </Stack>
  );
}

/**
 * 嵌入 `Card`、`Tray` 与 `Drawer`：窄容器里横排会自动折为竖排，无需额外响应式代码。
 */
export function InContainers() {
  return (
    <Stack gap={4} style={{ width: "100%" }}>
      <Card heading="放进卡片" headingLevel={3}>
        <DescriptionList size="sm">
          <DescriptionItem label="结算周期">2026 年 11 月</DescriptionItem>
          <DescriptionItem label="应付金额">¥18,640.00</DescriptionItem>
          <DescriptionItem label="发票状态">
            <Badge tone="neutral">待开具</Badge>
          </DescriptionItem>
        </DescriptionList>
      </Card>

      <Tray heading="放进托盘" headingLevel={3}>
        <TrayPanel>
          <DescriptionList size="sm" labelWidth={96}>
            <DescriptionItem label="温控设备">TC-409</DescriptionItem>
            <DescriptionItem label="最近上报">
              <RelativeTime date={CREATED_AT} now={NOW} timeZone="Asia/Shanghai" />
            </DescriptionItem>
            <DescriptionItem label="告警次数">{0}</DescriptionItem>
          </DescriptionList>
        </TrayPanel>
      </Tray>

      <div>
        <DialogTrigger>
          <Button variant="secondary" size="sm">
            在抽屉中查看详情
          </Button>
          <Drawer heading="运单详情" size="sm">
            <DescriptionList size="sm">
              <DescriptionItem label="运单编号">SF-20261207-0492</DescriptionItem>
              <DescriptionItem label="状态">
                <Badge tone="success">已装车</Badge>
              </DescriptionItem>
              <DescriptionItem label="承运司机">周建华</DescriptionItem>
              <DescriptionItem label="备注">{undefined}</DescriptionItem>
            </DescriptionList>
          </Drawer>
        </DialogTrigger>
      </div>
    </Stack>
  );
}
