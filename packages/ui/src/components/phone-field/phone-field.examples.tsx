"use client";

import { useState } from "react";
import { Grid } from "../grid/grid";
import type { PhoneValue } from "./phone-field";
import { PhoneField } from "./phone-field";

/**
 * 就诊人手机号（默认 `countryDisplay="flag"`）：三合一拼接外框，点开左侧旗帜可搜索国家或区号；粘贴“+1 415 555 2671”自动切国，失焦校验并输出 E.164。
 */
export function Basic() {
  const [value, setValue] = useState<PhoneValue | null>(null);
  return (
    <Grid gap={2} style={{ width: 420, maxWidth: "100%" }}>
      <PhoneField
        label="就诊人手机号"
        isRequired
        priorityCountries={["CN", "HK", "TW", "US"]}
        placeholder="输入手机号"
        onChange={setValue}
        description="用于接收门诊预约通知与叫号提醒。"
      />
      <p style={{ margin: 0 }}>value = {value ? JSON.stringify(value) : "—"}</p>
    </Grid>
  );
}

/**
 * 国家展示模式：支持仅旗帜（`flag`）、两位代码（`code`）、仅文字（`text`）与旗帜加文字（`both`）四种配置。
 */
export function CountryDisplayModes() {
  return (
    <Grid style={{ width: 420, maxWidth: "100%" }}>
      <PhoneField label="仅显示旗帜（flag）" countryDisplay="flag" defaultValue="+8613800138000" />
      <PhoneField label="仅显示代码（code）" countryDisplay="code" defaultValue="+85291234567" />
      <PhoneField label="仅显示文字（text）" countryDisplay="text" defaultValue="+81312345678" />
      <PhoneField label="旗帜加文字（both）" countryDisplay="both" defaultValue="+14155552671" />
    </Grid>
  );
}

/**
 * 受控回显与三种尺寸：从 E.164 国际格式自动还原国家/地区与本地号码，同时展示禁用状态。
 */
export function Sizes() {
  const [phone, setPhone] = useState<string | null>("+14155552671");
  return (
    <Grid style={{ width: 420, maxWidth: "100%" }}>
      <PhoneField size="sm" label="寄件人电话" value={phone} onChange={(v) => setPhone(v.e164)} />
      <PhoneField size="md" label="收件人电话" defaultValue="+8613800138000" />
      <PhoneField size="lg" label="紧急联系人电话" defaultValue="+442071838750" isDisabled />
    </Grid>
  );
}
