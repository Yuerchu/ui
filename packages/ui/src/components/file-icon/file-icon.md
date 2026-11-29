## 何时使用

- 在文件列表、文件树、上传列表或代码片段的文件名旁展示对应类型的图标，帮助用户快速识别文件格式。
- 图标源于 [material-icon-theme](https://github.com/material-extensions/vscode-material-icon-theme)（MIT 协议），与 VS Code 常见图标外观保持一致。

## 何时不用

- 按钮或菜单中的普通界面图标，请使用跟随文字颜色的单色内置图标（`lib/icons`）。
- 仅显示图标而不展示文件名的场景，文件图标只作视觉装饰，必须配合明确的文件名使用。

## 选哪一套

在应用根节点通过 `FileIconProvider` 指定一次图标集；未包裹时仅提供通用的文件与文件夹图标。组件本身不内置图标集，因此选用完整版或按需加载的项目不会重复打包精简版资源。

```tsx
import { FileIconProvider } from "@/components/yuerchu-ui/components/file-icon/file-icon";
import { liteFileIcons } from "@/components/yuerchu-ui/lib/file-icons/lite";

<FileIconProvider set={liteFileIcons}>{children}</FileIconProvider>
```

| 图标集 | 导入路径 | 适用场景 | 体积（gzip） |
|---|---|---|---|
| 精简版 | `lib/file-icons/lite` 的 `liteFileIcons` | Web 应用：覆盖常见前端、后端、办公与媒体文件 | 约 37 KB |
| 完整版 | `lib/file-icons/full` 的 `fullFileIcons` | Electron、Tauri 等桌面应用：包含全部 1100 多种图标，可完全离线使用 | 约 300 KB |
| 按需加载 | `lib/file-icons/lazy` 的 `lazyFileIcons` | Web 应用且需覆盖全量类型 | 映射表约 23 KB，各图标首次展示时按需下载 |

- 精简版收录清单维护在 `packages/docgen/src/file-icons.config.ts`，增减后可运行 `pnpm file-icons` 重新生成。
- 按需加载在图标下载完成前会先展示通用的文件或文件夹图标；处于离线状态或加载失败时持续保留通用图标。
- 精简版、完整版与按需加载在 registry 中对应独立条目（`lib-file-icons-lite`、`lib-file-icons-full`、`lib-file-icons-lazy`），按需安装对应条目即可。

## 匹配规则

- 优先按完整文件名（含路径，如 `.github/FUNDING.yml` 优先于 `FUNDING.yml`）匹配，其次按最长的复合扩展名匹配（例如 `button.spec.ts` 先匹配 `spec.ts`，再匹配 `ts`）。
- 文件夹按名称匹配，`.src`、`src`、`_src`、`-src`、`__src__` 均会识别为 `src`；传入 `isOpen` 可显示展开态文件夹图标。
- 大小写优先按原样匹配，未命中时再转为小写匹配，均未匹配到时回退为通用图标。
- 暂不支持依赖编辑器“语言识别”的图标（例如 VS Code 将 `.github/workflows/*.yml` 识别为 GitHub Actions 工作流）；组件仅依据文件名匹配，此类文件按扩展名显示为 YAML 图标。

## 无障碍

- 图标容器带有 `aria-hidden="true"` 对读屏隐藏，文件类型信息由旁侧的文件名文本承担。
- 图标保留彩色外观以便直观区分文件类型；少数深色品牌标志（如 Next.js、Vercel）会在亮色背景下自动切换为亮色专用版本，并与站点主题保持同步。
- 图标内部 SVG 的渐变与裁剪路径 `id` 均按实例生成唯一标识，同一图标在页面中多次出现也不会发生冲突。

## 许可证

- 图标素材基于 material-icon-theme（MIT 许可证），生成文件头部的版权声明请勿删除。
- 部分图标涉及第三方商标（如 Docker、Python、Next.js），仅用于标识对应的文件类型。
