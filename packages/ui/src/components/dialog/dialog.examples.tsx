"use client";

import { useState } from "react";
import { ArrowUpRightIcon, DownloadIcon } from "../../lib/icons";
import { Button } from "../button/button";
import { Form } from "../form/form";
import { TextArea } from "../text-area/text-area";
import { TextField } from "../text-field/text-field";
import { AlertDialog, Dialog, DialogFooter, DialogTrigger, useConfirm } from "./dialog";
import { Stack } from "../stack/stack";

/**
 * 编辑表单示例：通过渲染函数获取 `close` 方法，在表单提交成功后关闭对话框。
 */
export function Basic() {
  return (
    <DialogTrigger>
      <Button>重命名项目</Button>
      <Dialog heading="重命名项目" description="新名称会立即对所有成员生效。">
        {({ close }) => (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              close();
            }}
          >
            <TextField label="项目名称" name="name" defaultValue="青禾协作" isRequired />
            <DialogFooter>
              <Button variant="secondary" onPress={close}>
                取消
              </Button>
              <Button type="submit">保存</Button>
            </DialogFooter>
          </form>
        )}
      </Dialog>
    </DialogTrigger>
  );
}

/**
 * 内容很长：只有中间正文区滚动，标题、右上角关闭按钮和底部按钮都在滚动区之外始终可见。
 */
export function LongContent() {
  return (
    <DialogTrigger>
      <Button variant="secondary">编辑通知设置</Button>
      <Dialog
        heading="通知设置"
        description="选择每类事件通过哪些方式通知你。"
        footer={({ close }) => (
          <>
            <Button variant="secondary" onPress={close}>
              取消
            </Button>
            <Button type="submit" form="notify-settings-form">
              保存
            </Button>
          </>
        )}
      >
        {({ close }) => (
          <Form
            id="notify-settings-form"
            onSubmit={(e) => {
              e.preventDefault();
              close();
            }}
          >
            {["部署成功", "部署失败", "构建变慢", "新成员加入", "权限变更", "账单", "安全提醒", "每周摘要", "评论提及", "审批请求", "额度用尽", "域名到期"].map(
              (name) => (
                <TextField key={name} label={name} name={name} defaultValue="邮件、站内信" />
              ),
            )}
          </Form>
        )}
      </Dialog>
    </DialogTrigger>
  );
}

/**
 * 大尺寸预览示例：`xl`（1200px 宽且接近视口高度）与 `full`（全屏铺满）适合承载文档或媒体查看器。
 */
export function Preview() {
  return (
    <>
      <DialogTrigger>
        <Button variant="secondary">xl</Button>
        <Dialog size="xl" heading="大尺寸预览">
          内容区撑满剩下的高度，查看器自己决定怎么排。
        </Dialog>
      </DialogTrigger>
      <DialogTrigger>
        <Button variant="secondary">full</Button>
        <Dialog size="full" heading="全屏预览">
          铺满整个窗口，没有边距和圆角。
        </Dialog>
      </DialogTrigger>
    </>
  );
}

/**
 * 三种常规宽度示例。
 */
export function Sizes() {
  return (
    <>
      <DialogTrigger>
        <Button variant="secondary">sm</Button>
        <Dialog size="sm" heading="小对话框">
          400px，用于一两个字段的表单。
        </Dialog>
      </DialogTrigger>
      <DialogTrigger>
        <Button variant="secondary">md</Button>
        <Dialog size="md" heading="中对话框">
          520px，默认宽度。
        </Dialog>
      </DialogTrigger>
      <DialogTrigger>
        <Button variant="secondary">lg</Button>
        <Dialog size="lg" heading="大对话框">
          720px，用于内容较多的编辑。小屏上都是屏幕宽度减去边距。
        </Dialog>
      </DialogTrigger>
    </>
  );
}

/**
 * 危险确认示例：设置 `tone="danger"`，点击遮罩不会关闭，确认按钮应使用明确动词。
 */
export function ConfirmDelete() {
  return (
    <DialogTrigger>
      <Button variant="destructive">删除项目</Button>
      <AlertDialog
        tone="danger"
        heading="删除工作区“星云看板”？"
        description="项目里的 32 个文件会被永久删除，无法恢复。"
        confirmLabel="删除项目"
      />
    </DialogTrigger>
  );
}

/**
 * 说明中包含列表：`description` 传入 JSX 时外层切换为 `div`，可安全嵌套列表元素。
 */
export function ConfirmWithList() {
  return (
    <DialogTrigger>
      <Button variant="secondary">清理分支</Button>
      <AlertDialog
        tone="danger"
        heading="删除 3 个已合并的分支？"
        description={
          <>
            <p>只删除本地分支，远端不受影响。</p>
            <ul>
              <li>fix/567-no-unused</li>
              <li>feat/card-footer</li>
              <li>feat/dialog-footer</li>
            </ul>
          </>
        }
        confirmLabel="删除分支"
      />
    </DialogTrigger>
  );
}

/**
 * 异步确认示例：`onConfirm` 返回 Promise 时确认按钮会进入等待状态，完成后自动关闭。
 */
export function AsyncConfirm() {
  const [count, setCount] = useState(0);
  return (
    <>
      <DialogTrigger>
        <Button variant="secondary">发布新版本</Button>
        <AlertDialog
          tone="default"
          heading="发布 v2.4.0？"
          description="发布后所有用户会在下次打开时更新。"
          confirmLabel="发布"
          onConfirm={() => new Promise<void>((resolve) => setTimeout(() => (setCount((c) => c + 1), resolve()), 1200))}
        />
      </DialogTrigger>
      <p aria-live="polite">{count ? `已发布 ${count} 次` : ""}</p>
    </>
  );
}

/**
 * `useConfirm` 示例：在事件处理中直接 `await` 确认结果，取消或按 Esc 返回 `false` 并归还焦点。
 */
export function UseConfirm() {
  const [confirm, dialog] = useConfirm();
  const [log, setLog] = useState("还没有操作");
  return (
    <Stack direction="horizontal" align="center">
      <Button
        variant="secondary"
        onPress={async () => {
          const ok = await confirm({
            tone: "danger",
            heading: "清空回收站？",
            description: "回收站里的 18 个文件会被永久删除。",
            confirmLabel: "清空回收站",
          });
          setLog(ok ? "已清空" : "已取消");
        }}
      >
        清空回收站
      </Button>
      <span>{log}</span>
      {dialog}
    </Stack>
  );
}

/**
 * 标题行操作区与无内边距正文：在标题右侧放置辅助操作，并通过 `bodyPadding="none"` 让文档或日志预览贴边铺满。
 */
export function FlushWithHeaderActions() {
  return (
    <DialogTrigger>
      <Button variant="secondary">预览构建日志</Button>
      <Dialog
        size="lg"
        heading="deploy-prod-20261206.log"
        bodyPadding="none"
        headerActions={
          <>
            <Button variant="ghost" size="sm" icon={<DownloadIcon />} aria-label="下载日志" />
            <Button variant="secondary" size="sm" iconRight={<ArrowUpRightIcon />}>
              原始日志
            </Button>
          </>
        }
      >
        <pre style={{ margin: 0, padding: "var(--space-4)", font: "var(--text-code)", background: "var(--surface-sunken)" }}>
          {`[00:12:04] Building static bundle...\n[00:12:19] Uploaded 198 routes to edge\n[00:12:21] Deployment verified`}
        </pre>
      </Dialog>
    </DialogTrigger>
  );
}

/**
 * 移动端自适应形态：`mobile="page"` 在桌面端居中弹出、在窄屏（小于 640px）切换为全屏独立页面表单；`mobile="sheet"` 在窄屏切换为底部面板。
 */
export function MobileAdaptive() {
  return (
    <>
      <DialogTrigger>
        <Button variant="secondary">编辑课程资料（窄屏整页）</Button>
        <Dialog heading="编辑课程资料" description="桌面端居中弹出，移动端铺满视口呈现独立表单页。" mobile="page">
          {({ close }) => (
            <Form
              onSubmit={(e) => {
                e.preventDefault();
                close();
              }}
            >
              <TextField label="课程名称" name="courseName" defaultValue="现代排印基础" isRequired />
              <TextArea label="课程简介" name="summary" rows={4} defaultValue="从字体结构、版面网格到响应式阅读节奏的系统实践。" />
              <DialogFooter>
                <Button variant="secondary" onPress={close}>
                  取消
                </Button>
                <Button type="submit">保存</Button>
              </DialogFooter>
            </Form>
          )}
        </Dialog>
      </DialogTrigger>
      <DialogTrigger>
        <Button variant="secondary">快捷分享设置（窄屏底栏）</Button>
        <Dialog heading="分享权限" description="调整当前相册的访问范围。" mobile="sheet" size="sm">
          {({ close }) => (
            <>
              <TextField label="访问口令" defaultValue="autumn-2026" />
              <DialogFooter>
                <Button variant="secondary" onPress={close}>
                  取消
                </Button>
                <Button onPress={close}>应用</Button>
              </DialogFooter>
            </>
          )}
        </Dialog>
      </DialogTrigger>
    </>
  );
}
