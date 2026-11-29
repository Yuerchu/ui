"use client";

import { Button } from "../button/button";
import { Radio, RadioGroup } from "./radio-group";

/**
 * 基础用法，在开票设置中选择发票类型并附带说明。
 */
export function Basic() {
  return (
    <RadioGroup label="发票类型" defaultValue="special">
      <Radio variant="default" value="normal" description="开具后自动发送至购方预留邮箱">
        增值税电子普通发票
      </Radio>
      <Radio value="special" description="支持进项税额抵扣，需核对开户行信息">
        增值税专用发票
      </Radio>
    </RadioGroup>
  );
}

/**
 * 横向排列，适合选项较少且名称简短的交付方式设置。
 */
export function Horizontal() {
  return (
    <RadioGroup label="回执交付方式" orientation="horizontal" defaultValue="email">
      <Radio value="email">邮箱推送</Radio>
      <Radio value="sms">短信通知</Radio>
      <Radio value="archive">企业网盘归档</Radio>
      <Radio value="paper" isDisabled>
        纸质邮寄（暂未开通）
      </Radio>
    </RadioGroup>
  );
}

/**
 * 表单必填校验与蓝色强调选中态。
 */
export function Required() {
  return (
    <form onSubmit={(e) => e.preventDefault()} data-control="accent">
      <RadioGroup label="纳税人身份" name="taxpayerType" isRequired errorMessage="请选择纳税人身份。">
        <Radio value="general">一般纳税人</Radio>
        <Radio value="small">小规模纳税人</Radio>
      </RadioGroup>
      <Button type="submit">下一步</Button>
    </form>
  );
}

/**
 * 卡片形态，用于需要对比说明与价格的方案选择。
 */
export function Cards() {
  return (
    <RadioGroup label="套餐" defaultValue="team" orientation="horizontal">
      <Radio variant="card" value="free" description="1 个项目，社区支持">
        免费
      </Radio>
      <Radio variant="card" value="team" description="不限项目，5 个成员，邮件支持">
        团队 ¥99 / 月
      </Radio>
      <Radio variant="card" value="business" description="单点登录、审计日志、专属支持" isDisabled>
        企业（联系销售）
      </Radio>
    </RadioGroup>
  );
}

/** 主题预览缩略图，使用固定预览色表现各主题样式，不随当前页面主题变化。 */
function ThemeThumb({ bg, panel, line, accent }: { bg: string; panel: string; line: string; accent: string }) {
  return (
    <svg viewBox="0 0 160 100" aria-hidden="true">
      <rect width="160" height="100" fill={bg} />
      <rect x="0" y="0" width="160" height="14" fill={panel} />
      <rect x="0" y="14" width="40" height="86" fill={panel} />
      <rect x="52" y="28" width="80" height="8" rx="4" fill={line} />
      <rect x="52" y="44" width="96" height="6" rx="3" fill={line} opacity="0.6" />
      <rect x="52" y="58" width="36" height="12" rx="6" fill={accent} />
    </svg>
  );
}

/**
 * 图选形态，用于桌面端或插件的界面主题切换。
 */
export function Images() {
  return (
    <RadioGroup label="界面主题" defaultValue="light" orientation="horizontal">
      <Radio value="light" variant="image" image={<ThemeThumb bg="#ffffff" panel="#f4f4f5" line="#d4d4d8" accent="#18181b" />}>
        亮色
      </Radio>
      <Radio value="dark" variant="image" image={<ThemeThumb bg="#18181b" panel="#27272a" line="#3f3f46" accent="#fafafa" />}>
        暗色
      </Radio>
      <Radio value="system" variant="image" description="跟随系统设置切换" image={<ThemeThumb bg="#f4f4f5" panel="#27272a" line="#a1a1aa" accent="#2563eb" />}>
        跟随系统
      </Radio>
    </RadioGroup>
  );
}
