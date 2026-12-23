"use client";

import { useState } from "react";
import type { Key } from "react-aria-components";
import { Button } from "../button/button";
import { ListBoxItem, ListBoxSection } from "../listbox/listbox";
import { Select } from "./select";

/**
 * 静态选项，医院门诊预约时选择就诊院区。
 */
export function Basic() {
  return (
    <Select label="就诊院区" placeholder="选择院区" defaultSelectedKey="east">
      <ListBoxItem id="east">东院区（门诊楼）</ListBoxItem>
      <ListBoxItem id="west">西院区（科研中心）</ListBoxItem>
      <ListBoxItem id="south">南院区（康复部）</ListBoxItem>
      <ListBoxItem id="north">北院区（急诊楼）</ListBoxItem>
    </Select>
  );
}

const SERVICES = [
  { id: "same-day", name: "当日达", description: "同城当日签收，适合紧急件" },
  { id: "next-morning", name: "次晨达", description: "次日 10:30 前送达" },
  { id: "standard", name: "标准快递", description: "常规陆运，1～3 天送达" },
  { id: "freight", name: "经济大件", description: "适合 20 kg 以上大件物资" },
];

/**
 * 动态选项附带说明文字，选中后触发器中仅展示主名称。
 */
export function WithDescription() {
  const [service, setService] = useState<Key | null>("standard");
  return (
    <Select label="寄件时效" items={SERVICES} selectedKey={service} onSelectionChange={setService} disabledKeys={["same-day"]}>
      {(item) => <ListBoxItem description={item.description}>{item.name}</ListBoxItem>}
    </Select>
  );
}

/**
 * 分组展示可选的实验室借用设备。
 */
export function Sections() {
  return (
    <Select label="借用设备" placeholder="选择设备">
      <ListBoxSection header="光学与显微">
        <ListBoxItem id="confocal">激光共聚焦显微镜</ListBoxItem>
        <ListBoxItem id="fluorescence">倒置荧光显微镜</ListBoxItem>
      </ListBoxSection>
      <ListBoxSection header="分析与离心">
        <ListBoxItem id="hplc">高效液相色谱仪</ListBoxItem>
        <ListBoxItem id="centrifuge">超速冷冻离心机</ListBoxItem>
      </ListBoxSection>
    </Select>
  );
}

/**
 * 开启 `selectionMode="multiple"` 后支持多选，勾选时弹层保持展开。
 */
export function Multiple() {
  return (
    <Select label="增值服务" selectionMode="multiple" placeholder="选择服务" defaultValue={["insured"]}>
      <ListBoxItem id="insured">保价服务</ListBoxItem>
      <ListBoxItem id="receipt">签收回单</ListBoxItem>
      <ListBoxItem id="cod">代收货款</ListBoxItem>
      <ListBoxItem id="scheduled">定时派送</ListBoxItem>
    </Select>
  );
}

/**
 * 三种控件尺寸对比。
 */
export function Sizes() {
  const options = (
    <>
      <ListBoxItem id="bag">小件袋</ListBoxItem>
      <ListBoxItem id="box">标准箱</ListBoxItem>
    </>
  );
  return (
    <>
      <Select size="sm" label="小" defaultSelectedKey="bag">
        {options}
      </Select>
      <Select size="md" label="中" defaultSelectedKey="bag">
        {options}
      </Select>
      <Select size="lg" label="大" defaultSelectedKey="bag">
        {options}
      </Select>
    </>
  );
}

/**
 * 表单必填校验，未选择时提交会在下方显示错误提示。
 */
export function Required() {
  return (
    <form onSubmit={(e) => e.preventDefault()}>
      <Select label="所属课题组" name="labGroup" isRequired placeholder="选择课题组" errorMessage="请选择所属课题组。">
        <ListBoxItem id="bio">分子生物实验室</ListBoxItem>
        <ListBoxItem id="chem">材料化学实验室</ListBoxItem>
        <ListBoxItem id="opt">光电检测实验室</ListBoxItem>
      </Select>
      <Button type="submit">下一步</Button>
    </form>
  );
}

/**
 * 禁用状态的下拉选择器。
 */
export function Disabled() {
  return (
    <Select label="挂号类别" isDisabled defaultSelectedKey="expert">
      <ListBoxItem id="normal">普通门诊</ListBoxItem>
      <ListBoxItem id="expert">专家门诊</ListBoxItem>
    </Select>
  );
}

/**
 * 可清除选择，适用于“不限”也是有效筛选条件的场景；聚焦触发器时按 `Delete` 或 `Backspace` 也可清除。
 */
export function Clearable() {
  return (
    <Select label="接诊医师" placeholder="全部医师" isClearable defaultValue="wang">
      <ListBoxItem id="wang">王建国主任医师</ListBoxItem>
      <ListBoxItem id="li">李华副主任医师</ListBoxItem>
      <ListBoxItem id="zhang">张敏主治医师</ListBoxItem>
    </Select>
  );
}

/**
 * 行内无框形态（`variant="inline"`）与窄屏底部面板（`mobile="sheet"`），适用于紧凑工具栏或移动端设置列表。
 */
export function InlineAndMobileSheet() {
  return (
    <>
      <Select variant="inline" aria-label="音频采样率" defaultSelectedKey="48k">
        <ListBoxItem id="44k">44.1 kHz</ListBoxItem>
        <ListBoxItem id="48k">48 kHz</ListBoxItem>
        <ListBoxItem id="96k">96 kHz</ListBoxItem>
      </Select>
      <Select label="网络下载速率限制" variant="outline" mobile="sheet" defaultSelectedKey="unlimited">
        <ListBoxItem id="unlimited">无限制</ListBoxItem>
        <ListBoxItem id="128k">128kbps</ListBoxItem>
        <ListBoxItem id="256k">256kbps</ListBoxItem>
        <ListBoxItem id="1m">1Mbps</ListBoxItem>
        <ListBoxItem id="5m">5Mbps</ListBoxItem>
      </Select>
    </>
  );
}
