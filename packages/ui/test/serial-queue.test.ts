/*
 * 串行队列：一次只跑一个任务、按提交顺序执行、前一个失败不挡后面的。
 * 示例的无障碍扫描靠它避免"一条超时连带上百条 Axe is already running"（见 examples-a11y.test.tsx）。
 */
import { describe, expect, it } from "vitest";
import { createSerialQueue } from "./serial-queue";

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

describe("createSerialQueue", () => {
  it("任务不会重叠：后一个在前一个结束之后才开始，慢的任务也一样", async () => {
    const serial = createSerialQueue();
    let running = 0;
    let overlapped = false;
    const task = (ms: number) => async () => {
      running += 1;
      if (running > 1) overlapped = true;
      await sleep(ms);
      running -= 1;
    };
    // 第一个任务最慢：不排队的话后面几个会在它还没结束时开始
    await Promise.all([serial(task(60)), serial(task(5)), serial(task(5)), serial(task(5))]);
    expect(overlapped).toBe(false);
  });

  it("按提交顺序执行，并返回各自的结果", async () => {
    const serial = createSerialQueue();
    const order: number[] = [];
    const results = await Promise.all([30, 5, 15].map((ms, i) => serial(async () => (await sleep(ms), order.push(i), i * 10))));
    expect(order).toEqual([0, 1, 2]);
    expect(results).toEqual([0, 10, 20]);
  });

  it("前一个任务失败，后面的照常执行，失败只落在它自己身上", async () => {
    const serial = createSerialQueue();
    const first = serial(async () => {
      await sleep(10);
      throw new Error("第一个失败");
    });
    const second = serial(async () => "第二个成功");
    await expect(first).rejects.toThrow("第一个失败");
    await expect(second).resolves.toBe("第二个成功");
  });
});
