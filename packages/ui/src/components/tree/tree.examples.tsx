"use client";

import { useState } from "react";
import type { Selection } from "react-aria-components";
import { Collection, useTreeData } from "react-aria-components";
import { liteFileIcons } from "../../lib/file-icons/lite";
import { FileIcon, FileIconProvider } from "../file-icon/file-icon";
import { Tree, TreeItem } from "./tree";

/**
 * 工程图纸文件树，按文件夹展开状态切换图标并支持方向键导航。
 */
export function Files() {
  const folder = (name: string) => ({ isExpanded }: { isExpanded: boolean }) => <FileIcon name={name} type="folder" isOpen={isExpanded} />;
  return (
    <FileIconProvider set={liteFileIcons}>
      <Tree aria-label="工程图纸" size="md" selectionMode="single" defaultExpandedKeys={["arch", "struct"]} defaultSelectedKeys={["plan.pdf"]}>
        <TreeItem id="arch" label="建筑专业" icon={folder("src")}>
          <TreeItem id="struct" label="结构专业" icon={folder("components")}>
            <TreeItem id="plan.pdf" label="首层平面图.pdf" icon={<FileIcon name="plan.pdf" />} />
            <TreeItem id="detail.png" label="配筋节点详图.png" icon={<FileIcon name="detail.png" />} />
          </TreeItem>
          <TreeItem id="plumbing" label="给排水" icon={folder("lib")}>
            <TreeItem id="water.docx" label="给排水说明.docx" icon={<FileIcon name="water.docx" />} />
          </TreeItem>
          <TreeItem id="notes.pdf" label="设计总说明.pdf" icon={<FileIcon name="notes.pdf" />} />
        </TreeItem>
        <TreeItem id="completion" label="竣工资料" icon={folder("docs")}>
          <TreeItem id="acceptance.pdf" label="验收意见书.pdf" icon={<FileIcon name="acceptance.pdf" />} />
        </TreeItem>
        <TreeItem id="checklist.xlsx" label="送审清单.xlsx" icon={<FileIcon name="checklist.xlsx" />} />
        <TreeItem id="README.md" label="归档说明.md" icon={<FileIcon name="README.md" />} />
      </Tree>
    </FileIconProvider>
  );
}

interface Unit {
  id: string;
  name: string;
  children?: Unit[];
}

const ORG: Unit[] = [
  {
    id: "lab",
    name: "临床检验科",
    children: [
      { id: "biochem", name: "生化免疫组", children: [{ id: "zhou", name: "周文博" }, { id: "zheng", name: "郑敏" }] },
      { id: "blood", name: "临检血液组", children: [{ id: "he", name: "何晓峰" }] },
    ],
  },
  { id: "micro", name: "微生物室", children: [{ id: "wu", name: "吴静" }] },
];

/**
 * 数据驱动的检验科分组多选树，配合层级引导线对齐多选勾选框。
 */
export function Organization() {
  const [selected, setSelected] = useState<Selection>(new Set(["zheng"]));
  return (
    <div>
      <Tree
        aria-label="检验科分组"
        items={ORG}
        selectionMode="multiple"
        selectedKeys={selected}
        onSelectionChange={setSelected}
        defaultExpandedKeys={["lab", "biochem"]}
        showGuides
      >
        {function renderUnit(unit: Unit) {
          return (
            <TreeItem label={unit.name}>
              <Collection items={unit.children}>{renderUnit}</Collection>
            </TreeItem>
          );
        }}
      </Tree>
      <p aria-live="polite">已选 {selected === "all" ? "全部" : `${selected.size} 项`}</p>
    </div>
  );
}

/**
 * 紧凑尺寸（`size="sm"`）配合层级引导线，适合侧边栏展示深层归档目录。
 */
export function CompactWithGuides() {
  const folder = (name: string) => ({ isExpanded }: { isExpanded: boolean }) => <FileIcon name={name} type="folder" isOpen={isExpanded} size="sm" />;
  return (
    <FileIconProvider set={liteFileIcons}>
      <Tree aria-label="图纸归档目录（紧凑）" size="sm" showGuides defaultExpandedKeys={["phase1", "basement", "rebar"]}>
        <TreeItem id="phase1" label="一期工程" icon={folder("app")}>
          <TreeItem id="basement" label="地下室" icon={folder("components")}>
            <TreeItem id="rebar" label="结构图" icon={folder("ui")}>
              <TreeItem id="slab.pdf" label="底板配筋图.pdf" icon={<FileIcon name="slab.pdf" size="sm" />} />
              <TreeItem id="pile.png" label="承台大样图.png" icon={<FileIcon name="pile.png" size="sm" />} />
            </TreeItem>
            <TreeItem id="wall.pdf" label="外墙大样.pdf" icon={<FileIcon name="wall.pdf" size="sm" />} />
          </TreeItem>
          <TreeItem id="site.pdf" label="总平面图.pdf" icon={<FileIcon name="site.pdf" size="sm" />} />
        </TreeItem>
        <TreeItem id="catalog.xlsx" label="归档目录.xlsx" icon={<FileIcon name="catalog.xlsx" size="sm" />} />
      </Tree>
    </FileIconProvider>
  );
}

interface ArchiveDoc {
  id: string;
  name: string;
  folder?: boolean;
  children?: ArchiveDoc[];
}

const ARCHIVE_DOCS: ArchiveDoc[] = [
  { id: "survey", name: "前期勘察", folder: true, children: [{ id: "geo", name: "岩土报告" }, { id: "topo", name: "地形测绘" }] },
  { id: "design", name: "施工图设计", folder: true, children: [{ id: "struct", name: "结构说明" }] },
  { id: "pending", name: "待归档", folder: true, children: [] },
  { id: "change", name: "变更签证单" },
];

/**
 * 配合 `useTreeData` 与 `canDropInto` 实现节点拖拽排序及向空目录“待归档”移入图纸条目。
 */
export function Reorder() {
  const tree = useTreeData({ initialItems: ARCHIVE_DOCS, getKey: (d) => d.id, getChildren: (d) => d.children ?? [] });
  return (
    <Tree
      aria-label="图纸归档目录"
      defaultExpandedKeys={["survey", "design"]}
      items={tree.items}
      canDropInto={(key) => !!tree.getItem(key)?.value.folder}
      onMove={(keys, { key, position }) => {
        if (position === "before") tree.moveBefore(key, keys);
        else if (position === "after") tree.moveAfter(key, keys);
        else keys.forEach((k, i) => tree.move(k, key, (tree.getItem(key)?.children?.length ?? 0) + i));
      }}
    >
      {function render(node): React.ReactNode {
        return (
          <TreeItem id={node.key} label={node.value.name}>
            <Collection items={node.children ?? []}>{render}</Collection>
          </TreeItem>
        );
      }}
    </Tree>
  );
}
