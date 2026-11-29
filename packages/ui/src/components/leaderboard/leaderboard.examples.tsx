"use client";

import { Leaderboard } from "./leaderboard";

const ENTRIES = [
  { id: "luochuan", name: "骆川", href: "#luochuan", score: 48210 },
  { id: "songyanqiu", name: "山脊观测站·宋砚秋", href: "#songyanqiu", score: 31800 },
  { id: "qinzhi", name: "秦芷", score: 27450 },
  { id: "hezeyu", name: "贺泽宇", score: 9120 },
  { id: "me", name: "方知行", score: 8890 },
];

/**
 * 侧栏里程排行：高亮前三名，当前用户在榜内时标注“你”。
 */
export function Basic() {
  return (
    <div style={{ width: "min(100%, 20rem)" }}>
      <Leaderboard aria-label="本周徒步里程排行" entries={ENTRIES} unit="公里" currentId="me" />
    </div>
  );
}

/**
 * 当前用户不在前几名内时，在榜单底部以虚线分隔展示其实际名次。
 */
export function Outside() {
  return (
    <div style={{ width: "min(100%, 20rem)" }}>
      <Leaderboard aria-label="本月路书贡献排行" entries={ENTRIES.slice(0, 3)} unit="分" currentId="me" current={{ id: "me", name: "方知行", score: 320, rank: 128 }} />
    </div>
  );
}
