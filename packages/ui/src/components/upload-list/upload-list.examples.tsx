"use client";

import { useEffect, useRef, useState } from "react";
import { DropZone } from "../drop-zone/drop-zone";
import type { UploadItem } from "./upload-list";
import { UploadList } from "./upload-list";
import { Grid } from "../grid/grid";

/**
 * 医院门诊预约附件上传的四种常见状态：有确定进度的上传中、不确定进度的上传中、已完成以及超出大小限制的失败状态。
 */
export function States() {
  const [items, setItems] = useState<UploadItem[]>([
    { id: "1", name: "血常规化验单.pdf", size: 2_400_000, status: "uploading", progress: 0.42 },
    { id: "2", name: "胸片影像_2026.dcm", size: 860_000, status: "uploading" },
    { id: "3", name: "医保结算单.png", size: 12_300, status: "done" },
    { id: "4", name: "手术知情同意书扫描.mov", size: 48_000_000, status: "error", error: "超过 20 MB" },
  ]);
  return (
    <UploadList
      items={items}
      onCancel={(id) => setItems((all) => all.filter((i) => i.id !== id))}
      onRetry={(id) => setItems((all) => all.map((i) => (i.id === id ? { ...i, status: "uploading", progress: 0, error: undefined } : i)))}
      onRemove={(id) => setItems((all) => all.filter((i) => i.id !== id))}
    />
  );
}

/**
 * 搭配 `DropZone` 模拟选择文件后的上传进度推进与失败重试（文件名中包含“失败”时会触发失败状态）。
 */
export function WithDropZone() {
  const [items, setItems] = useState<UploadItem[]>([]);
  const timers = useRef(new Map<string, ReturnType<typeof setInterval>>());
  useEffect(() => {
    const all = timers.current;
    return () => all.forEach(clearInterval);
  }, []);

  const start = (id: string, fail: boolean) => {
    clearInterval(timers.current.get(id));
    const timer = setInterval(() => {
      setItems((all) =>
        all.map((i) => {
          if (i.id !== id || i.status !== "uploading") return i;
          const progress = Math.min(1, (i.progress ?? 0) + 0.2);
          if (fail && progress >= 0.6) {
            clearInterval(timer);
            return { ...i, status: "error", error: "网络连接中断，请重试" };
          }
          if (progress >= 1) {
            clearInterval(timer);
            return { ...i, status: "done", progress: 1 };
          }
          return { ...i, progress };
        }),
      );
    }, 400);
    timers.current.set(id, timer);
  };

  return (
    <Grid style={{ width: "100%" }}>
      <DropZone
        allowsMultiple
        description="试试选一个名字里带“失败”的文件。"
        onSelect={(files) => {
          const added = files.map((f) => ({ id: crypto.randomUUID(), name: f.name, size: f.size, status: "uploading" as const, progress: 0 }));
          setItems((all) => [...all, ...added]);
          for (const item of added) start(item.id, item.name.includes("失败"));
        }}
      />
      {items.length ? (
        <UploadList
          items={items}
          onCancel={(id) => {
            clearInterval(timers.current.get(id));
            setItems((all) => all.filter((i) => i.id !== id));
          }}
          onRetry={(id) => {
            setItems((all) => all.map((i) => (i.id === id ? { ...i, status: "uploading", progress: 0, error: undefined } : i)));
            start(id, false);
          }}
          onRemove={(id) => setItems((all) => all.filter((i) => i.id !== id))}
        />
      ) : null}
    </Grid>
  );
}

/** 已上传的实验室设备安装核验照片支持拖拽重排，也可聚焦排序柄后按上下方向键调整，首张照片会标记“封面”。 */
export function Reorder() {
  const [items, setItems] = useState<UploadItem[]>([
    { id: "front", name: "设备正面照.jpg", size: 120_000, status: "done" },
    { id: "wiring", name: "电源接线图.png", size: 240_000, status: "done" },
    { id: "bench", name: "操作台全景.jpg", size: 180_000, status: "done" },
  ]);
  return (
    <UploadList items={items} aria-label="设备安装核验照片" onReorder={setItems} markFirstAsCover
      onRemove={(id) => setItems((current) => current.filter((item) => item.id !== id))} />
  );
}
