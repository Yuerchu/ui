import type { RefObject } from "react";
import { useEffect, useRef, useState } from "react";
import { announce } from "../../lib/announce";
import { useStrings } from "../../lib/i18n";
import type { UploadItem } from "./upload-list";
import { reorderUploads } from "./upload-list-reorder";
import { uploadListStrings } from "./upload-list.strings";

type Target = { id: string; position: "before" | "after" };
type Session = {
  id: string;
  origin: number;
  delta: number;
  centers: { id: string; center: number }[];
  target: Target | null;
};

export function useUploadReorder(
  items: UploadItem[],
  onReorder: ((items: UploadItem[]) => void) | null,
  listRef: RefObject<HTMLUListElement | null>,
) {
  const t = useStrings(uploadListStrings);
  const latest = useRef({ items, onReorder });
  latest.current = { items, onReorder };
  const session = useRef<Session | null>(null);
  const armed = useRef(false);
  const focusId = useRef<string | null>(null);
  const [dragging, setDragging] = useState<string | null>(null);
  const [target, setTarget] = useState<Target | null>(null);
  const cancel = () => {
    armed.current = false;
    session.current = null;
    setDragging(null);
    setTarget(null);
  };

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => { if (event.key === "Escape") cancel(); };
    window.addEventListener("keydown", onKey, true);
    window.addEventListener("pointercancel", cancel, true);
    window.addEventListener("blur", cancel);
    return () => {
      window.removeEventListener("keydown", onKey, true);
      window.removeEventListener("pointercancel", cancel, true);
      window.removeEventListener("blur", cancel);
    };
  }, []);

  useEffect(() => {
    if (!focusId.current) return;
    const row = [...(listRef.current?.children ?? [])].find((node) => (node as HTMLElement).dataset.uploadId === focusId.current);
    focusId.current = null;
    row?.querySelector<HTMLElement>(".ui-upload-list__reorder")?.focus();
  }, [items, listRef]);

  const commit = (id: string, to: Target) => {
    const current = latest.current;
    if (!current.onReorder) return;
    const next = reorderUploads(current.items, id, to.id, to.position);
    if (next === current.items) return;
    const index = next.findIndex((item) => item.id === id);
    focusId.current = id;
    current.onReorder(next);
    announce(t.reordered({ name: next[index]!.name, position: index + 1, total: next.length }));
  };

  return {
    dragging,
    target,
    arm() { armed.current = true; },
    start(id: string) {
      // 只有新的物理按下才能授权开始，迟到的 onMoveStart 不能复活已取消的手势。
      if (!armed.current) return;
      const row = [...(listRef.current?.children ?? [])].find((node) => (node as HTMLElement).dataset.uploadId === id);
      if (!row) return;
      const centers = [...(listRef.current?.children ?? [])].map((node) => {
        const box = node.getBoundingClientRect();
        return { id: (node as HTMLElement).dataset.uploadId ?? "", center: box.top + box.height / 2 };
      });
      const box = row.getBoundingClientRect();
      session.current = { id, origin: box.top + box.height / 2, delta: 0, centers, target: null };
      setDragging(id);
    },
    move(delta: number) {
      const current = session.current;
      if (!current) return;
      current.delta += delta;
      const center = current.origin + current.delta;
      const nearest = current.centers.reduce((best, row) =>
        Math.abs(row.center - center) < Math.abs(best.center - center) ? row : best,
      );
      const to: Target | null = nearest.id === current.id ? null : {
        id: nearest.id,
        position: center < nearest.center ? "before" : "after",
      };
      current.target = to;
      setTarget(to);
    },
    finish() {
      const current = session.current;
      cancel();
      if (current?.target) commit(current.id, current.target);
    },
    keyboard(id: string, direction: number) {
      const current = latest.current.items;
      const index = current.findIndex((item) => item.id === id);
      const neighbor = current[index + direction];
      if (index < 0 || !neighbor) return;
      commit(id, { id: neighbor.id, position: direction < 0 ? "before" : "after" });
    },
  };
}
