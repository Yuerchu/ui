"use client";

import { useState } from "react";
import { useNumberFormatter } from "react-aria";
import { InfoIcon } from "../../lib/icons";
import { Badge } from "../badge/badge";
import { Button } from "../button/button";
import { Dialog, DialogTrigger } from "../dialog/dialog";
import { TextField } from "../text-field/text-field";
import { Kanban, KanbanCard, KanbanColumn, type KanbanColumnData, type KanbanItem } from "./kanban";

interface ReleaseTask extends KanbanItem {
  team: string;
  summary: string;
  acceptance: string;
}

const releaseColumns: KanbanColumnData<ReleaseTask>[] = [
  {
    id: "todo", heading: "待办", cards: [
      { id: "design", textValue: "确认设计稿", team: "设计", summary: "核对窄屏下的付款页。",
        acceptance: "收款方、金额和确认按钮在小屏上都完整可见。" },
      { id: "window", textValue: "安排发布窗口", team: "运维", summary: "和门店敲定停机时段。",
        acceptance: "收银高峰之外留出半小时，并通知值班同事。" },
    ],
  },
  {
    id: "doing", heading: "进行中", cards: [
      { id: "api", textValue: "接口联调", team: "研发", summary: "用测试订单对齐退款状态。",
        acceptance: "重复收到同一笔退款通知时，订单只更新一次。" },
      { id: "rollback", textValue: "演练回滚", team: "运维", summary: "在备用收银机上恢复旧版。",
        acceptance: "恢复后能继续结账，离线订单没有丢失。" },
    ],
  },
  { id: "review", heading: "待验收", cards: [] },
  {
    id: "done", heading: "已完成", cards: [
      { id: "package", textValue: "签发安装包", team: "研发", summary: "给试点门店留一份离线包。",
        acceptance: "断网安装后，签名校验通过并能打开收银台。" },
    ],
  },
];

/** 门店准备更新收银系统时，发布负责人可以调整任务顺序并查看每项任务的验收要求。“已完成”列默认折叠。 */
export function ReleaseBoard() {
  const [columns, setColumns] = useState(releaseColumns);
  const [moves, setMoves] = useState(0);
  const format = useNumberFormatter();
  return (
    <div style={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr)", gap: "var(--space-2)", width: "100%" }}>
      <Kanban
        aria-label="版本发布看板"
        columns={columns}
        onMove={(next) => {
          setColumns(next);
          setMoves((count) => count + 1);
        }}
      >
        {(column) => (
          <KanbanColumn key={column.id} column={column} defaultCollapsed={column.id === "done"}>
            {(card) => (
              <KanbanCard
                card={card}
                actions={
                  <DialogTrigger>
                    <Button size="sm" variant="ghost" icon={<InfoIcon />} aria-label={`查看${card.textValue}的验收要求`} />
                    <Dialog heading={`${card.textValue}的验收要求`}>{card.acceptance}</Dialog>
                  </DialogTrigger>
                }
              >
                <div style={{ display: "grid", gap: "var(--space-1)", justifyItems: "start" }}>
                  <strong>{card.textValue}</strong>
                  <span>{card.summary}</span>
                  <Badge size="sm">{card.team}</Badge>
                </div>
              </KanbanCard>
            )}
          </KanbanColumn>
        )}
      </Kanban>
      <p>本次调整：{format.format(moves)} 次</p>
    </div>
  );
}

interface Proof extends KanbanItem {
  note: string;
}

const proofColumns: KanbanColumnData<Proof>[] = [
  { id: "todo", heading: "待校对", cards: [{ id: "design", textValue: "封面与书脊", note: "核对书脊厚度" }] },
  { id: "doing", heading: "校对中", cards: [{ id: "contents", textValue: "目录页码", note: "确认附录起始页" }] },
];

/** 只读三列：顺序由别处维护，这里不提供拖动和移动菜单。 */
export function ReadOnlyBoard() {
  return (
    <Kanban aria-label="发布进度" columns={proofColumns} isReadOnly>
      {(column) => (
        <KanbanColumn column={column}>
          {(card) => <KanbanCard card={card}>{card.textValue}</KanbanCard>}
        </KanbanColumn>
      )}
    </Kanban>
  );
}

/** 校对员可以在画册校样的卡片上填写备注。把卡片移到下一列后，仍可继续编辑原来的备注。 */
export function EditableBoard() {
  const [columns, setColumns] = useState(proofColumns);
  function updateNote(columnId: string, cardId: string, note: string) {
    setColumns((current) => current.map((column) => {
      if (column.id !== columnId) return column;
      return { ...column, cards: column.cards.map((card) => card.id === cardId ? { ...card, note } : card) };
    }));
  }
  return (
    <Kanban aria-label="画册校样看板" columns={columns} onMove={setColumns}>
      {(column) => (
        <KanbanColumn key={column.id} column={column}>
          {(card) => (
            <KanbanCard card={card}>
              <div style={{ display: "grid", gap: "var(--space-2)", minWidth: 0 }}>
                <strong>{card.textValue}</strong>
                <TextField
                  label="校样备注"
                  size="sm"
                  value={card.note}
                  onChange={(note) => updateNote(column.id, card.id, note)}
                />
              </div>
            </KanbanCard>
          )}
        </KanbanColumn>
      )}
    </Kanban>
  );
}
