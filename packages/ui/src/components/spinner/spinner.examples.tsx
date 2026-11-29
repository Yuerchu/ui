"use client";

import { Spinner } from "./spinner";

/**
 * 展示三种尺寸规格，并通过 `aria-label` 说明具体正在加载的数据。
 */
export function Sizes() {
  return (
    <>
      <Spinner size="sm" aria-label="正在加载干线运单" />
      <Spinner size="md" aria-label="正在加载分拣明细" />
      <Spinner size="lg" aria-label="正在加载运营周报" />
    </>
  );
}
