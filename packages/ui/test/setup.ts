/*
 * jsdom 缺的浏览器 API。只补到"行为等价于没有动画"的程度，不模拟真实效果。
 */

// React Aria 用 getAnimations() 等过渡结束（选中指示条、面板进退场）。jsdom 没有动画，返回空列表即可。
if (!Element.prototype.getAnimations) {
  Element.prototype.getAnimations = () => [];
}

// 标签页的选中指示条用 ResizeObserver 跟踪标签尺寸。jsdom 没有布局，尺寸不会变，空实现即可。
if (!("ResizeObserver" in globalThis)) {
  globalThis.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
}

// 无限滚动（React Aria 的 LoadMoreItem）用 IntersectionObserver 发现滚到了底部。jsdom 没有布局，永远不触发即可。
if (!("IntersectionObserver" in globalThis)) {
  globalThis.IntersectionObserver = class {
    root = null;
    rootMargin = "";
    thresholds = [];
    observe() {}
    unobserve() {}
    disconnect() {}
    takeRecords() {
      return [];
    }
  } as unknown as typeof IntersectionObserver;
}

// "回到最新"用 scrollTo 平滑滚动。jsdom 没有布局，空实现即可。
if (!Element.prototype.scrollTo) {
  Element.prototype.scrollTo = () => {};
}

// 没有 UIProvider 时 React Aria 读浏览器语言（jsdom 是 en-US）。测试按文档站的中文界面写，浏览器语言设成中文；英文界面另有测试（i18n.test.tsx）
Object.defineProperty(navigator, "language", { value: "zh-CN", configurable: true });
Object.defineProperty(navigator, "languages", { value: ["zh-CN"], configurable: true });

// shiki@4.6+ 的 oniguruma wasm 解压使用 new Blob([bytes]).stream()；jsdom 的 Blob 未实现 stream()，按标准接口补齐
if (typeof Blob !== "undefined" && typeof Blob.prototype.stream !== "function") {
  Blob.prototype.stream = function stream() {
    return new ReadableStream<Uint8Array<ArrayBuffer>>({
      start: async (controller) => {
        try {
          const buffer = await this.arrayBuffer();
          controller.enqueue(new Uint8Array(buffer));
          controller.close();
        } catch (err) {
          controller.error(err);
        }
      },
    });
  };
}
