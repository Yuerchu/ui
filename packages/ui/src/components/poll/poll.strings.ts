import { defineStrings } from "../../lib/i18n";

export const pollStrings = defineStrings(
  {
    vote: "投票",
    single: "单选",
    multiple: (v: { max: string }) => `多选，最多 ${v.max} 项`,
    multipleAny: "多选",
    voters: (v: { count: string }) => `${v.count} 人参与`,
    ends: "截止",
    closed: "投票已结束",
    yours: "你的选择",
    result: (v: { percent: string; votes: string }) => `${v.percent}，${v.votes} 票`,
    failed: "投票失败，请重试",
    voted: "已投票",
    versus: "对决",
  },
  {
    vote: "Vote",
    single: "Choose one",
    multiple: (v: { max: string }) => `Choose up to ${v.max}`,
    multipleAny: "Choose any",
    voters: (v: { count: string }) => `${v.count} voters`,
    ends: "Ends",
    closed: "Poll closed",
    yours: "Your choice",
    result: (v: { percent: string; votes: string }) => `${v.percent}, ${v.votes} votes`,
    failed: "Failed to submit vote. Please try again",
    voted: "Vote recorded",
    versus: "Versus",
  },
);
