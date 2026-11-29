"use client";

import { useState } from "react";
import type { PhoneValue } from "./phone-field";
import { PhoneField } from "./phone-field";

/**
 * 就诊人手机号：输入时自动按所属国家/地区分段，粘贴“+1 415 555 2671”等国际号码会自动切换国家；失焦时校验有效性并输出 E.164 格式。
 */
export function Basic() {
  const [value, setValue] = useState<PhoneValue | null>(null);
  return (
    <div style={{ display: "grid", gap: 8, width: 420, maxWidth: "100%" }}>
      <PhoneField label="就诊人手机号" isRequired priorityCountries={["CN", "HK", "TW", "US"]} onChange={setValue} description="用于接收门诊预约通知与叫号提醒。" />
      <p style={{ margin: 0 }}>value = {value ? JSON.stringify(value) : "—"}</p>
    </div>
  );
}

/**
 * 受控回显与三种尺寸：从 E.164 国际格式自动还原国家/地区与本地号码，同时展示禁用状态。
 */
export function Sizes() {
  const [phone, setPhone] = useState<string | null>("+14155552671");
  return (
    <div style={{ display: "grid", gap: 12, width: 420, maxWidth: "100%" }}>
      <PhoneField size="sm" label="寄件人电话" value={phone} onChange={(v) => setPhone(v.e164)} />
      <PhoneField size="md" label="收件人电话" defaultValue="+8613800138000" />
      <PhoneField size="lg" label="紧急联系人电话" defaultValue="+442071838750" isDisabled />
    </div>
  );
}
