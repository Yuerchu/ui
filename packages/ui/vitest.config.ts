import { defineConfig } from "vitest/config";

export default defineConfig({
  oxc: { jsx: { runtime: "automatic" } },
  test: {
    environment: "jsdom",
    include: ["test/**/*.test.{ts,tsx}"],
    setupFiles: ["test/setup.ts"],
    css: false,
    // 关闭文件系统模块缓存：它会把测试文件连同 import.meta.glob 的展开结果一起缓存，
    // 新增的组件和示例会被悄悄跳过，测试却显示通过（2026-10 实际踩到过）。
    fsModuleCache: false,
  },
});
