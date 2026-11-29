"use client";

import { Button } from "../button/button";
import { toast, toastPromise, updateToast } from "./toast";

/**
 * 操作结果的反馈，5 秒后自动消失；悬停或聚焦时暂停计时。
 */
export function Basic() {
  return <Button onPress={() => toast({ title: "已保存", tone: "success" })}>保存</Button>;
}

/**
 * 带操作按钮（如“撤销”）的提示默认不自动消失，留足时间让用户点击。
 */
export function WithAction() {
  return (
    <Button
      variant="secondary"
      onPress={() =>
        toast({
          title: "已归档 3 个项目",
          description: "可以在“已归档”里找到它们。",
          action: { label: "撤销", onAction: () => toast({ title: "已撤销归档" }) },
        })
      }
    >
      归档
    </Button>
  );
}

/**
 * 四种语义语气展示；其中 `danger` 默认不自动关闭，确保错误信息有足够时间阅读。
 */
export function Tones() {
  return (
    <>
      <Button variant="secondary" onPress={() => toast({ title: "有新版本可用", tone: "neutral" })}>
        neutral
      </Button>
      <Button variant="secondary" onPress={() => toast({ title: "链接已复制", tone: "success" })}>
        success
      </Button>
      <Button variant="secondary" onPress={() => toast({ title: "存储空间快满了", description: "已用 92%。", tone: "warning" })}>
        warning
      </Button>
      <Button
        variant="secondary"
        onPress={() => toast({ title: "保存失败", description: "网络连接中断，修改还在本地，可以稍后重试。", tone: "danger" })}
      >
        danger
      </Button>
    </>
  );
}

/**
 * 通过 `toastPromise` 跟随异步任务自动更新，由加载中就地切换为成功或失败提示。
 */
export function LoadingToResult() {
  const exportRows = (fail: boolean) =>
    new Promise<number>((resolve, reject) =>
      setTimeout(() => (fail ? reject(new Error("网络连接中断，请稍后重试。")) : resolve(128)), 1500),
    );
  return (
    <>
      <Button
        variant="secondary"
        onPress={() => void toastPromise(exportRows(false), { loading: "正在导出…", success: (n) => `已导出 ${n} 行`, error: "导出失败" })}
      >
        导出
      </Button>
      <Button
        variant="secondary"
        onPress={() =>
          void toastPromise(exportRows(true), {
            loading: "正在导出…",
            success: "导出完成",
            error: (e) => ({ title: "导出失败", description: e instanceof Error ? e.message : undefined }),
          }).catch(() => {})
        }
      >
        导出（会失败）
      </Button>
    </>
  );
}

/**
 * 带进度条的长任务提示，频繁调用 `updateToast` 更新进度时不会重复播报，完成后就地切换为结果提示。
 */
export function Progress() {
  const upload = () => {
    const total = 40;
    let done = 0;
    const key = toast({ title: `正在上传 ${total} 个文件`, tone: "loading", progress: 0, progressLabel: `0 / ${total}` });
    const timer = setInterval(() => {
      done += 4;
      if (done < total) {
        updateToast(key, { progress: done / total, progressLabel: `${done} / ${total}` });
        return;
      }
      clearInterval(timer);
      updateToast(key, {
        title: `已上传 ${total} 个文件`,
        tone: "success",
        action: { label: "查看", onAction: () => toast({ title: "已打开上传目录" }) },
      });
    }, 300);
  };
  return <Button variant="secondary" onPress={upload}>上传 40 个文件</Button>;
}

/**
 * 传入相同 `id` 可避免同类提示重复堆积，连续点击时在原提示上就地刷新内容并重置计时。
 */
export function Dedupe() {
  let count = 0;
  return (
    <Button
      variant="secondary"
      onPress={() => {
        count += 1;
        toast({ id: "offline", title: "当前离线", description: `已尝试重连 ${count} 次。`, tone: "warning" });
      }}
    >
      重连
    </Button>
  );
}
