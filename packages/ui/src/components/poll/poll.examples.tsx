"use client";

import { useState } from "react";
import type { PollOption } from "./poll";
import { Poll } from "./poll";
import { Grid } from "../grid/grid";

// 相对时间按固定的“现在”算，文档每次打开都一样
const NOW = "2026-11-12T10:00:00+08:00";

function useVote(initial: PollOption[]) {
  const [options, setOptions] = useState(initial);
  const [votedIds, setVotedIds] = useState<string[]>([]);
  const vote = (ids: string[]) => {
    setOptions((list) => list.map((o) => (ids.includes(o.id) ? { ...o, votes: o.votes + 1 } : o)));
    setVotedIds(ids);
  };
  return { options, votedIds, vote };
}

/**
 * 单选投票：选中一项并点击“投票”后展示票数、比例与“你的选择”标记。
 */
export function Basic() {
  const { options, votedIds, vote } = useVote([
    { id: "wusun", label: "乌孙古道", votes: 128 },
    { id: "genie", label: "格聂南线", votes: 96 },
    { id: "gongga", label: "贡嘎西坡", votes: 41 },
    { id: "yubeng", label: "雨崩转山", votes: 77 },
  ]);
  return (
    <div style={{ width: "min(100%, 32rem)" }}>
      <Poll variant="list" question="国庆五天重装线，你更想去哪一条？" options={options} votedIds={votedIds} onVote={vote} endsAt="2026-11-15T10:00:00+08:00" now={NOW} />
    </div>
  );
}

/**
 * 限项多选与已截止投票：选满 2 项后其余选项自动禁用；已截止投票直接展示统计结果。
 */
export function Multiple() {
  const { options, votedIds, vote } = useVote([
    { id: "water", label: "营地水源", votes: 310 },
    { id: "elevation", label: "海拔爬升", votes: 205 },
    { id: "exit", label: "下撤路口", votes: 188 },
    { id: "signal", label: "信号覆盖", votes: 260 },
  ]);
  return (
    <Grid gap={4} style={{ width: "min(100%, 32rem)" }}>
      <Poll question="长线徒步出发前，你最看重路书里的哪两项信息？" selectionMode="multiple" maxSelections={2} options={options} votedIds={votedIds} onVote={vote} voters={512} now={NOW} />
      <Poll question="上一期：重装睡袋你更常用哪种温标？" isClosed voters={890}
        options={[{ id: "a", label: "-5℃ 羽绒", votes: 402 }, { id: "b", label: "0℃ 羽绒", votes: 231 }, { id: "c", label: "棉睡袋", votes: 257 }]} />
    </Grid>
  );
}

/**
 * 两方对决：点击任一侧按钮即完成投票，结果展示为双色分段比例条。
 */
export function Versus() {
  const { options, votedIds, vote } = useVote([
    { id: "poles", label: "双登山杖", votes: 342 },
    { id: "light", label: "轻装徒手", votes: 518 },
  ]);
  return (
    <div style={{ width: "min(100%, 32rem)" }}>
      <Poll variant="versus" question="短途单日徒步：双杖还是轻装徒手？" options={options} votedIds={votedIds} onVote={(ids) => vote(ids)} />
    </div>
  );
}
