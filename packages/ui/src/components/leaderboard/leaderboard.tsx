"use client";

import { useNumberFormatter, VisuallyHidden } from "react-aria";
import { Link as AriaLink } from "react-aria-components";
import { useStrings } from "../../lib/i18n";
import { Avatar } from "../avatar/avatar";
import { Badge } from "../badge/badge";
import { leaderboardStrings } from "./leaderboard.strings";
import "./leaderboard.css";

/**
 * 展示用户积分或贡献排行榜，高亮前三名，并支持标注榜内或榜外当前用户的排名与得分。
 *
 * @packageDocumentation
 * @category 展示
 * @status 实验中
 */

export interface LeaderboardEntry {
  /** 用户唯一标识。 */
  id: string;
  /** 用户名或昵称。 */
  name: string;
  /** 头像图片地址。 */
  avatar?: string;
  /** 个人主页链接，传入后用户名渲染为链接。 */
  href?: string;
  /** 排行分值。 */
  score: number;
}

export interface LeaderboardProps {
  /** 已按名次排序的榜单条目列表。 */
  entries: readonly LeaderboardEntry[];
  /** 分值单位（如“积分”“贡献”），显示在每项数值之后。 */
  unit?: string;
  /** 当前登录用户的 `id`，用于在列表中高亮并标注“你”。 */
  currentId?: string;
  /** 当前用户不在列表内时，在榜单底部追加展示的数据与名次。 */
  current?: LeaderboardEntry & { rank: number };
  /** 榜单区域的可访问名称，例如“本周积分排行”。 */
  "aria-label"?: string;
  /** 自定义类名。 */
  className?: string;
}

/**
 * 基于有序列表的排行榜组件，自动以紧凑格式格式化分值，并在底部附加榜外用户的名次文本。
 */
export function Leaderboard({ entries, unit, currentId, current, "aria-label": ariaLabel, className }: LeaderboardProps) {
  const t = useStrings(leaderboardStrings);
  const compact = useNumberFormatter({ notation: "compact", maximumFractionDigits: 1 });
  const plain = useNumberFormatter();
  const row = (entry: LeaderboardEntry, rank: number, isOutside: boolean) => (
    <>
      <span className="ui-leaderboard__rank" data-top={rank <= 3 || undefined}>
        <span aria-hidden={isOutside ? undefined : true}>{plain.format(rank)}</span>
        {isOutside ? <VisuallyHidden elementType="span">{t.rank({ rank: plain.format(rank) })}</VisuallyHidden> : null}
      </span>
      <Avatar name={entry.name} src={entry.avatar} size="sm" isDecorative />
      <span className="ui-leaderboard__name">
        {entry.href ? <AriaLink href={entry.href} className="ui-leaderboard__link">{entry.name}</AriaLink> : entry.name}
        {entry.id === currentId ? <Badge tone="accent" size="sm">{t.you}</Badge> : null}
      </span>
      <span className="ui-leaderboard__score">
        {compact.format(entry.score)}
        {unit ? <span className="ui-leaderboard__unit"> {unit}</span> : null}
      </span>
    </>
  );
  const outside = current && !entries.some((e) => e.id === current.id);
  return (
    <div className={className ? `ui-leaderboard ${className}` : "ui-leaderboard"}>
      <ol aria-label={ariaLabel} className="ui-leaderboard__list">
        {entries.map((entry, index) => (
          <li key={entry.id} className="ui-leaderboard__row" data-current={entry.id === currentId || undefined}>
            {row(entry, index + 1, false)}
          </li>
        ))}
      </ol>
      {outside ? (
        <p className="ui-leaderboard__row" data-current="" data-outside="">
          {row({ ...current, id: currentId ?? current.id }, current.rank, true)}
        </p>
      ) : null}
    </div>
  );
}
