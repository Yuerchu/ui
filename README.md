# @yuerchu/ui

基于 React Aria Components、纯 CSS 变量与 React 19+ 的组件库，核心基础组件、样式 token、设计规范与检查器以 Apache License 2.0 协议开源。

- 文档站与在线预览：https://ui.yxqi.cn
- 开源内容：147 个基础组件、设计规范（`docs/design/`）、检查器（`packages/lint/`）、样式 token 与公共工具函数。
- 文档站中标注为“仅供展示”的 AI 组件、区块与页面模板仅提供在线预览，不公开源码，也不在本仓库中。

## 安装（shadcn registry）

在项目根目录的 `components.json` 中加入 registry（无需令牌）：

```json
{
  "registries": {
    "@yuerchu": {
      "url": "https://ui.yxqi.cn/r/{name}.json"
    }
  }
}
```

按需安装组件，关联组件、样式和 npm 依赖会一起装上：

```bash
npx shadcn@latest add @yuerchu/button @yuerchu/select
```

完整接入步骤见 https://ui.yxqi.cn/install 。

## 本地校验

```bash
pnpm install
pnpm lint
pnpm typecheck
pnpm test
```

## 维护说明

这个库主要跟着作者自己的项目走，开源出来供参考和使用，不承诺 Issue / PR 的响应节奏。欢迎提 Bug 修复和无障碍改进类 PR，合入后会同步进主开发仓。

## 许可证与商标

- 本仓库全部内容遵循 **Apache License 2.0**（见 `LICENSE` 与 `NOTICE`）。
- “于小丘”与“Yuerchu”为注册商标；Apache-2.0 不授予商标使用许可，详见 `TRADEMARKS.md`。
