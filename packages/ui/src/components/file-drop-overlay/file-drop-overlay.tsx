"use client";

import type { ReactNode } from "react";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { announce } from "../../lib/announce";
import { useStrings } from "../../lib/i18n";
import { UploadIcon } from "../../lib/icons";
import { acceptsFileType } from "../drop-zone/drop-zone";
import { fileDropOverlayStrings } from "./file-drop-overlay.strings";
import "./file-drop-overlay.css";

/**
 * 监听从系统拖入窗口的文件，在窗口上方显示全屏放置提示并在松开后交付通过类型校验的文件列表。
 *
 * @packageDocumentation
 * @category 表单
 * @status 实验中
 */

export interface FileDropOverlayProps {
  /** 放下并经过 `acceptedFileTypes` 过滤后的文件列表回调。 */
  onDrop: (files: File[]) => void;
  /** 允许接收的文件类型（MIME、通配符如 `image/*` 或扩展名如 `.pdf`）；未传入时允许任意类型，不符合的文件会被忽略并播报提示。 */
  acceptedFileTypes?: string[];
  /**
   * 遮罩中央的主提示文字。
   * @default "松开即可上传"（英文界面 "Drop to upload"）
   */
  label?: string;
  /** 主提示下方的辅助说明，例如“上传到 设计 / 素材”。 */
  description?: ReactNode;
  /**
   * 是否暂时禁用整窗拖放接收（例如当前目录没有写入权限）。
   * @default false
   */
  isDisabled?: boolean;
}

const hasFiles = (event: DragEvent) => [...(event.dataTransfer?.types ?? [])].includes("Files");

/**
 * 整窗文件拖放遮罩。仅响应从系统拖入的文件；如果页面内已有 `DropZone` 等区域先处理了本次放下（`defaultPrevented`），则不会重复处理；拖出窗口、按 `Esc` 或窗口失焦时自动收起。
 */
export function FileDropOverlay({ onDrop, acceptedFileTypes, label, description, isDisabled = false }: FileDropOverlayProps) {
  const t = useStrings(fileDropOverlayStrings);
  const [active, setActive] = useState(false);
  const latest = useRef({ onDrop, acceptedFileTypes });
  latest.current = { onDrop, acceptedFileTypes };
  const rejected = useRef(t.rejected);
  rejected.current = t.rejected;

  useEffect(() => {
    if (isDisabled) {
      setActive(false);
      return;
    }
    // dragenter / dragleave 在子元素之间来回触发：数进出次数，回到 0 才算离开窗口
    let depth = 0;
    const hide = () => {
      depth = 0;
      setActive(false);
    };
    const onEnter = (event: DragEvent) => {
      if (!hasFiles(event)) return;
      depth++;
      setActive(true);
    };
    const onLeave = (event: DragEvent) => {
      if (!hasFiles(event)) return;
      depth = Math.max(0, depth - 1);
      if (depth === 0) setActive(false);
    };
    const onOver = (event: DragEvent) => {
      if (!hasFiles(event) || event.defaultPrevented) return;
      // 不取消 dragover 浏览器就不让放下（会直接打开文件）
      event.preventDefault();
      if (event.dataTransfer) event.dataTransfer.dropEffect = "copy";
    };
    const onDropEvent = (event: DragEvent) => {
      if (!hasFiles(event)) return;
      const handled = event.defaultPrevented;
      event.preventDefault();
      hide();
      if (handled) return;
      const files = [...(event.dataTransfer?.files ?? [])];
      const { acceptedFileTypes: accepted, onDrop: drop } = latest.current;
      const ok = files.filter((file) => acceptsFileType(file, accepted));
      if (ok.length) drop(ok);
      if (ok.length < files.length) announce(rejected.current({ count: files.length - ok.length }), "assertive");
    };
    const onKey = (event: KeyboardEvent) => { if (event.key === "Escape") hide(); };
    window.addEventListener("dragenter", onEnter);
    window.addEventListener("dragleave", onLeave);
    window.addEventListener("dragover", onOver);
    window.addEventListener("drop", onDropEvent);
    window.addEventListener("dragend", hide);
    window.addEventListener("blur", hide);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("dragenter", onEnter);
      window.removeEventListener("dragleave", onLeave);
      window.removeEventListener("dragover", onOver);
      window.removeEventListener("drop", onDropEvent);
      window.removeEventListener("dragend", hide);
      window.removeEventListener("blur", hide);
      window.removeEventListener("keydown", onKey);
    };
  }, [isDisabled]);

  if (!active || typeof document === "undefined") return null;
  // 只是给拖着文件的人看的提示：读屏用户用上传按钮，不需要读这一层
  return createPortal(
    <div className="ui-file-drop-overlay" aria-hidden="true">
      <div className="ui-file-drop-overlay__panel">
        <span className="ui-file-drop-overlay__icon"><UploadIcon /></span>
        <span className="ui-file-drop-overlay__label">{label ?? t.label}</span>
        {description ? <span className="ui-file-drop-overlay__description">{description}</span> : null}
      </div>
    </div>,
    document.body,
  );
}
