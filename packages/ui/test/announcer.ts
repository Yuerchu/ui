/*
 * 测试里读取 lib/announce 播报过的内容（React Aria 的播报器：body 最前面的 [data-live-announcer]，每条消息一个节点）。
 */
import { clearAnnouncements } from "../src/lib/announce";

/** 按顺序列出还在播报区里的 polite 消息 */
export function announcements(priority: "polite" | "assertive" = "polite") {
  const log = document.querySelector(`[data-live-announcer] [aria-live="${priority}"]`);
  return log ? [...log.children].map((n) => n.textContent ?? "") : [];
}

/** 最后一条 polite 消息（没有时是空字符串） */
export function lastAnnouncement(priority: "polite" | "assertive" = "polite") {
  return announcements(priority).at(-1) ?? "";
}

/** 每个测试之后清空，免得上一个测试的消息干扰 */
export function resetAnnouncements() {
  clearAnnouncements("polite");
  clearAnnouncements("assertive");
}
