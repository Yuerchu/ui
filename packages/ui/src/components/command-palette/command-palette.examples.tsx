"use client";

import { useEffect, useState } from "react";
import { CopyIcon, SearchIcon } from "../../lib/icons";
import { Button } from "../button/button";
import { MenuItem, MenuSection } from "../menu/menu";
import { CommandPalette } from "./command-palette";

/**
 * 页面跳转与快捷操作示例。实际使用时通常挂载在根布局中通过 ⌘K / Ctrl+K 呼出，此处通过按钮触发（shortcut={false}）以避免与文档站冲突；可尝试输入“复制”“tab”或拼音“zt”“zhuti”以及英文关键词“theme”。
 */
export function Basic() {
  const [isOpen, setOpen] = useState(false);
  const [last, setLast] = useState("");
  return (
    <div>
      <Button variant="secondary" icon={<SearchIcon />} onPress={() => setOpen(true)}>
        搜索
      </Button>
      <p aria-live="polite">{last ? `执行了：${last}` : ""}</p>
      <CommandPalette isOpen={isOpen} onOpenChange={setOpen} shortcut={false} onAction={(key) => setLast(String(key))}>
        <MenuSection header="页面">
          <MenuItem id="button" href="/components/button">
            Button
          </MenuItem>
          <MenuItem id="tabs" href="/components/tabs">
            Tabs
          </MenuItem>
          <MenuItem id="table" href="/components/table">
            Table
          </MenuItem>
        </MenuSection>
        <MenuSection header="操作">
          <MenuItem id="copy-link" icon={<CopyIcon />} shortcut="⌘L">
            复制当前页链接
          </MenuItem>
          <MenuItem id="toggle-theme" description="在亮色和暗色之间切换" keywords={["theme", "dark mode"]}>
            切换主题
          </MenuItem>
        </MenuSection>
      </CommandPalette>
    </div>
  );
}

const PROJECTS = ["workspace-web", "workspace-api", "文档站", "权限管理后台", "workspace-desktop", "数据统计看板", "开票中心", "消息推送服务"];

/**
 * 服务端搜索示例：通过受控的 inputValue、onInputChange 与 `filter="none"` 由外部返回结果，请求期间传入 isLoading。此处使用定时器模拟 500ms 网络延迟。
 */
export function ServerSearch() {
  const [isOpen, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [results, setResults] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  useEffect(() => {
    if (!text) {
      setResults([]);
      setIsLoading(false);
      return;
    }
    setIsLoading(true);
    const timer = setTimeout(() => {
      setResults(PROJECTS.filter((p) => p.toLowerCase().includes(text.toLowerCase())));
      setIsLoading(false);
    }, 500);
    return () => clearTimeout(timer);
  }, [text]);
  return (
    <div>
      <Button variant="secondary" icon={<SearchIcon />} onPress={() => setOpen(true)}>
        搜索项目
      </Button>
      <CommandPalette
        isOpen={isOpen}
        onOpenChange={setOpen}
        shortcut={false}
        placeholder="搜索项目"
        inputValue={text}
        onInputChange={setText}
        filter="none"
        isLoading={isLoading}
      >
        {/* 没有结果时不渲染分组：空分组标题会遮挡“搜索中…”或“没有找到结果”提示 */}
        {results.length ? (
          <MenuSection header="项目">
            {results.map((p) => (
              <MenuItem key={p} id={p}>
                {p}
              </MenuItem>
            ))}
          </MenuSection>
        ) : null}
      </CommandPalette>
    </div>
  );
}

const TICKETS = [
  { id: "tk-101", title: "冷链 3 号仓温度传感器离线告警", body: "巡检脚本在凌晨 02:15 重启后仍无上报" },
  { id: "tk-102", title: "华东干线分拣机皮带张紧度复检", body: "需安排机修班组本周四检修" },
  { id: "tk-103", title: "供应商结算单开票税率核对", body: "核对 6% 与 9% 拆分明细" },
];

/**
 * 混合搜索示例：输入受控时默认保留本地命令过滤与拼音匹配，同时在防抖后异步拉取后端工单结果并单独在分组标题展示加载状态。
 */
export function HybridSearch() {
  const [isOpen, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [remote, setRemote] = useState<typeof TICKETS>([]);
  const [searching, setSearching] = useState(false);

  useEffect(() => {
    const trimmed = query.trim();
    if (!trimmed) {
      setRemote([]);
      setSearching(false);
      return;
    }
    setSearching(true);
    const timer = setTimeout(() => {
      const q = trimmed.toLowerCase();
      setRemote(TICKETS.filter((item) => item.title.toLowerCase().includes(q) || item.body.toLowerCase().includes(q)));
      setSearching(false);
    }, 300);
    return () => clearTimeout(timer);
  }, [query]);

  return (
    <div>
      <Button variant="secondary" icon={<SearchIcon />} onPress={() => setOpen(true)}>
        命令与工单搜索
      </Button>
      <CommandPalette
        isOpen={isOpen}
        onOpenChange={setOpen}
        shortcut={false}
        placeholder="输入命令拼音或工单关键词"
        inputValue={query}
        onInputChange={setQuery}
      >
        <MenuSection header="快捷操作">
          <MenuItem id="new-ticket">新建工单</MenuItem>
          <MenuItem id="toggle-theme" keywords={["theme", "dark"]}>
            切换主题
          </MenuItem>
          <MenuItem id="export-csv">导出月度报表</MenuItem>
        </MenuSection>
        {searching || remote.length > 0 ? (
          <MenuSection header="远端工单" isLoading={searching}>
            {remote.map((item) => (
              <MenuItem key={item.id} id={item.id} description={item.body} keywords={[query]}>
                {item.title}
              </MenuItem>
            ))}
          </MenuSection>
        ) : null}
      </CommandPalette>
    </div>
  );
}
