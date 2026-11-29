"use client";

import { useState } from "react";
import { UploadIcon } from "../../lib/icons";
import { Button } from "../button/button";
import { DropZone, FileTrigger } from "./drop-zone";

/**
 * 拖放区域：只接受图片，可以多选。点区域里任何地方都能选文件；类型不符的文件被过滤，原因显示在区域里（几秒后恢复）。
 */
export function Images() {
  const [files, setFiles] = useState<string[]>([]);
  return (
    <div>
      <DropZone
        acceptedFileTypes={["image/png", "image/jpeg"]}
        allowsMultiple
        description="支持 PNG、JPG，可以一次放多张。"
        onSelect={(list) => setFiles(list.map((f) => f.name))}
      />
      <p aria-live="polite">{files.length ? `已选择：${files.join("、")}` : ""}</p>
    </div>
  );
}

/**
 * 只能放一个文件（头像）：一次拖进几张时只收第一张，其余的在区域里提示。
 */
export function SingleFile() {
  const [file, setFile] = useState("");
  return (
    <div>
      <DropZone
        label="把头像拖到这里，或者"
        acceptedFileTypes={["image/png", "image/jpeg"]}
        description="一张 PNG 或 JPG。"
        onSelect={(list) => setFile(list[0]?.name ?? "")}
      />
      <p aria-live="polite">{file ? `头像：${file}` : ""}</p>
    </div>
  );
}

/**
 * 限制单文件体积（`maxSize`）与剩余可上传数量（`maxFiles`），超出规则的文件通过 `onReject` 统计拒绝次数（物流破损凭证上传场景）。
 */
export function Limits() {
  const [files, setFiles] = useState<string[]>([]);
  const [rejected, setRejected] = useState(0);
  const MAX = 3;
  return (
    <div>
      <DropZone
        allowsMultiple
        maxSize={1024 * 1024}
        maxFiles={MAX - files.length}
        description={`请上传物流破损凭证，单个不超过 1 MB，最多 ${MAX} 个（已选 ${files.length} 个）。`}
        onSelect={(list) => setFiles((all) => [...all, ...list.map((f) => f.name)])}
        onReject={(list) => setRejected((n) => n + list.length)}
      />
      <p>{files.length ? `已选：${files.join("、")}` : ""}</p>
      <p>{rejected ? `共拒绝 ${rejected} 个文件` : ""}</p>
    </div>
  );
}

/**
 * 只要一个按钮：FileTrigger 包住任意按钮。
 */
export function TriggerOnly() {
  const [name, setName] = useState("");
  return (
    <div>
      <FileTrigger acceptedFileTypes={[".pdf"]} onSelect={(files) => setName(files[0]?.name ?? "")}>
        <Button variant="secondary" icon={<UploadIcon />}>
          上传 PDF
        </Button>
      </FileTrigger>
      <p aria-live="polite">{name ? `已选择：${name}` : ""}</p>
    </div>
  );
}
