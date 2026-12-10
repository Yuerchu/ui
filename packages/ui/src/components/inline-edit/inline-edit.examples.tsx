"use client";

import { useState } from "react";
import { Stack } from "../stack/stack";
import { Cell, Column, Row, Table, TableBody, TableHeader } from "../table/table";
import { InlineEdit } from "./inline-edit";

/**
 * 详情页独立字段：点击或聚焦后按 Enter、F2、直接打字开始编辑，Enter 保存，Esc 取消；校验不通过时保持编辑并展示错误。
 */
export function Basic() {
  const [account, setAccount] = useState("shenql-main");
  return (
    <InlineEdit
      aria-label="员工账号"
      size="md"
      value={account}
      onCommit={setAccount}
      validate={(v) => (v.trim() === "" ? "员工账号不能为空" : /\s/.test(v) ? "员工账号不能包含空格" : null)}
    />
  );
}

/**
 * 异步保存：`onCommit` 返回 Promise 时，等待期间输入框保持只读并显示加载指示；抛出错误则保留编辑态。输入包含“失败”可模拟保存异常。
 */
export function AsyncSave() {
  const [note, setNote] = useState("");
  return (
    <InlineEdit
      aria-label="入职备注"
      placeholder="添加入职备注"
      value={note}
      onCommit={(v) =>
        new Promise<void>((resolve, reject) =>
          setTimeout(() => {
            if (v.includes("失败")) reject(new Error("保存失败：网络连接中断"));
            else {
              setNote(v);
              resolve();
            }
          }, 800),
        )
      }
    />
  );
}

interface Member {
  id: string;
  name: string;
  role: string;
  email: string;
}

/**
 * 表格内编辑：使用 `size="sm"`。编辑期间方向键留给输入框；按 Tab 保存后会直接跳转到下一个可编辑单元格并进入编辑。
 */
export function InTable() {
  const [members, setMembers] = useState<Member[]>([
    { id: "1", name: "沈清岚", role: "前端", email: "shenql@example.com" },
    { id: "2", name: "陆维安", role: "后端", email: "luwa@example.com" },
    { id: "3", name: "许嘉言", role: "设计", email: "" },
  ]);
  const update = (id: string, patch: Partial<Member>) => setMembers((ms) => ms.map((m) => (m.id === id ? { ...m, ...patch } : m)));
  return (
    <Table aria-label="新员工花名册" size="sm">
      <TableHeader>
        <Column id="name" isRowHeader>
          姓名
        </Column>
        <Column id="role">岗位</Column>
        <Column id="email">企业邮箱</Column>
      </TableHeader>
      <TableBody items={members}>
        {(m) => (
          <Row id={m.id}>
            <Cell>{m.name}</Cell>
            <Cell>
              <InlineEdit aria-label={`${m.name}的岗位`} size="sm" value={m.role} onCommit={(role) => update(m.id, { role })} />
            </Cell>
            <Cell>
              <InlineEdit
                aria-label={`${m.name}的企业邮箱`}
                size="sm"
                value={m.email}
                onCommit={(email) => update(m.id, { email })}
                validate={(v) => (v !== "" && !/^\S+@\S+\.\S+$/.test(v) ? "邮箱格式不对" : null)}
              />
            </Cell>
          </Row>
        )}
      </TableBody>
    </Table>
  );
}

/**
 * 禁用状态：仅作只读展示，不显示编辑图标。
 */
export function Disabled() {
  return <InlineEdit aria-label="员工编号" defaultValue="emp_2026042" isDisabled size="sm" />;
}

const STATUS = [
  { id: "todo", label: "待报到" },
  { id: "doing", label: "办理中" },
  { id: "done", label: "已入职" },
];

/**
 * 数字与下拉编辑器：培训预算按人民币格式化并限制不小于 0；入职状态通过下拉菜单选择后立即保存，按 Esc 取消。
 */
export function Editors() {
  const [budget, setBudget] = useState("12800");
  const [status, setStatus] = useState("doing");
  return (
    <Stack as="dl" gap={2} style={{ margin: 0, maxWidth: 360 }}>
      <Stack direction="horizontal" align="center" gap={4}>
        <dt style={{ minWidth: "5em" }}>培训预算</dt>
        <dd style={{ margin: 0, flex: 1 }}>
          <InlineEdit aria-label="培训预算" type="number" value={budget} onCommit={setBudget} formatOptions={{ style: "currency", currency: "CNY" }} minValue={0} />
        </dd>
      </Stack>
      <Stack direction="horizontal" align="center" gap={4}>
        <dt style={{ minWidth: "5em" }}>入职状态</dt>
        <dd style={{ margin: 0, flex: 1 }}>
          <InlineEdit aria-label="入职状态" type="select" options={STATUS} value={status} onCommit={setStatus} />
        </dd>
      </Stack>
    </Stack>
  );
}
