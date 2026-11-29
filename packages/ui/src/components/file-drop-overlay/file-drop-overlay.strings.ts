import { defineStrings } from "../../lib/i18n";

export const fileDropOverlayStrings = defineStrings(
  {
    label: "松开即可上传",
    rejected: ({ count }: { count: number }) => `${count} 个文件类型不支持，已忽略`,
  },
  {
    label: "Drop to upload",
    rejected: ({ count }: { count: number }) => `${count} ${count === 1 ? "file was" : "files were"} ignored: unsupported type`,
  },
);
