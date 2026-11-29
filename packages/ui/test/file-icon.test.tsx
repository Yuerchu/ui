/*
 * 文件图标：映射规则（文件名、路径、最长扩展名、大小写、文件夹变体、展开、亮色版本只替换同一个键、
 * __proto__ 这类名字）、id 去重、组件渲染和按需加载。
 */
import { act, cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { FileIcon, FileIconProvider } from "../src/components/file-icon/file-icon";
import { liteFileIcons } from "../src/lib/file-icons/lite";
import { fullFileIconMap as map } from "../src/lib/file-icons/map-full";
import type { FileIconSet } from "../src/lib/file-icons/resolve";
import { resolveFileIcon, withUniqueIds } from "../src/lib/file-icons/resolve";

afterEach(cleanup);

const icon = (name: string, opts?: Parameters<typeof resolveFileIcon>[2]) => resolveFileIcon(map, name, opts);

describe("resolveFileIcon", () => {
  it("文件名优先，然后最长的扩展名", () => {
    expect(icon("package.json").icon).toBe("nodejs");
    expect(icon("data.json").icon).toBe("json");
    expect(icon("button.spec.ts").icon).toBe("test-ts");
    expect(icon("types.d.ts").icon).toBe("typescript-def");
    expect(icon("index.ts").icon).toBe("typescript");
    expect(icon("no-extension").icon).toBe(map.file);
  });

  it("带路径的键、大小写", () => {
    expect(icon(".github/FUNDING.yml").icon).toBe("github-sponsors");
    expect(icon("repo/.github/FUNDING.yml").icon).toBe("github-sponsors");
    expect(icon("FUNDING.yml").icon).toBe("yaml");
    expect(icon("CNAME").icon).toBe("http");
    expect(icon("README.md").icon).toBe("readme");
  });

  it("文件夹：变体、展开、默认", () => {
    for (const name of ["src", ".src", "_src", "-src", "__src__", "SRC"]) expect(icon(name, { type: "folder" }).icon).toBe("folder-src");
    expect(icon("src", { type: "folder", isOpen: true }).icon).toBe("folder-src-open");
    expect(icon("my-stuff", { type: "folder" }).icon).toBe("folder");
    expect(icon("my-stuff", { type: "folder", isOpen: true }).icon).toBe("folder-open");
  });

  it("__proto__、constructor 这类名字不会拿到 Object.prototype 上的东西", () => {
    expect(icon("__proto__", { type: "folder" }).icon).toBe("folder-proto");
    expect(icon("constructor", { type: "folder" }).icon).toBe("folder");
    expect(icon("constructor").icon).toBe(map.file);
    expect(icon("x.toString").icon).toBe(map.file);
  });

  it("亮色版本只替换同一个键：pyproject.toml 命中文件名，不因为扩展名 toml 有亮色版本而被换掉", () => {
    expect(icon("next.config.ts")).toEqual({ icon: "next", lightIcon: "next_light" });
    expect(icon("config.toml")).toEqual({ icon: "toml", lightIcon: "toml_light" });
    expect(icon("pyproject.toml")).toEqual({ icon: "python-misc" });
  });

  it("id 前缀换成每个实例自己的", () => {
    expect(withUniqueIds('<linearGradient id="__UID__-a"/><path fill="url(#__UID__-a)"/>', ":r1:")).toBe('<linearGradient id="r1-a"/><path fill="url(#r1-a)"/>');
    expect(withUniqueIds("<svg/>", ":r1:")).toBe("<svg/>");
  });
});

describe("FileIcon", () => {
  it("对读屏隐藏；有亮色版本时渲染两份", () => {
    const { container } = render(
      <FileIconProvider set={liteFileIcons}>
        <FileIcon name="index.ts" />
        <FileIcon name="next.config.ts" />
      </FileIconProvider>,
    );
    const [ts, next] = container.querySelectorAll(".ui-file-icon");
    expect(ts!.getAttribute("aria-hidden")).toBe("true");
    expect(ts!.querySelectorAll("svg")).toHaveLength(1);
    expect([...next!.querySelectorAll(".ui-file-icon__glyph")].map((g) => g.getAttribute("data-variant"))).toEqual(["dark", "light"]);
  });

  it("没有 Provider 时只有通用图标；精简版没有的类型也是通用图标", () => {
    const bare = render(<FileIcon name="package.json" />);
    expect(bare.container.querySelector(".ui-file-icon__glyph")!.innerHTML).toBe(
      render(
        <FileIconProvider set={liteFileIcons}>
          <FileIcon name="no-such-type" />
        </FileIconProvider>,
      ).container.querySelector(".ui-file-icon__glyph")!.innerHTML,
    );
    const { container } = render(
      <FileIconProvider set={liteFileIcons}>
        <FileIcon name="build.zig" />
      </FileIconProvider>,
    );
    const expected = document.createElement("span");
    expected.innerHTML = liteFileIcons.icons[map.file]!;
    expect(container.querySelector(".ui-file-icon__glyph")!.innerHTML).toBe(expected.innerHTML);
  });

  it("按需加载：先显示通用图标，下载完换成对应的", async () => {
    let resolve!: (svg: string) => void;
    const set: FileIconSet = {
      map,
      icons: { [map.file]: '<svg data-x="file"/>' },
      load: () => new Promise((r) => (resolve = r)),
    };
    const { container } = render(
      <FileIconProvider set={set}>
        <FileIcon name="build.zig" />
      </FileIconProvider>,
    );
    expect(container.querySelector("svg")!.getAttribute("data-x")).toBe("file");
    await act(async () => resolve('<svg data-x="zig"/>'));
    expect(container.querySelector("svg")!.getAttribute("data-x")).toBe("zig");
  });
});
