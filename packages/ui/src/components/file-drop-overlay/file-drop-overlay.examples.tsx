"use client";

import { useState } from "react";
import { FileDropOverlay } from "./file-drop-overlay";

/**
 * 从系统拖入图片到窗口任意位置并松开，仅接收图片类型的实验室设备铭牌或检测单照片。
 */
export function Basic() {
  const [names, setNames] = useState<string[]>([]);
  return (
    <div>
      <FileDropOverlay acceptedFileTypes={["image/*"]} description="仅支持上传设备铭牌或检测单图片" onDrop={(files) => setNames(files.map((file) => file.name))} />
      <p role="status">{names.length ? `收到 ${names.join("、")}` : "把图片拖进窗口"}</p>
    </div>
  );
}
