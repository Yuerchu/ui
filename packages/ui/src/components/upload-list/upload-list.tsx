"use client";

import type { Ref } from "react";
import { useEffect, useId, useRef } from "react";
import { mergeRefs, useFocusRing, useMove, VisuallyHidden } from "react-aria";
import { useStrings } from "../../lib/i18n";
import { announce } from "../../lib/announce";
import { useFormat } from "../../lib/format";
import { CircleAlertIcon, CircleCheckIcon, GripIcon, XIcon } from "../../lib/icons";
import { Badge } from "../badge/badge";
import { Button } from "../button/button";
import { FileIcon } from "../file-icon/file-icon";
import { ProgressBar } from "../progress-bar/progress-bar";
import { uploadListStrings } from "./upload-list.strings";
import { useUploadReorder } from "./use-upload-reorder";
import "./upload-list.css";

/**
 * 文件上传状态列表，展示文件图标、大小、上传进度以及取消、重试、移除和拖拽排序操作。
 *
 * @packageDocumentation
 * @category 表单
 * @status 实验中
 */

export interface UploadItem {
  /** 文件条目唯一标识。 */
  id: string;
  /** 文件名，同时用于匹配展示对应的文件图标。 */
  name: string;
  /** 文件大小（字节）。 */
  size?: number;
  /** 上传状态：上传中、已完成或失败。 */
  status: "uploading" | "done" | "error";
  /** 上传进度（0～1）；上传中未传入时显示不确定进度条。 */
  progress?: number;
  /** 失败原因说明（例如“网络连接中断”），显示在文件名下方并供读屏播报。 */
  error?: string;
}

export interface UploadListProps {
  /** 文件条目列表。 */
  items: UploadItem[];
  /** 点击移除已完成或失败文件时的回调；未传入时不显示移除按钮。 */
  onRemove?: (id: string) => void;
  /** 点击重试失败文件时的回调；未传入时不显示重试按钮。 */
  onRetry?: (id: string) => void;
  /** 点击取消上传中文件时的回调；未传入时不显示取消按钮。 */
  onCancel?: (id: string) => void;
  /** 开启并处理排序的回调，在拖拽松手或键盘重排后返回完整的新数组；正在上传的文件不可拖动。 */
  onReorder?: (items: UploadItem[]) => void;
  /** 第一项已完成上传时是否显示“封面”角标；重排后角标随之更新，不会修改文件数据本身。 */
  markFirstAsCover?: boolean;
  /**
   * 列表的无障碍名称。
   * @default "上传的文件"（英文界面 "Uploaded files"）
   */
  "aria-label"?: string;
  /** 自定义根元素类名。 */
  className?: string;
  /** 指向根列表元素（`ul`）。 */
  ref?: Ref<HTMLUListElement>;
}

/**
 * 上传列表组件，每行展示文件图标、名称、大小或状态以及上传进度条，并在状态变更和移除操作后自动向读屏播报及管理焦点迁移。
 */
export function UploadList({ items, onRemove, onRetry, onCancel, onReorder, markFirstAsCover = false, "aria-label": ariaLabelProp, className, ref }: UploadListProps) {
  const t = useStrings(uploadListStrings);
  const f = useFormat();
  const ariaLabel = ariaLabelProp === undefined ? t.label : ariaLabelProp;
  const listRef = useRef<HTMLUListElement | null>(null);
  const reorder = useUploadReorder(items, onReorder ?? null, listRef);
  const previous = useRef(new Map<string, UploadItem["status"]>());
  const focusAfterRemove = useRef<number | null>(null);
  const { focusProps, isFocusVisible } = useFocusRing();

  // 状态变化时读出（第一次渲染不读：页面一打开就在的文件不用播报）
  useEffect(() => {
    const before = previous.current;
    if (before.size || items.length) {
      for (const item of items) {
        const was = before.get(item.id);
        if (was === undefined || was === item.status) continue;
        if (item.status === "done") announce(t.done({ name: item.name }));
        if (item.status === "error") announce(t.failed({ name: item.name, error: item.error }), "assertive");
      }
    }
    previous.current = new Map(items.map((i) => [i.id, i.status]));
  }, [items]);

  // 移除后焦点：同一位置的下一个文件的第一个按钮；没有了就到列表本身
  useEffect(() => {
    const index = focusAfterRemove.current;
    const list = listRef.current;
    if (index === null || !list) return;
    focusAfterRemove.current = null;
    const rows = list.querySelectorAll<HTMLElement>(".ui-upload-list__item");
    const row = rows[Math.min(index, rows.length - 1)];
    (row?.querySelector<HTMLElement>("button") ?? list).focus();
  }, [items]);

  const remove = (id: string, index: number) => {
    focusAfterRemove.current = index;
    onRemove?.(id);
    announce(t.removed({ name: items[index]?.name ?? "" }));
  };

  return (
    <ul
      {...focusProps}
      ref={mergeRefs(ref, listRef)}
      data-focus-visible={isFocusVisible || undefined}
      className={className ? `ui-upload-list ${className}` : "ui-upload-list"}
      aria-label={ariaLabel}
      // 移除最后一个文件后焦点落在这里
      tabIndex={-1}
    >
      {items.map((item, index) => (
        <li key={item.id} className="ui-upload-list__item" data-status={item.status}
          data-upload-id={item.id}
          data-dragging={reorder.dragging === item.id || null}
          data-drop={reorder.target?.id === item.id ? reorder.target.position : null}>
          {onReorder ? <ReorderHandle item={item} reorder={reorder} /> : null}
          <FileIcon name={item.name} />
          <div className="ui-upload-list__body">
            <div className="ui-upload-list__headline">
              <span className="ui-upload-list__name">{item.name}</span>
              {markFirstAsCover && index === 0 && item.status === "done" ? <Badge size="sm">{t.cover}</Badge> : null}
            </div>
            <span className="ui-upload-list__meta">
              {item.status === "error" ? (
                <>
                  <CircleAlertIcon className="ui-upload-list__status-icon" aria-hidden="true" />
                  {item.error ?? t.failedShort}
                </>
              ) : item.status === "done" ? (
                <>
                  <CircleCheckIcon className="ui-upload-list__status-icon" aria-hidden="true" />
                  {item.size !== undefined ? `${f.bytes(item.size)} · ${t.uploaded}` : t.uploaded}
                </>
              ) : (
                <>{item.size !== undefined ? `${f.bytes(item.size)} · ${t.uploading}` : t.uploading}</>
              )}
            </span>
            {item.status === "uploading" ? (
              <ProgressBar
                aria-label={t.progress({ name: item.name })}
                value={item.progress === undefined ? undefined : item.progress * 100}
                isIndeterminate={item.progress === undefined}
                showValueLabel={false}
                className="ui-upload-list__progress"
              />
            ) : null}
          </div>
          <div className="ui-upload-list__actions">
            {item.status === "uploading" && onCancel ? (
              <Button variant="ghost" size="sm" onPress={() => onCancel(item.id)} aria-label={t.cancelFor({ name: item.name })}>
                {t.cancel}
              </Button>
            ) : null}
            {item.status === "error" && onRetry ? (
              <Button variant="secondary" size="sm" onPress={() => onRetry(item.id)} aria-label={t.retryFor({ name: item.name })}>
                {t.retry}
              </Button>
            ) : null}
            {item.status !== "uploading" && onRemove ? (
              <Button variant="ghost" size="sm" icon={<XIcon />} aria-label={t.removeFor({ name: item.name })} onPress={() => remove(item.id, index)} />
            ) : null}
          </div>
        </li>
      ))}
    </ul>
  );
}

function ReorderHandle({ item, reorder }: { item: UploadItem; reorder: ReturnType<typeof useUploadReorder> }) {
  const t = useStrings(uploadListStrings);
  const hintId = useId();
  const { moveProps } = useMove({
    onMoveStart(event) {
      if (event.pointerType !== "keyboard" && item.status !== "uploading") reorder.start(item.id);
    },
    onMove(event) {
      if (event.pointerType !== "keyboard") reorder.move(event.deltaY);
    },
    onMoveEnd() { reorder.finish(); },
  });
  return (
    <>
      <Button
        onPointerDown={(event) => { if (moveProps.onPointerDown) { reorder.arm(); moveProps.onPointerDown(event); } }}
        onMouseDown={(event) => { if (moveProps.onMouseDown) { reorder.arm(); moveProps.onMouseDown(event); } }}
        onTouchStart={(event) => { if (moveProps.onTouchStart) { reorder.arm(); moveProps.onTouchStart(event); } }}
        className="ui-upload-list__reorder"
        variant="ghost"
        size="sm"
        icon={<GripIcon />}
        aria-label={t.reorderFor({ name: item.name })}
        aria-describedby={hintId}
        isDisabled={item.status === "uploading"}
        onKeyDown={(event) => {
          if (item.status === "uploading" || (event.key !== "ArrowUp" && event.key !== "ArrowDown")) return;
          event.preventDefault();
          reorder.keyboard(item.id, event.key === "ArrowUp" ? -1 : 1);
        }}
      />
      <VisuallyHidden id={hintId}>{t.reorderHint}</VisuallyHidden>
    </>
  );
}
