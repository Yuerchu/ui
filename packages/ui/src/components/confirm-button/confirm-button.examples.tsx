"use client";

import { useState } from "react";
import { ConfirmButton } from "./confirm-button";
import { Grid } from "../grid/grid";
import { Stack } from "../stack/stack";

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

/**
 * 点击后在原地展开确认并将焦点移至“取消”；确认后进入等待态，完成后显示“已删除”并在 2 秒后恢复。
 */
export function Basic() {
  return (
    <ConfirmButton variant="secondary" size="md" question="删除“Vim 快捷键方案”？" confirmLabel="删除" doneLabel="已删除" onConfirm={() => wait(800)}>
      删除方案
    </ConfirmButton>
  );
}

/**
 * 在列表行中使用小尺寸与 ghost 样式，确认后直接移除该条目，无需设置 doneLabel。
 */
export function InList() {
  const [rows, setRows] = useState(["默认快捷键方案", "华东发票抬头", "浏览器剪藏规则"]);
  return (
    <Grid as="ul" gap={1} style={{ maxWidth: 420 }}>
      {rows.map((name) => (
        <Stack key={name} as="li" direction="horizontal" align="center" justify="between">
          <span>{name}</span>
          <ConfirmButton
            size="sm"
            variant="ghost"
            question={`删除 ${name}？`}
            confirmLabel="删除"
            onConfirm={() => setRows((r) => r.filter((n) => n !== name))}
          >
            删除
          </ConfirmButton>
        </Stack>
      ))}
    </Grid>
  );
}

/**
 * 执行失败时退回询问状态以便重试或取消，并在旁侧提示错误原因。
 */
export function Failure() {
  const [error, setError] = useState<string>();
  return (
    <Stack direction="horizontal" align="center">
      <ConfirmButton
        variant="destructive"
        size="lg"
        question="撤销高明远的团队管理员权限？"
        confirmLabel="撤销"
        onConfirm={async () => {
          setError(undefined);
          await wait(600);
          setError("网络连接超时，权限尚未变更。");
          throw new Error("offline");
        }}
      >
        撤销权限
      </ConfirmButton>
      {error ? <span style={{ color: "var(--danger-fg)", font: "var(--text-small)" }}>{error}</span> : null}
    </Stack>
  );
}
