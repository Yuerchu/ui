import { defineStrings } from "../../lib/i18n";

export const leaderboardStrings = defineStrings(
  {
    you: "你",
    rank: (v: { rank: string }) => `第 ${v.rank} 名`,
  },
  {
    you: "You",
    rank: (v: { rank: string }) => `No. ${v.rank}`,
  },
);
