"use client";

import type { ComponentProps, ReactNode } from "react";
import { I18nProvider, RouterProvider } from "react-aria-components";
import type { ToastPlacement } from "../components/toast/toast";
import { ToastRegion } from "../components/toast/toast";

export interface UIProviderProps {
  /**
   * 界面语言。React Aria 默认读取浏览器语言，可能与服务端渲染不一致，
   * 多选分隔符（“、”和“和”）、日期格式与默认占位文字也会变成英文，因此在这里统一固定。
   * @default "zh-CN"
   */
  locale?: string;
  /**
   * 客户端路由的跳转函数。传入后，组件内带 `href` 的链接（`Link`、`Button`、菜单项等）会通过它跳转而不整页刷新；
   * 未传入时则渲染为普通的 `a` 元素。Next.js 项目可直接改用 `lib/next-ui-provider` 中的 `NextUIProvider`。
   */
  navigate?: ComponentProps<typeof RouterProvider>["navigate"];
  /** 将 `href` 转换为实际写入 `a` 元素的地址（例如 hash 路由或带 base 路径的路由），仅在传入 `navigate` 时生效。 */
  useHref?: ComponentProps<typeof RouterProvider>["useHref"];
  /**
   * 提示（toast）出现的位置，见 ToastRegion 的 placement。
   * @default "top"
   */
  toastPlacement?: ToastPlacement;
  children: ReactNode;
}

/**
 * 根布局里包一层：固定语言，接上客户端路由（navigate），渲染提示区域（ToastRegion，页面里直接调用 toast() 即可）。
 * 不依赖任何框架：Vite、Tauri 里直接用，传入路由的跳转函数；Next.js 用 NextUIProvider。
 */
export function UIProvider({ locale = "zh-CN", navigate, useHref, toastPlacement = "top", children }: UIProviderProps) {
  const content = (
    <>
      {children}
      <ToastRegion placement={toastPlacement} />
    </>
  );
  return (
    <I18nProvider locale={locale}>
      {navigate ? (
        <RouterProvider navigate={navigate} useHref={useHref}>
          {content}
        </RouterProvider>
      ) : (
        content
      )}
    </I18nProvider>
  );
}
