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
 * 服务端搜索示例：通过受控的 inputValue 与 onInputChange 由外部返回结果，请求期间传入 isLoading。此处使用定时器模拟 500ms 网络延迟。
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
