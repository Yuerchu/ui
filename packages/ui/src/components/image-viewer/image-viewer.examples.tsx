"use client";

import { useState } from "react";
import { Button as AriaButton } from "react-aria-components";
import { Button } from "../button/button";
import type { ImageViewerImage } from "./image-viewer";
import { ImageViewer } from "./image-viewer";
import { Stack } from "../stack/stack";

// 示例实拍图占位使用内联 SVG 生成，不依赖外部图片资源
const inspection = (bg: string, ring: string, core: string) =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="800" viewBox="0 0 1200 800"><rect width="1200" height="800" fill="${bg}"/><rect x="180" y="130" width="840" height="540" rx="36" fill="${ring}" opacity="0.22"/><circle cx="600" cy="400" r="190" fill="none" stroke="${ring}" stroke-width="28"/><circle cx="600" cy="400" r="105" fill="${core}"/></svg>`,
  )}`;

const images: ImageViewerImage[] = [
  { id: "body", src: inspection("#e2e8f0", "#1e293b", "#334155"), alt: "二手银黑配色微单相机机身正面细节，卡口外圈漆面完整", title: "机身正面成色.jpg" },
  { id: "mount", src: inspection("#fef3c7", "#78350f", "#d97706"), alt: "相机金属卡口与电子触点特写，无磨损或氧化痕迹", title: "卡口触点细节.jpg" },
  { id: "finder", src: inspection("#1e293b", "#cbd5e1", "#38bdf8"), alt: "相机光学取景器透视检查画面，镜片内部洁净无灰尘", title: "取景器通透度.jpg" },
];

function Gallery({ withActions = false }: { withActions?: boolean }) {
  const [open, setOpen] = useState<string | null>(null);
  const [cover, setCover] = useState("body");
  return (
    <Stack direction="horizontal" wrap style={{ width: "100%" }}>
      {images.map((image) => (
        <AriaButton key={image.id} onPress={() => setOpen(image.id)} aria-label={`查看${image.title}`}
          style={{ padding: 0, border: "1px solid var(--border)", borderRadius: "var(--radius-item)", overflow: "hidden", background: "none", cursor: "zoom-in" }}>
          <img src={image.src} alt="" width={144} height={96} style={{ display: "block" }} />
        </AriaButton>
      ))}
      <ImageViewer images={images} isOpen={open !== null} defaultSelectedKey={open ?? undefined}
        onOpenChange={(value) => { if (!value) setOpen(null); }}
        actions={withActions ? (image) => (
          // 不在按下后禁用：禁用会让焦点掉出灯箱
          <Button variant="ghost" size="sm" onPress={() => setCover(image.id)}>
            {cover === image.id ? "已是封面" : "设为封面"}
          </Button>
        ) : undefined} />
    </Stack>
  );
}

/** 二手相机验机实拍图预览：点击缩略图全屏查看，支持缩放、旋转与左右切图。 */
export function Basic() {
  return <Gallery />;
}

/** 标题栏扩展操作：通过 `actions` 传入“设为封面”按钮作用于当前图片。 */
export function WithActions() {
  return <Gallery withActions />;
}
