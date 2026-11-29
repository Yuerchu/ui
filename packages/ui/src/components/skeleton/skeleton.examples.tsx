"use client";

import { useState } from "react";
import { VisuallyHidden } from "react-aria";
import { Button } from "../button/button";
import { Skeleton } from "./skeleton";

/**
 * 展示单行文本、多行段落、矩形区块与圆形头像四种常用占位形状。
 */
export function Shapes() {
  return (
    <div>
      <Skeleton width={160} />
      <Skeleton lines={3} />
      <Skeleton shape="rect" height={96} />
      <Skeleton shape="circle" width={40} />
    </div>
  );
}

/**
 * 配合外层容器的 `aria-busy` 与读屏提示文本展示加载切换，并让文本行占位与实际内容保持同等高度。
 */
export function Loading() {
  const [isLoading, setLoading] = useState(true);
  return (
    <div>
      <Button variant="secondary" onPress={() => setLoading((v) => !v)}>
        {isLoading ? "显示内容" : "重新加载"}
      </Button>
      <section aria-label="干线调度值班主管" aria-busy={isLoading}>
        {isLoading ? (
          <>
            <VisuallyHidden>正在加载干线值班主管信息</VisuallyHidden>
            <Skeleton width={140} />
            <Skeleton width={210} />
          </>
        ) : (
          <>
            <p>华东干线调度组 · 郑明远</p>
            <p>dispatch-east@yuerchu.cn</p>
          </>
        )}
      </section>
    </div>
  );
}
