"use client";

import { useRouter } from "next/navigation";
import type { UIProviderProps } from "./ui-provider";
import { UIProvider } from "./ui-provider";

/*
 * Next.js 的适配：组件库里唯一导入 next 的地方（lint 只允许 lib/next-*）。别的框架用 UIProvider 自己传 navigate。
 */

type NextRouter = ReturnType<typeof useRouter>;

declare module "react-aria-components" {
  interface RouterConfig {
    routerOptions: NonNullable<Parameters<NextRouter["push"]>[1]>;
  }
}

/** Next.js 根布局里用它代替 UIProvider：带 href 的组件走 next/navigation 的客户端路由。 */
export function NextUIProvider(props: Omit<UIProviderProps, "navigate" | "useHref">) {
  const router = useRouter();
  return <UIProvider {...props} navigate={(href, options) => router.push(href, options)} />;
}
