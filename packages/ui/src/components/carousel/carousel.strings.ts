import { defineStrings } from "../../lib/i18n";

export const carouselStrings = defineStrings(
  {
    label: "轮播",
    role: "轮播",
    slideRole: "幻灯片",
    previous: "上一张",
    next: "下一张",
    pause: "暂停自动播放",
    play: "开始自动播放",
    select: "选择幻灯片",
    empty: "暂无内容",
    slide: ({ position, total, label }: { position: number; total: number; label?: string }) =>
      `第 ${position} 张，共 ${total} 张${label ? `：${label}` : ""}`,
    go: ({ position }: { position: number }) => `显示第 ${position} 张`,
  },
  {
    label: "Carousel",
    role: "carousel",
    slideRole: "slide",
    previous: "Previous slide",
    next: "Next slide",
    pause: "Pause automatic rotation",
    play: "Start automatic rotation",
    select: "Choose a slide",
    empty: "Nothing to display",
    slide: ({ position, total, label }: { position: number; total: number; label?: string }) =>
      `${position} of ${total}${label ? `: ${label}` : ""}`,
    go: ({ position }: { position: number }) => `Show slide ${position}`,
  },
);
