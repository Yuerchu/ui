"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "../button/button";
import { Segment, SegmentedControl } from "../segmented-control/segmented-control";
import { TextField } from "../text-field/text-field";
import { closeToast, toast, updateToast } from "../toast/toast";
import { NotificationCard, NotificationStack } from "./notification-stack";

const loans = [
  { id: "meter", heading: "借用照度计", summary: "建筑实训组要测量阅览室的采光。", detail: "周三上午领取，当天归还。" },
  { id: "recorder", heading: "借用录音笔", summary: "校史馆准备采集口述资料。", detail: "周四下午领取，周五归还。" },
  { id: "tripod", heading: "借用三脚架", summary: "摄影社准备拍摄社团合影。", detail: "周五中午领取，当天下午归还。" },
];

type Loan = (typeof loans)[number];
const actionsLayout = { display: "flex", flexWrap: "wrap", gap: "var(--space-2)" } as const;

function LoanCard({ loan, onDecide, onDefer, onHide }: {
  loan: Loan;
  onDecide: (result: "允许" | "拒绝") => void;
  onDefer: () => void;
  onHide?: () => void;
}) {
  const [expanded, setExpanded] = useState(false);
  return (
    <NotificationCard
      heading={loan.heading}
      description={<>{loan.summary}{expanded ? <p>{loan.detail}</p> : null}</>}
      {...(onHide ? { onDismiss: onHide, dismissLabel: "暂不提醒这条申请" } : {})}
      actions={<>
        <Button size="sm" onPress={() => onDecide("允许")}>允许</Button>
        <Button size="sm" variant="secondary" onPress={() => onDecide("拒绝")}>拒绝</Button>
        <Button size="sm" variant="ghost" aria-expanded={expanded} onPress={() => setExpanded(!expanded)}>查看详情</Button>
        <Button size="sm" variant="ghost" onPress={onDefer}>稍后处理</Button>
      </>}
    />
  );
}

/** 管理员可以查看器材借用详情，也可以把申请移到队尾稍后处理。关闭录音笔申请的提醒后，收件箱里仍保留这条申请。 */
export function LoanRequests() {
  const [pending, setPending] = useState<Loan[] | null>(null);
  const [hidden, setHidden] = useState<string[]>([]);
  const [decision, setDecision] = useState<string | null>(null);
  return (
    <div>
      <Button onPress={() => { setPending((current) => current ?? loans); setHidden([]); }}>打开借用收件箱</Button>
      <p role="status">待处理申请：{pending?.length ?? 0}{decision === null ? null : `。${decision}`}</p>
      <NotificationStack>
        {pending?.map((loan) => hidden.includes(loan.id) ? null : (
          <LoanCard key={loan.id} loan={loan}
            onDecide={(result) => {
              setDecision(`已${result}${loan.heading}`);
              setPending((current) => (current ?? []).filter((item) => item.id !== loan.id));
            }}
            onDefer={() => setPending((current) => current === null ? null : [
              ...current.filter((item) => item.id !== loan.id), ...current.filter((item) => item.id === loan.id),
            ])}
            {...(loan.id === "recorder" ? { onHide: () => setHidden((ids) => [...ids, loan.id]) } : {})}
          />
        )) ?? null}
      </NotificationStack>
    </div>
  );
}

/** 传入 `collapsible` 后，多条待处理请求会默认叠成一组，只完整展示队首并露出后续边缘，避免遮挡正文。 */
export function CollapsibleRequests() {
  const [pending, setPending] = useState<Loan[] | null>(null);
  return (
    <div>
      <Button onPress={() => setPending((current) => current ?? loans)}>打开叠放通知</Button>
      <NotificationStack collapsible aria-label="叠放借用申请">
        {pending?.map((loan) => (
          <LoanCard key={loan.id} loan={loan}
            onDecide={() => setPending((current) => (current ?? []).filter((item) => item.id !== loan.id))}
            onDefer={() => setPending((current) => current === null ? null : [
              ...current.filter((item) => item.id !== loan.id), ...current.filter((item) => item.id === loan.id),
            ])}
          />
        )) ?? null}
      </NotificationStack>
    </div>
  );
}

/** 值班交接提醒会保留到器材核对完成或管理员转去填写备注。导出清单的回执使用 Toast，关闭回执不会移除交接提醒。 */
export function WithToast() {
  const [placement, setPlacement] = useState<"top" | "bottom-end">("top");
  const [handoff, setHandoff] = useState(false);
  const notes = useRef<HTMLInputElement>(null);
  const receipt = useRef<string | null>(null);
  const [hasReceipt, setHasReceipt] = useState(false);
  useEffect(() => () => {
    const key = receipt.current;
    receipt.current = null;
    if (key !== null) closeToast(key);
  }, []);

  function exportList() {
    if (receipt.current !== null) return;
    const key = toast({
      title: "交接清单已导出", tone: "success",
      onClose: () => {
        if (receipt.current !== key) return;
        receipt.current = null;
        setHasReceipt(false);
      },
    });
    receipt.current = key;
    setHasReceipt(true);
  }

  return (
    <div>
      <SegmentedControl size="sm" aria-label="交接提醒的位置" selectedKey={placement}
        onSelectionChange={(key) => { if (key === "top" || key === "bottom-end") setPlacement(key); }}>
        <Segment id="top">顶部</Segment>
        <Segment id="bottom-end">右下角</Segment>
      </SegmentedControl>
      <div style={actionsLayout}>
        <Button onPress={() => setHandoff(true)}>接收交接提醒</Button>
        <Button variant="secondary" isDisabled={hasReceipt} onPress={exportList}>导出清单</Button>
        <Button variant="ghost" isDisabled={!hasReceipt} onPress={() => {
          if (receipt.current !== null) updateToast(receipt.current, {
            description: "清单含借出器材、归还日期和下班前要核对的附件。请把纸质副本交给晚班管理员存档。",
          });
        }}>展开导出明细</Button>
        <Button variant="ghost" isDisabled={!hasReceipt} onPress={() => {
          if (receipt.current !== null) closeToast(receipt.current);
        }}>关闭导出回执</Button>
      </div>
      <TextField ref={notes} label="交接备注" />
      <NotificationStack placement={placement} aria-label="值班交接">
        {handoff ? (
          <NotificationCard key="handoff" heading="核对晚班器材" description="请核对器材柜里的照度计、录音笔和三脚架。数量有出入时，在交接备注里记下器材编号。"
            actions={<>
              <Button size="sm" onPress={() => setHandoff(false)}>已核对</Button>
              <Button size="sm" variant="secondary" onPress={() => { notes.current?.focus(); setHandoff(false); }}>
                去写交接备注
              </Button>
            </>}
          />
        ) : null}
      </NotificationStack>
    </div>
  );
}
