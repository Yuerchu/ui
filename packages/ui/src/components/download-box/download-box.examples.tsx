"use client";

import { useState } from "react";
import { DownloadBox } from "./download-box";

const SOURCES = [
  { id: "local", label: "官网直连", href: "#download-local", note: "国内高速节点" },
  { id: "mirror-east", label: "华东镜像", href: "#download-mirror-east", code: "k7m2" },
  { id: "pan-ent", label: "企业网盘", href: "#download-pan-ent", code: "x93q", note: "需要登录企业账号" },
];

/**
 * 工业零件选型手册与 3D 图纸包下载：展示文件元信息、三个下载渠道、可复制提取码、剩余次数与在线预览。
 */
export function Basic() {
  const [remaining, setRemaining] = useState(2);
  return (
    <div style={{ width: "min(100%, 36rem)" }}>
      <DownloadBox
        sources={SOURCES}
        meta={[
          { label: "文件大小", value: "128 MB" },
          { label: "版本", value: "v2.4.1" },
          { label: "更新时间", value: "2026-11-08" },
        ]}
        remaining={remaining}
        onDownload={() => setRemaining((n) => Math.max(0, n - 1))}
        demoHref="#demo"
        footer="解压密码为产品系列前缀（例如 SFU）。"
      />
    </div>
  );
}

/**
 * 单文件下载：仅展示单个下载入口与文件大小，不显示剩余次数与在线演示。
 */
export function Single() {
  return (
    <div style={{ width: "min(100%, 36rem)" }}>
      <DownloadBox heading="特展导览手册" sources={[{ id: "pdf", label: "下载导览图（PDF）", href: "#pdf" }]} meta={[{ label: "文件大小", value: "2.3 MB" }]} />
    </div>
  );
}
