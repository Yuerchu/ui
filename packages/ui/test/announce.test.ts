/*
 * lib/announce：同一句话连续说两次也会播报两次（之前各组件自己的隐藏 status 第二次不读）；空字符串不播报。
 * 也用来发现 react-aria 升级后 private 路径的变化。
 */
import { afterEach, describe, expect, it } from "vitest";
import { announce } from "../src/lib/announce";
import { announcements, resetAnnouncements } from "./announcer";

// 播报器第一次播报时会等 100ms（给 Safari 时间挂上播报区）；React 的测试环境标记下同步播报。
// 组件测试导入 Testing Library 时会自动设置，这个文件没有导入，手动设置
(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

afterEach(resetAnnouncements);

describe("announce", () => {
  it("重复的消息也追加一条，读屏会再读一次", () => {
    announce("已发送");
    announce("已发送");
    expect(announcements()).toEqual(["已发送", "已发送"]);
  });

  it("assertive 进另一个区域；空字符串不播报", () => {
    announce("");
    announce("发送失败", "assertive");
    expect(announcements()).toEqual([]);
    expect(announcements("assertive")).toEqual(["发送失败"]);
  });
});
