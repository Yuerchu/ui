"use client";

import type { ReactNode } from "react";
import { useEffect, useRef, useState } from "react";
import type { DropZoneProps as AriaDropZoneProps } from "react-aria-components";
import { DropZone as AriaDropZone, FileTrigger as AriaFileTrigger, isFileDropItem, Text } from "react-aria-components";
import { useJoinList, useStrings } from "../../lib/i18n";
import { announce } from "../../lib/announce";
import { useFormat } from "../../lib/format";
import { UploadIcon } from "../../lib/icons";
import { Button } from "../button/button";
import { dropZoneStrings } from "./drop-zone.strings";
import "./drop-zone.css";

/**
 * 文件拖放上传区域与文件选择触发器。`DropZone` 支持拖放、粘贴与点击选取文件，`FileTrigger` 可让任意按钮唤起系统文件选择框。
 *
 * @packageDocumentation
 * @category 表单
 * @status 实验中
 */

/**
 * 校验文件是否符合允许的类型规则（支持 MIME、通配符如 `image/*` 及扩展名如 `.pdf`），供自定义上传入口复用。
 */
export function acceptsFileType(file: { name?: string; type: string }, accepted?: readonly string[]) {
  if (!accepted?.length) return true;
  const name = file.name?.toLowerCase() ?? "";
  return accepted.some((rule) => {
    const r = rule.trim().toLowerCase();
    if (r.startsWith(".")) return name.endsWith(r);
    if (r.endsWith("/*")) return file.type.startsWith(r.slice(0, -1));
    return file.type === r;
  });
}

export interface FileTriggerProps {
  /** 打开文件选择框的按钮，通常是 Button。 */
  children: ReactNode;
  /** 允许的类型：MIME 类型（image/png）、通配（image/*）、扩展名（.pdf）。系统的选择框会按它过滤。 */
  acceptedFileTypes?: string[];
  /** 是否可以一次选多个文件。 */
  allowsMultiple?: boolean;
  /** 选好文件后调用。 */
  onSelect?: (files: File[]) => void;
}

/**
 * 让一个按钮打开系统的文件选择框。基于 React Aria FileTrigger（隐藏的 input type="file"）。
 */
export function FileTrigger({ children, acceptedFileTypes, allowsMultiple, onSelect }: FileTriggerProps) {
  return (
    <AriaFileTrigger
      acceptedFileTypes={acceptedFileTypes}
      allowsMultiple={allowsMultiple}
      onSelect={(list) => onSelect?.(list ? [...list] : [])}
    >
      {children}
    </AriaFileTrigger>
  );
}

/** 拒绝原因在区域里显示多久 */
const REJECTION_MS = 4000;

/** 文件被拒绝的原因 */
export type DropZoneRejectReason = "type" | "size" | "count";

export interface DropZoneProps {
  /**
   * 区域内的提示文字，同时作为读屏无障碍名称。
   * @default "把文件拖到这里，或者"（英文界面 "Drag files here, or"）
   */
  label?: string;
  /** 下方的辅助说明文字，例如“支持 PNG、JPG，单个不超过 5 MB”。 */
  description?: ReactNode;
  /** 允许的文件类型，支持 MIME 类型（`image/png`）、通配符（`image/*`）或扩展名（`.pdf`）。 */
  acceptedFileTypes?: string[];
  /** 是否允许一次选择或拖入多个文件。 */
  allowsMultiple?: boolean;
  /** 单个文件的大小上限（字节），例如 `10 * 1024 * 1024`；超出时以 `"size"` 原因拒绝。 */
  maxSize?: number;
  /** 多选模式下本次最多还可添加的文件数量；超出时以 `"count"` 原因拒绝，通常传入当前剩余可用名额。 */
  maxFiles?: number;
  /** 拖入、粘贴或选择了符合校验规则的文件时触发。 */
  onSelect?: (files: File[]) => void;
  /**
   * 有文件未通过校验时触发，返回对应文件与拒绝原因（`type` 类型不符、`size` 超出大小、`count` 超出数量）；同一次拖放包含多种原因时会分别调用。
   */
  onReject?: (files: File[], reason: DropZoneRejectReason) => void;
  /** 是否禁用上传区域。 */
  isDisabled?: boolean;
}

/**
 * 拖放上传区域，基于 React Aria `DropZone` 封装。支持文件拖放、聚焦后粘贴（`Ctrl / ⌘ + V`）以及通过内置“选择文件”按钮唤起系统文件选择器，不符合类型、大小或数量限制的文件会自动过滤并通过 `onReject` 通知。
 */
export function DropZone({
  label: labelProp,
  description,
  acceptedFileTypes,
  allowsMultiple,
  maxSize,
  maxFiles,
  onSelect,
  onReject,
  isDisabled,
}: DropZoneProps) {
  const t = useStrings(dropZoneStrings);
  const f = useFormat();
  const join = useJoinList();
  const label = labelProp === undefined ? t.label : labelProp;
  // 被拒绝的文件：在区域里（说明文字的位置）显示原因，几秒后恢复；同时读屏播报
  const [rejection, setRejection] = useState("");
  const rejectionTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(rejectionTimer.current), []);
  const showRejection = (message: string) => {
    clearTimeout(rejectionTimer.current);
    setRejection(message);
    if (message) {
      announce(message, "assertive");
      rejectionTimer.current = setTimeout(() => setRejection(""), REJECTION_MS);
    }
  };
  // 点区域里任何地方都打开选文件（不只是"选择文件"按钮）。键盘仍然用那个按钮
  const zoneRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    const zone = zoneRef.current;
    if (!zone || isDisabled) return;
    const onClick = (e: MouseEvent) => {
      if ((e.target as Element).closest("button, a, input")) return;
      inputRef.current?.click();
    };
    zone.addEventListener("click", onClick);
    return () => zone.removeEventListener("click", onClick);
  }, [isDisabled]);

  const handle = (files: File[]) => {
    // 依次过滤：类型 → 大小 → 数量。被拒绝的都告诉使用方（之前是静默丢掉）
    const wrongType = files.filter((f) => !acceptsFileType(f, acceptedFileTypes));
    const typed = files.filter((f) => acceptsFileType(f, acceptedFileTypes));
    const tooLarge = maxSize === undefined ? [] : typed.filter((f) => f.size > maxSize);
    const sized = maxSize === undefined ? typed : typed.filter((f) => f.size <= maxSize);
    const limit = allowsMultiple ? (maxFiles ?? Infinity) : 1;
    const picked = sized.slice(0, Math.max(0, limit));
    const extra = sized.slice(picked.length);
    if (picked.length) onSelect?.(picked);
    if (wrongType.length) onReject?.(wrongType, "type");
    if (tooLarge.length) onReject?.(tooLarge, "size");
    if (extra.length) onReject?.(extra, "count");
    const names = (list: File[]) => join(list.map((f) => f.name));
    showRejection(
      [
        wrongType.length ? t.wrongType({ names: names(wrongType) }) : "",
        tooLarge.length ? t.tooLarge({ names: names(tooLarge), max: f.bytes(maxSize!) }) : "",
        extra.length ? (limit <= 0 ? t.full({ names: names(extra) }) : t.tooMany({ names: names(extra), limit })) : "",
      ]
        .filter(Boolean)
        .join(t.separator),
    );
  };

  const onDrop: AriaDropZoneProps["onDrop"] = async (e) => {
    handle(await Promise.all(e.items.filter(isFileDropItem).map((item) => item.getFile())));
  };

  return (
    <AriaDropZone
      ref={zoneRef}
      className="ui-drop-zone"
      isDisabled={isDisabled}
      onDrop={onDrop}
      // 拖动经过时就能判断类型：一个符合的都没有时显示"不能放"
      getDropOperation={(types) => {
        if (!acceptedFileTypes?.length) return "copy";
        const exact = acceptedFileTypes.filter((t) => t.includes("/") && !t.endsWith("/*"));
        // 只能精确匹配 MIME 类型；有通配或扩展名时放行，放下后再过滤
        if (exact.length !== acceptedFileTypes.length) return "copy";
        return exact.some((t) => types.has(t)) ? "copy" : "cancel";
      }}
    >
      <span className="ui-drop-zone__icon" aria-hidden="true">
        <UploadIcon />
      </span>
      <div className="ui-drop-zone__row">
        <Text slot="label" className="ui-drop-zone__label">
          {label}
        </Text>
        <AriaFileTrigger
          ref={inputRef}
          acceptedFileTypes={acceptedFileTypes}
          allowsMultiple={allowsMultiple}
          onSelect={(list) => handle(list ? [...list] : [])}
        >
          <Button variant="secondary" size="sm" isDisabled={isDisabled}>
            {t.choose}
          </Button>
        </AriaFileTrigger>
      </div>
      {rejection ? (
        <div className="ui-drop-zone__description" data-error="">
          {rejection}
        </div>
      ) : description ? (
        <div className="ui-drop-zone__description">{description}</div>
      ) : null}
    </AriaDropZone>
  );
}
