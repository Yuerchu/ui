"use client";

import type { ReactNode } from "react";
import { useEffect, useId, useRef, useState } from "react";

import { Button as AriaButton, Dialog, DialogTrigger } from "react-aria-components";
import { announce } from "../../lib/announce";
import { useStrings } from "../../lib/i18n";
import { ChevronDownIcon, ChevronRightIcon } from "../../lib/icons";
import { Button } from "../button/button";
import { ListBox, ListBoxItem } from "../listbox/listbox";
import { Popover } from "../popover/popover";
import { SearchField } from "../search-field/search-field";
import { Spinner } from "../spinner/spinner";
import { cascaderStrings } from "./cascader.strings";
import "../select/select.css";
import "./cascader.css";


/**
 * 按层级分栏展开并支持完整路径搜索与异步懒加载的级联选择器，适用于省市区地址、科室分类和类目选择。
 *
 * @packageDocumentation
 * @category 表单
 * @status 实验中
 */

export interface CascaderNode {
  /** 节点唯一标识。 */
  id: string;
  /** 选项显示名称。 */
  label: string;
  /** 下级选项；未传入且未标记 `isLeaf` 时，展开时将调用 `loadChildren` 异步加载。 */
  children?: CascaderNode[];
  /** 是否为叶子节点（异步加载场景下用于区分“尚未加载”和“没有下级”）。 */
  isLeaf?: boolean;
  /** 是否禁用该节点。 */
  isDisabled?: boolean;
}

export interface CascaderProps {
  /** 第一级选项列表。 */
  options: CascaderNode[];
  /** 当前选中的路径（各级节点的 `id` 数组，受控模式），例如 `["zj", "hz", "xh"]`。 */
  value?: string[] | null;
  /** 初始选中的路径（非受控模式）。 */
  defaultValue?: string[];
  /** 选中路径变化时的回调，第二个参数返回路径对应的节点数组。 */
  onChange?: (path: string[], nodes: CascaderNode[]) => void;
  /** 异步加载下级选项；当节点未传入 `children` 且未标记 `isLeaf` 时触发，失败时当前列会显示错误提示与重试按钮。 */
  loadChildren?: (node: CascaderNode) => Promise<CascaderNode[]>;
  /** 是否允许只选到中间层级（例如“浙江 / 杭州”）；默认仅允许选到最末级。 */
  allowsParentSelection?: boolean;
  /** 可见标签；不显示标签时请传入 `aria-label`。 */
  label?: string;
  /** 隐藏可见标签时的无障碍名称。 */
  "aria-label"?: string;
  /**
   * 未选择任何路径时的占位文字。
   * @default "请选择"（英文界面 "Select"）
   */
  placeholder?: string;
  /** 是否禁用整个级联选择器。 */
  isDisabled?: boolean;
  /**
   * 触发器尺寸。
   * @default "md"
   */
  size?: "sm" | "md" | "lg";
  /** 自定义根元素类名。 */
  className?: string;
}

/** 沿着路径找节点；loaded 里是异步加载回来的下一级 */
function walk(options: CascaderNode[], path: string[], loaded: Map<string, CascaderNode[]>) {
  const nodes: CascaderNode[] = [];
  let level = options;
  for (const id of path) {
    const node = level.find((n) => n.id === id);
    if (!node) break;
    nodes.push(node);
    level = node.children ?? loaded.get(node.id) ?? [];
  }
  return nodes;
}

/** 所有已经知道的路径（搜索用） */
function allPaths(options: CascaderNode[], loaded: Map<string, CascaderNode[]>, parents: CascaderNode[] = []): CascaderNode[][] {
  return options.flatMap((node) => {
    const path = [...parents, node];
    const children = node.children ?? loaded.get(node.id);
    return [path, ...(children ? allPaths(children, loaded, path) : [])];
  });
}

/** 有没有下一级：写了 children 看 children；能异步加载时没写 children、没标 isLeaf 的算有（还没加载） */
const hasChildren = (node: CascaderNode, loaded: Map<string, CascaderNode[]>, canLoad: boolean) =>
  !node.isLeaf && (node.children ?? loaded.get(node.id) ?? (canLoad ? [null] : [])).length > 0;

/**
 * 级联选择组件。触发器展示完整选中路径（例如“浙江 / 杭州 / 西湖区”），弹层内置路径搜索框与多列级联列表。
 *
 * @promote options, value, onChange, loadChildren
 */
export function Cascader({
  options,
  value: valueProp,
  defaultValue,
  onChange,
  loadChildren,
  allowsParentSelection = false,
  label,
  "aria-label": ariaLabel,
  placeholder: placeholderProp,
  isDisabled,
  size = "md",
  className,
}: CascaderProps) {
  const t = useStrings(cascaderStrings);
  const placeholder = placeholderProp === undefined ? t.placeholder : placeholderProp;
  const labelId = useId();
  const valueId = useId();
  const triggerRef = useRef<HTMLButtonElement>(null);
  const [own, setOwn] = useState<string[]>(defaultValue ?? []);
  const value = valueProp !== undefined ? (valueProp ?? []) : own;
  const [isOpen, setOpen] = useState(false);
  const [loaded, setLoaded] = useState(() => new Map<string, CascaderNode[]>());
  const [loading, setLoading] = useState<Map<string, "loading" | "error">>(() => new Map());
  // 正在浏览的路径（还没选中）：打开时从选中的值开始
  const [active, setActive] = useState<string[]>(value);
  const [query, setQuery] = useState("");
  const columnsRef = useRef<HTMLDivElement>(null);
  const focusColumn = useRef<number | null>(null);
  const [openLevel, setOpenLevel] = useState(0);

  const canLoad = Boolean(loadChildren);
  const selected = walk(options, value, loaded);
  const activeNodes = walk(options, active, loaded);

  const load = async (node: CascaderNode) => {
    if (!loadChildren || node.children || node.isLeaf || loaded.has(node.id) || loading.get(node.id) === "loading") return;
    setLoading((m) => new Map(m).set(node.id, "loading"));
    try {
      const children = await loadChildren(node);
      setLoaded((m) => new Map(m).set(node.id, children));
      setLoading((m) => {
        const next = new Map(m);
        next.delete(node.id);
        return next;
      });
    } catch {
      setLoading((m) => new Map(m).set(node.id, "error"));
      announce(t.loadFailed({ label: node.label }));
    }
  };

  const commit = (path: CascaderNode[]) => {
    const ids = path.map((n) => n.id);
    setOwn(ids);
    onChange?.(ids, path);
    setOpen(false);
    announce(t.selected({ path: path.map((n) => n.label).join(" / ") }));
  };

  /** 选中某一级的某一项：有下一级就展开（并加载），没有就选中 */
  const choose = (level: number, node: CascaderNode, moveFocus: boolean) => {
    const path = [...activeNodes.slice(0, level), node];
    setActive(path.map((n) => n.id));
    if (hasChildren(node, loaded, canLoad)) {
      void load(node);
      if (moveFocus) focusColumn.current = level + 1;
    } else commit(path);
  };

  // 进下一级、回上一级之后，把焦点放到那一列的选中项（没有选中项时第一项）。
  // 在下一帧里再查选项：列表框的集合分两遍渲染，这一轮查到的节点可能马上被换掉；上一列的选中项刚变时也会先把焦点留在自己那里
  useEffect(() => {
    const level = focusColumn.current;
    if (level === null) return;
    focusColumn.current = null;
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        const column = columnsRef.current?.querySelector<HTMLElement>(`[data-level="${level}"]`);
        const option = column?.querySelector<HTMLElement>('[role="option"][aria-selected="true"]') ?? column?.querySelector<HTMLElement>('[role="option"]');
        option?.focus();
      }),
    );
  });

  const onColumnKeyDown = (level: number, column: CascaderNode[]) => (e: globalThis.KeyboardEvent) => {
    const id = (e.target as HTMLElement).closest('[role="option"]')?.querySelector("[data-node]")?.getAttribute("data-node");
    const node = column.find((n) => n.id === id);
    if (e.key === "ArrowRight" && node && hasChildren(node, loaded, canLoad)) {
      e.preventDefault();
      e.stopPropagation();
      choose(level, node, true);
    } else if (e.key === "ArrowLeft" && level > 0) {
      e.preventDefault();
      e.stopPropagation();
      focusColumn.current = level - 1;
      setActive(active.slice(0, level));
    }
  };

  const columns: { level: number; parent?: CascaderNode; nodes: CascaderNode[] | null }[] = [{ level: 0, nodes: options }];
  activeNodes.forEach((node, i) => {
    if (!hasChildren(node, loaded, canLoad)) return;
    columns.push({ level: i + 1, parent: node, nodes: node.children ?? loaded.get(node.id) ?? null });
  });

  const q = query.trim().toLowerCase();
  const results = q
    ? allPaths(options, loaded).filter((path) => {
        const last = path.at(-1)!;
        return (allowsParentSelection || !hasChildren(last, loaded, canLoad)) && path.some((n) => n.label.toLowerCase().includes(q));
      })
    : [];

  return (
    <div className={className ? `ui-select ui-cascader ${className}` : "ui-select ui-cascader"} data-size={size} data-open={isOpen || undefined} data-disabled={isDisabled || undefined}>
      {label ? (
        <span id={labelId} className="ui-label">
          {label}
        </span>
      ) : null}
      <DialogTrigger
        isOpen={isOpen}
        onOpenChange={(open) => {
          setOpen(open);
          if (open) {
            setActive(value);
            setQuery("");
            // 打开时焦点在当前选中的那一级（列表框的 autoFocus 落在选中项上），不在搜索框
            setOpenLevel(Math.max(0, value.length - 1));
          }
        }}
      >
        <AriaButton
          ref={triggerRef}
          className="ui-select__trigger"
          isDisabled={isDisabled}
          aria-label={label ? undefined : ariaLabel}
          aria-labelledby={label ? `${labelId} ${valueId}` : undefined}
        >
          <span id={valueId} className="ui-select__value" data-placeholder={selected.length ? undefined : ""}>
            {selected.length ? selected.map((n) => n.label).join(" / ") : placeholder}
          </span>
          <span className="ui-select__chevron" aria-hidden="true">
            <ChevronDownIcon />
          </span>
        </AriaButton>
        <Popover className="ui-cascader__popover" placement="bottom start">
          <Dialog aria-label={label ?? ariaLabel} className="ui-cascader__dialog">
            <SearchField aria-label={t.search} placeholder={t.search} size="sm" value={query} onChange={setQuery} className="ui-cascader__search" />
            {q ? (
              <ListBox
                aria-label={t.results}
                className="ui-cascader__results"
                selectionMode="single"
                onAction={(key) => {
                  const path = results.find((p) => p.map((n) => n.id).join("/") === key);
                  if (path) commit(path);
                }}
                renderEmptyState={() => <div className="ui-listbox__empty">{t.noMatch}</div>}
              >
                {results.map((path) => {
                  const key = path.map((n) => n.id).join("/");
                  const text = path.map((n) => n.label).join(" / ");
                  return (
                    <ListBoxItem key={key} id={key} textValue={text} isDisabled={path.some((n) => n.isDisabled)}>
                      {text}
                    </ListBoxItem>
                  );
                })}
              </ListBox>
            ) : (
              <div ref={columnsRef} className="ui-cascader__columns">
                {columns.map(({ level, parent, nodes }) => (
                  <Column key={level} level={level} onKeyDown={nodes ? onColumnKeyDown(level, nodes) : undefined}>
                    {nodes ? (
                      <ListBox
                        aria-label={parent ? parent.label : (label ?? ariaLabel ?? t.search)}
                        selectionMode="single"
                        // eslint-disable-next-line jsx-a11y/no-autofocus -- 用户打开弹层时焦点进当前选中的那一级，和 Select 打开后焦点在选中项上一样
                        autoFocus={level === openLevel}
                        selectedKeys={active[level] ? [active[level]!] : []}
                        disabledKeys={nodes.filter((n) => n.isDisabled).map((n) => n.id)}
                        // 点击、Enter、Space 触发选择（toggle 模式下方向键只移动焦点，不触发）；点已经选中的那一项时集合是空的
                        onSelectionChange={(keys) => {
                          const key = keys === "all" ? undefined : ([...keys][0] ?? active[level]);
                          const node = nodes.find((n) => n.id === key);
                          if (node) choose(level, node, true);
                        }}
                        renderEmptyState={() => <div className="ui-listbox__empty">{t.empty}</div>}
                      >
                        {nodes.map((node) => (
                          <ListBoxItem key={node.id} id={node.id} textValue={node.label} className="ui-cascader__option">
                            <span className="ui-cascader__item" data-node={node.id}>
                              <span className="ui-cascader__item-label">{node.label}</span>
                              {loading.get(node.id) === "loading" ? (
                                <Spinner size="sm" aria-label={t.loading} />
                              ) : hasChildren(node, loaded, canLoad) ? (
                                <ChevronRightIcon className="ui-cascader__arrow" aria-hidden="true" />
                              ) : null}
                            </span>
                          </ListBoxItem>
                        ))}
                      </ListBox>
                    ) : parent && loading.get(parent.id) === "error" ? (
                      <div className="ui-cascader__state" role="alert">
                        {t.loadFailed({ label: parent.label })}
                        <Button size="sm" variant="secondary" onPress={() => void load(parent)}>
                          {t.retry}
                        </Button>
                      </div>
                    ) : (
                      <div className="ui-cascader__state">
                        <Spinner size="sm" aria-label={t.loading} />
                      </div>
                    )}
                    {allowsParentSelection && parent && level === columns.length - 1 && nodes?.length ? (
                      <Button size="sm" variant="ghost" className="ui-cascader__pick-parent" onPress={() => commit(activeNodes.slice(0, level))}>
                        {t.pickParent({ label: parent.label })}
                      </Button>
                    ) : null}
                  </Column>
                ))}
              </div>
            )}
          </Dialog>
        </Popover>
      </DialogTrigger>
    </div>
  );
}

/** 一列：← → 在列之间移动。列表框会拦下方向键不往外传，所以在捕获阶段先看一眼，没处理的键照常交给列表框 */
function Column({ level, onKeyDown, children }: { level: number; onKeyDown?: (e: globalThis.KeyboardEvent) => void; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const handler = useRef(onKeyDown);
  handler.current = onKeyDown;
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const listener = (e: globalThis.KeyboardEvent) => handler.current?.(e);
    el.addEventListener("keydown", listener, true);
    return () => el.removeEventListener("keydown", listener, true);
  }, []);
  return (
    <div ref={ref} data-level={level} className="ui-cascader__column">
      {children}
    </div>
  );
}
