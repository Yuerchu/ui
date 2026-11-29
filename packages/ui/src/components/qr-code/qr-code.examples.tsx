"use client";

import { QRCode } from "./qr-code";

/**
 * 干线运单核验链接，始终保持白底深色模块以便暗色界面也能扫码。
 */
export function Basic() {
  return <QRCode value="https://ops.yuerchu.cn/waybill/SF2026112008" label="干线面单核验二维码" />;
}

/**
 * 居中叠加小型标志时，中心自动留白并将纠错等级升至 `H`。
 */
export function WithLogo() {
  return (
    <QRCode
      value="otpauth://totp/%E4%BA%91%E4%BB%93%E8%B0%83%E5%BA%A6:cheng@yuerchu.cn?secret=JBSWY3DPEHPK3PXP&issuer=%E4%BA%91%E4%BB%93%E8%B0%83%E5%BA%A6"
      label="调度后台两步验证二维码"
      logo={<span style={{ font: "var(--text-caption)" }}>运</span>}
    />
  );
}

/**
 * 开启下载按钮后可将二维码导出为 PNG，文件名由 `download` 指定。
 */
export function Downloadable() {
  return <QRCode value="https://ops.yuerchu.cn/dispatch/line-08" label="干线班次签到二维码" download="line-08-checkin.png" />;
}
