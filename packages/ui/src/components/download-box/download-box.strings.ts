import { defineStrings } from "../../lib/i18n";

export const downloadBoxStrings = defineStrings(
  {
    heading: "资源下载",
    sources: "下载地址",
    code: "提取码",
    copyCode: (v: { source: string }) => `复制${v.source}的提取码`,
    codeCopied: "提取码已复制",
    remaining: (v: { count: string }) => `今天还能下载 ${v.count} 次`,
    exhausted: "今日下载次数已用完，请明天再试",
    demo: "在线演示",
  },
  {
    heading: "Downloads",
    sources: "Download links",
    code: "Access code",
    copyCode: (v: { source: string }) => `Copy access code for ${v.source}`,
    codeCopied: "Access code copied",
    remaining: (v: { count: string }) => `${v.count} downloads left today`,
    exhausted: "Daily download limit reached. Please try again tomorrow",
    demo: "Live demo",
  },
);
