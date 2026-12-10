"use client";

import { useState } from "react";
import { ListBoxItem } from "../listbox/listbox";
import { Segment, SegmentedControl } from "../segmented-control/segmented-control";
import { Select } from "../select/select";
import { Switch } from "../switch/switch";
import { TextField } from "../text-field/text-field";
import { SettingsGroup, SettingsNavRow, SettingsRow } from "./settings-list";
import { Grid } from "../grid/grid";

/**
 * 桌面端通用设置，包含分段选择、开关与下拉选择控件。
 */
export function Basic() {
  const [theme, setTheme] = useState<string | number>("system");
  return (
    <SettingsGroup heading="通用" description="这些设置仅对当前设备生效。">
      <SettingsRow label="外观">
        <SegmentedControl selectedKey={theme} onSelectionChange={setTheme} size="sm">
          <Segment id="light">浅色</Segment>
          <Segment id="dark">深色</Segment>
          <Segment id="system">跟随系统</Segment>
        </SegmentedControl>
      </SettingsRow>
      <SettingsRow label="发送消息" description="关闭后使用 ⌘ / Ctrl + Enter 发送，按 Enter 换行。">
        <Switch defaultSelected />
      </SettingsRow>
      <SettingsRow label="语言">
        <Select defaultSelectedKey="zh" size="sm">
          <ListBoxItem id="zh">简体中文</ListBoxItem>
          <ListBoxItem id="en">English</ListBoxItem>
        </Select>
      </SettingsRow>
    </SettingsGroup>
  );
}

/**
 * 多组开票设置叠放展示，行内可放置开关或文本输入框。
 */
export function Groups() {
  return (
    <Grid gap={6} style={{ width: "100%" }}>
      <SettingsGroup heading="开票提醒">
        <SettingsRow label="开票成功邮件通知" description="电子发票开具完成后向购方预留邮箱发送回执。">
          <Switch />
        </SettingsRow>
        <SettingsRow label="余票不足桌面提醒">
          <Switch defaultSelected />
        </SettingsRow>
      </SettingsGroup>
      <SettingsGroup heading="开票人信息">
        <SettingsRow label="默认开票人" description="新开具发票时自动填入的开票人姓名。" layout="inline">
          <TextField defaultValue="沈知行" size="sm" />
        </SettingsRow>
        <SettingsRow label="开票备注" description="会附在每张电子发票底部的说明区域，适合较宽的输入控件。" layout="stacked">
          <TextField defaultValue="如有疑问请联系财务邮箱" size="sm" />
        </SettingsRow>
      </SettingsGroup>
    </Grid>
  );
}

/** 点击导航行切换待编辑的收件地址，输入框放在独立的控件行内，不嵌套在导航按钮中。 */
export function NavigationRows() {
  const kinds = ["工作邮箱", "备用邮箱"] as const;
  const [current, setCurrent] = useState<(typeof kinds)[number]>("工作邮箱");
  const [addresses, setAddresses] = useState({ 工作邮箱: "lin@example.com", 备用邮箱: "team@example.com" });
  return (
    <SettingsGroup heading="收件地址">
      {kinds.map((kind) => (
        <SettingsNavRow key={kind} label={kind} description={addresses[kind]}
          isCurrent={current === kind} onPress={() => setCurrent(kind)} />
      ))}
      <SettingsRow label={`${current}地址`}>
        <TextField type="email" value={addresses[current]}
          onChange={(value) => setAddresses((prev) => ({ ...prev, [current]: value }))} />
      </SettingsRow>
    </SettingsGroup>
  );
}

/**
 * 不写 heading：整组直接是一张卡片。用在周围已经有标题的地方——子页面的标题、
 * 抽屉的标题；这时再写一组标题就是同一句话说两遍。
 */
export function NoHeading() {
  return (
    <SettingsGroup>
      <SettingsRow label="邮件通知" description="有人提到你、任务完成时发邮件。">
        <Switch />
      </SettingsRow>
      <SettingsRow label="桌面通知">
        <Switch defaultSelected />
      </SettingsRow>
    </SettingsGroup>
  );
}
