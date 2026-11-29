"use client";

import { useState } from "react";
import { useDragAndDrop } from "react-aria-components";
import { GridList, GridListItem } from "../grid-list/grid-list";
import type { PathSegment } from "./path-bar";
import { PathBar } from "./path-bar";

const TREE: Record<string, string[]> = {
  root: ["hub", "survey"],
  hub: ["struct", "archived"],
  struct: ["y2026", "facade"],
  y2026: ["b2"],
  b2: ["construction"],
  construction: ["hvac", "electrical"],
  hvac: ["plans", "details"],
  survey: [],
  archived: [],
  facade: [],
  electrical: [],
  plans: [],
  details: [],
};
const NAMES: Record<string, string> = {
  root: "图纸归档", hub: "华东枢纽", survey: "地勘报告", struct: "主体结构", archived: "历史作废", y2026: "2026版",
  facade: "幕墙深化", b2: "地下二层", construction: "施工图", hvac: "暖通专业", electrical: "强电专业", plans: "平面图", details: "详图",
};
const PARENT = Object.fromEntries(Object.entries(TREE).flatMap(([parent, kids]) => kids.map((kid) => [kid, parent])));

const pathOf = (id: string): PathSegment[] => {
  const chain: string[] = [];
  for (let node: string | undefined = id; node; node = PARENT[node]) chain.unshift(node);
  return chain.map((node) => ({ id: node, label: NAMES[node]! }));
};
const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

/**
 * 展示深层工程图纸目录导航，支持中间层级自动折叠、异步展开子目录以及编辑路径跳转。
 */
export function Basic() {
  const [current, setCurrent] = useState("plans");
  const [error, setError] = useState("");
  return (
    <div style={{ display: "grid", gap: "var(--space-2)", width: "100%", maxWidth: 560 }}>
      <PathBar
        segments={pathOf(current)}
        onNavigate={(id) => { setCurrent(id); setError(""); }}
        getChildren={async (id) => {
          await wait(300);
          return (TREE[id] ?? []).map((kid) => ({ id: kid, label: NAMES[kid]! }));
        }}
        onPathSubmit={(text) => {
          const last = text.split("/").filter(Boolean).at(-1);
          const id = Object.keys(NAMES).find((key) => NAMES[key] === last);
          if (!id) {
            setError(`找不到“${text}”`);
            return false;
          }
          setCurrent(id);
          setError("");
        }}
      />
      <p role="status">{error || `当前位置：${NAMES[current]}`}</p>
    </div>
  );
}

const FILES = [
  { id: "a", name: "B2-暖通管网平面图-v3.dwg" },
  { id: "b", name: "B2-消防排烟详图-v2.dwg" },
];

/**
 * 演示将图纸文件拖放到路径栏的上级目录中完成归档移动，同时支持键盘拖放操作。
 */
export function DropTarget() {
  const [moved, setMoved] = useState<string>("");
  const { dragAndDropHooks } = useDragAndDrop({
    getItems: (keys) => [...keys].map((key) => ({ "text/plain": FILES.find((f) => f.id === key)!.name })),
  });
  return (
    <div style={{ display: "grid", gap: "var(--space-3)", width: "100%", maxWidth: 560 }}>
      <PathBar
        aria-label="移动到"
        segments={pathOf("details")}
        onNavigate={() => {}}
        onDrop={async (id, event) => {
          const names = await Promise.all(
            event.items.filter((item) => item.kind === "text").map((item) => (item.kind === "text" ? item.getText("text/plain") : "")),
          );
          setMoved(`已把 ${names.join("、")} 移到“${NAMES[id]}”`);
        }}
      />
      <GridList aria-label="图纸文件" items={FILES} selectionMode="multiple" dragAndDropHooks={dragAndDropHooks}>
        {(file) => <GridListItem textValue={file.name}>{file.name}</GridListItem>}
      </GridList>
      <p role="status">{moved || "把文件拖到上面的某一级"}</p>
    </div>
  );
}
