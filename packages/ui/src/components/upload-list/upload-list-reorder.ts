import type { UploadItem } from "./upload-list";

/** 受控排序：保留文件对象和状态，只移动一项。无效目标、上传中的文件或顺序未变时返回原数组。 */
export function reorderUploads(items: UploadItem[], id: string, targetId: string, position: "before" | "after") {
  const moving = items.find((item) => item.id === id);
  if (!moving || moving.status === "uploading" || id === targetId || !items.some((item) => item.id === targetId)) return items;
  const rest = items.filter((item) => item.id !== id);
  const target = rest.findIndex((item) => item.id === targetId);
  const next = [...rest];
  next.splice(target + (position === "after" ? 1 : 0), 0, moving);
  return next.every((item, i) => item === items[i]) ? items : next;
}
