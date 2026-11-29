"use client";

import { useState } from "react";
import { TextField } from "../text-field/text-field";
import { SaveBar } from "./save-bar";

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

/**
 * 修改默认开票抬头后显示保存条，支持异步保存并收起或一键撤销。
 */
export function Basic() {
  const saved = "杭州锐新精密制造有限公司";
  const [name, setName] = useState(saved);
  const [stored, setStored] = useState(saved);
  return (
    <div style={{ display: "grid", gap: "var(--space-4)", maxWidth: 360, paddingBlockEnd: 72 }}>
      <TextField label="默认开票抬头" value={name} onChange={setName} />
      <SaveBar
        isDirty={name !== stored}
        onDiscard={() => setName(stored)}
        onSave={async () => {
          await wait(600);
          setStored(name);
        }}
      />
    </div>
  );
}

/**
 * 保存失败时操作条保持显示，并将提示切换为“保存失败，再试一次”。
 */
export function SaveFailed() {
  const initial = "https://tax-gw.xinrui.local:8443";
  const [endpoint, setEndpoint] = useState(initial);
  return (
    <div style={{ display: "grid", gap: "var(--space-4)", maxWidth: 360, paddingBlockEnd: 72 }}>
      <TextField label="税控接口地址" value={endpoint} onChange={setEndpoint} />
      <SaveBar
        isDirty={endpoint !== initial}
        onDiscard={() => setEndpoint(initial)}
        onSave={async () => {
          await wait(400);
          return false;
        }}
      />
    </div>
  );
}
