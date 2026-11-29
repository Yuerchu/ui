"use client";

import { useState } from "react";
import { UIProvider } from "../../lib/ui-provider";
import { LanguageSwitcher } from "./language-switcher";

/**
 * 切换语言后写回 `UIProvider`（此处用局部 `UIProvider` 演示，实际应用中通常写回根节点并保存偏好）。
 */
export function Basic() {
  const [locale, setLocale] = useState("zh-CN");
  return (
    <UIProvider locale={locale}>
      <div style={{ display: "grid", gap: 12, width: 260 }}>
        <LanguageSwitcher locales={["zh-CN", "en-US"]} value={locale} onChange={setLocale} />
        <p style={{ margin: 0 }}>locale = {locale}</p>
      </div>
    </UIProvider>
  );
}

/**
 * 同一语言存在多个地区变体时自动附带地区区分（例如“中文（中国）”“中文（台灣）”），仅有一种时只显示语言名称。
 */
export function Many() {
  const [locale, setLocale] = useState("zh-CN");
  return <LanguageSwitcher aria-label="界面语言" size="sm" locales={["zh-CN", "zh-TW", "en-US", "ja-JP", "de-DE"]} value={locale} onChange={setLocale} />;
}

/**
 * 三种控件尺寸，与 `Select` 保持一致。
 */
export function Sizes() {
  return (
    <div style={{ display: "grid", gap: 12, width: 260 }}>
      <LanguageSwitcher aria-label="语言（小）" size="sm" locales={["zh-CN", "en-US"]} value="zh-CN" />
      <LanguageSwitcher aria-label="语言（中）" size="md" locales={["zh-CN", "en-US"]} value="zh-CN" />
      <LanguageSwitcher aria-label="语言（大）" size="lg" locales={["zh-CN", "en-US"]} value="zh-CN" />
    </div>
  );
}
