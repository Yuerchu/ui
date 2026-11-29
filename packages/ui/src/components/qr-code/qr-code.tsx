"use client";

import QRCodeLib from "qrcode";
import type { ReactNode, Ref } from "react";
import { useRef } from "react";
import { announce } from "../../lib/announce";
import { useStrings } from "../../lib/i18n";
import { Button } from "../button/button";
import { qrCodeStrings } from "./qr-code.strings";
import "./qr-code.css";

/**
 * 将文本或链接编码为可扫描的二维码，适用于单据核验、两步验证、页面分享与扫码登录。
 * 图案始终保持白底深色模块以适配暗色界面，并支持在中心叠加小型标志。
 *
 * @packageDocumentation
 * @category 展示
 * @status 实验中
 */

/** 规范要求的安静区：四周留 4 个模块 */
const QUIET = 4;

export interface QRCodeProps {
  /** 要编码的原文，例如核验链接、`otpauth` 地址或分享网址。 */
  value: string;
  /**
   * 读屏名称，用于说明二维码用途，例如“干线面单核验二维码”。
   * @default "二维码"
   */
  label?: string;
  /** 居中叠加的小型标志。传入后会在中心留白并将纠错等级升至 `H`，标志不宜超过二维码边长的五分之一。 */
  logo?: ReactNode;
  /**
   * 二维码边长（单位为像素）。
   * @default 192
   */
  size?: number;
  /**
   * 是否展示“下载二维码”按钮；传入文件名字符串时将其作为下载文件名（建议带 `.png` 后缀）。
   * 导出的 PNG 仅保留白底码图与中心留白区域，不包含叠加的页面元素，扫码仍可识别。
   */
  download?: boolean | string;
  /** 根元素上的类名。 */
  className?: string;
  /** 指向根元素。 */
  ref?: Ref<HTMLDivElement>;
}

function symbol(value: string, level: "M" | "H") {
  const qr = QRCodeLib.create(value, { errorCorrectionLevel: level });
  const n = qr.modules.size;
  const hole = level === "H" ? Math.max(1, Math.floor(n * 0.22)) : 0;
  const origin = Math.floor((n - hole) / 2);
  let path = "";
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      if (!qr.modules.data[y * n + x]) continue;
      if (hole && x >= origin && x < origin + hole && y >= origin && y < origin + hole) continue;
      path += `M${x + QUIET} ${y + QUIET}h1v1h-1z`;
    }
  }
  return { cells: n + QUIET * 2, path };
}

/**
 * 基于 `qrcode` 库生成高对比度 SVG 二维码，默认纠错等级为 `M`，传入 `logo` 时提升至 `H`。
 * 当内容为空或超出编码容量时显示“无法生成二维码”，不渲染残缺图形。
 */
export function QRCode({ value, label, logo, size = 192, download, className, ref }: QRCodeProps) {
  const t = useStrings(qrCodeStrings);
  const svgRef = useRef<SVGSVGElement>(null);
  const name = label ?? t.label;
  let drawn: { cells: number; path: string } | null = null;
  if (value) {
    try {
      drawn = symbol(value, logo ? "H" : "M");
    } catch {
      drawn = null;
    }
  }
  const save = async () => {
    const svg = svgRef.current;
    if (!svg) return;
    const xml = new XMLSerializer().serializeToString(svg);
    const url = URL.createObjectURL(new Blob([xml], { type: "image/svg+xml" }));
    try {
      const image = new Image();
      image.src = url;
      await image.decode();
      const canvas = document.createElement("canvas");
      canvas.width = size * 2;
      canvas.height = size * 2;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
      const link = document.createElement("a");
      link.href = canvas.toDataURL("image/png");
      link.download = typeof download === "string" ? download : "qr-code.png";
      link.click();
      announce(t.downloaded);
    } finally {
      URL.revokeObjectURL(url);
    }
  };
  return (
    <div ref={ref} className={className ? `ui-qr-code ${className}` : "ui-qr-code"} data-size={size}>
      {drawn ? (
        <div className="ui-qr-code__figure">
          <svg ref={svgRef} className="ui-qr-code__svg" style={{ width: size, height: size }} viewBox={`0 0 ${drawn.cells} ${drawn.cells}`} role="img" aria-label={name}>
            <rect className="ui-qr-code__bg" width={drawn.cells} height={drawn.cells} />
            <path className="ui-qr-code__module" d={drawn.path} />
          </svg>
          {logo ? <div className="ui-qr-code__logo">{logo}</div> : null}
        </div>
      ) : (
        <p className="ui-qr-code__failed">{t.failed}</p>
      )}
      {download && drawn ? (
        <Button variant="secondary" size="sm" onPress={save}>
          {t.download}
        </Button>
      ) : null}
    </div>
  );
}
