"use client";

import { TextArea } from "./text-area";

/**
 * 寄件备注：高度随输入内容自动增长，最少显示 3 行，支持通过右下角把手拖动调整高度。
 */
export function Basic() {
  return <TextArea label="寄件备注" description="可填写上门取件时间或特殊包装要求。" name="note" />;
}

/**
 * 字数上限：配置 `maxLength` 后右下角显示“已输入 / 上限”，达到上限时转为警示色；配合 `maxRows={6}` 限制最大行数。
 */
export function WithLimit() {
  return <TextArea label="反馈" placeholder="遇到了什么问题？" maxLength={200} maxRows={6} isRequired />;
}

/**
 * 禁用和只读。
 */
export function DisabledAndReadOnly() {
  return (
    <>
      <TextArea label="审计备注" defaultValue="由组织管理员在 10 月 20 日添加。" isReadOnly />
      <TextArea label="内部说明" defaultValue="仅管理员可编辑。" isDisabled />
    </>
  );
}

const PHRASES: Record<string, string> = {
  周三: "之后依赖缓存一直没有命中，",
  命中: "原因是缓存的 key 包含了 lockfile 的哈希。",
  哈希: "下一步改成按依赖列表生成 key。",
};

/**
 * 行内补全：停顿半秒、光标在末尾时出现灰色的续写。Tab 接受全部，Ctrl + → 接受一个词，Esc 取消；照着建议打字时建议跟着缩短。
 * 这里按最后几个字查一张表模拟模型；真实场景里 getCompletion 请求模型，并把 signal 传给 fetch。
 */
export function Completion() {
  return (
    <TextArea
      label="事故说明"
      defaultValue="周三"
      description="写到一半停一下，会出现续写建议。"
      getCompletion={async (text, signal) => {
        await new Promise((resolve) => setTimeout(resolve, 200));
        if (signal.aborted) return null;
        // 去掉末尾的空白和标点再查
        const end = text.replace(/[\s，。、]+$/u, "");
        const key = Object.keys(PHRASES).find((k) => end.endsWith(k));
        return key ? PHRASES[key] : null;
      }}
    />
  );
}
