"use client";

import { useState } from "react";
import { Pagination } from "./pagination";

/**
 * 展示 20 页数据中第 10 页的页码分布，保留首尾页及相邻页码，其余区间以省略号折叠。
 */
export function Basic() {
  const [page, setPage] = useState(10);
  return <Pagination page={page} totalPages={20} onChange={setPage} />;
}

/**
 * 传入 getPageHref 将页码渲染为链接，支持复制网址分享与新标签页打开。
 */
export function Links() {
  return <Pagination aria-label="选课列表分页" page={2} totalPages={5} getPageHref={(p) => `/components/pagination?page=${p}`} />;
}

/**
 * 置于窄容器内时自动切换为紧凑模式，仅显示当前页与总页数以及上下页按钮。
 */
export function Compact() {
  const [page, setPage] = useState(3);
  return (
    <div>
      <Pagination aria-label="课程评价分页" page={page} totalPages={20} onChange={setPage} />
    </div>
  );
}
