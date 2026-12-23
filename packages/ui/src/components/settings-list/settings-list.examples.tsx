"use client";

import { useState } from "react";
import { BellIcon, CopyIcon, DownloadIcon } from "../../lib/icons";
import { Card } from "../card/card";
import { Grid } from "../grid/grid";
import { ListBoxItem } from "../listbox/listbox";
import { Select } from "../select/select";
import { Switch } from "../switch/switch";
import { TextField } from "../text-field/text-field";
import { SettingsGroup, SettingsNavRow, SettingsRow } from "./settings-list";

/**
 * 通用设置示例：包含无外框行内选择器、开关与窄屏底部面板选择器。
 */
export function Basic() {
  const [theme, setTheme] = useState<string | number | null>("system");
  return (
    <SettingsGroup heading="通用" description="这些设置仅对当前设备生效。" variant="card">
      <SettingsRow label="外观">
        <Select selectedKey={theme} onSelectionChange={setTheme} size="sm">
          <ListBoxItem id="light">浅色</ListBoxItem>
          <ListBoxItem id="dark">深色</ListBoxItem>
          <ListBoxItem id="system">跟随系统</ListBoxItem>
        </Select>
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
      <SettingsRow label="下载速率限制" description="配置本机网络入站流量上限，窄屏点击时以底部面板选择。">
        <Select defaultSelectedKey="unlimited" mobile="sheet">
          <ListBoxItem id="unlimited">无限制</ListBoxItem>
          <ListBoxItem id="256k">256kbps</ListBoxItem>
          <ListBoxItem id="1m">1Mbps</ListBoxItem>
          <ListBoxItem id="5m">5Mbps</ListBoxItem>
        </Select>
      </SettingsRow>
    </SettingsGroup>
  );
}

/**
 * 多组开票设置叠放展示：文本项配合 `mobile="sheet"` 在桌面端直接输入、在窄屏移动端点击整行弹出底部编辑面板。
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
          <TextField defaultValue="沈知行" size="sm" mobile="sheet" />
        </SettingsRow>
        <SettingsRow label="默认税率" layout="inline">
          <Select variant="outline" defaultSelectedKey="6" size="sm">
            <ListBoxItem id="3">3%</ListBoxItem>
            <ListBoxItem id="6">6%</ListBoxItem>
            <ListBoxItem id="13">13%</ListBoxItem>
          </Select>
        </SettingsRow>
        <SettingsRow label="开票备注" description="会附在每张电子发票底部的说明区域，适合较宽的输入控件。" layout="stacked">
          <TextField defaultValue="如有疑问请联系财务邮箱" size="sm" mobile="sheet" />
        </SettingsRow>
      </SettingsGroup>
    </Grid>
  );
}

/**
 * 整行可点的导航行与动作行：支持前置图标、右侧摘要值以及自定义尾标图标，无需在右侧额外摆放按钮。
 */
export function NavigationRows() {
  const kinds = ["工作邮箱", "备用邮箱"] as const;
  const [current, setCurrent] = useState<(typeof kinds)[number]>("工作邮箱");
  const [addresses, setAddresses] = useState({ 工作邮箱: "lin@example.com", 备用邮箱: "team@example.com" });
  const [copied, setCopied] = useState(false);
  return (
    <Grid gap={6} style={{ width: "100%" }}>
      <SettingsGroup heading="诊断与详情">
        <SettingsNavRow
          icon={<DownloadIcon />}
          label="应用日志"
          description="查看本机最近的运行日志。"
          value="12 条"
          onPress={() => {}}
        />
        <SettingsNavRow
          icon={<CopyIcon />}
          label="版本与环境信息"
          description="反馈问题时一并附上，省去来回确认。"
          value={copied ? "已复制" : "v2.4.0"}
          trailing={<CopyIcon />}
          onPress={() => setCopied(true)}
        />
      </SettingsGroup>
      <SettingsGroup heading="收件地址">
        {kinds.map((kind) => (
          <SettingsNavRow
            key={kind}
            icon={<BellIcon />}
            label={kind}
            description={addresses[kind]}
            isCurrent={current === kind}
            onPress={() => setCurrent(kind)}
          />
        ))}
        <SettingsRow label={`${current}地址`}>
          <TextField
            type="email"
            value={addresses[current]}
            onChange={(value) => setAddresses((prev) => ({ ...prev, [current]: value }))}
          />
        </SettingsRow>
      </SettingsGroup>
    </Grid>
  );
}

/**
 * 无外框形态（`variant="plain"`）：放入已有 `Card`、对话框或抽屉时去掉外框，避免卡片套卡片。
 */
export function PlainInsideCard() {
  return (
    <Card heading="播放与缓存" description="嵌在卡片内时使用无外框设置分组。">
      <SettingsGroup variant="plain">
        <SettingsRow label="离线缓存播客" description="在无线网络下自动缓存订阅节目的最新一集。">
          <Switch defaultSelected />
        </SettingsRow>
        <SettingsRow label="默认音质">
          <Select defaultSelectedKey="high">
            <ListBoxItem id="standard">标准</ListBoxItem>
            <ListBoxItem id="high">高品</ListBoxItem>
            <ListBoxItem id="lossless">无损</ListBoxItem>
          </Select>
        </SettingsRow>
      </SettingsGroup>
    </Card>
  );
}

/**
 * 不写 heading：整组直接是一张卡片，适用于周围已有页面标题或抽屉标题的场景。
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
