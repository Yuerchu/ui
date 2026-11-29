"use client";

import { CircleCheckIcon, MoreIcon } from "../../lib/icons";
import { Badge } from "../badge/badge";
import { Button } from "../button/button";
import { Menu, MenuItem, MenuTrigger } from "../menu/menu";
import { ToggleButton } from "../toggle-button/toggle-button";
import { ProfileHeader } from "./profile-header";

// 示例图片用内联 SVG 生成，不依赖外部素材
const COVER = `data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="300" viewBox="0 0 1200 300"><rect width="1200" height="300" fill="#dbeafe"/><path d="M0 230 L220 120 L420 200 L640 90 L900 210 L1200 140 L1200 300 L0 300 Z" fill="#1e3a8a"/></svg>`,
)}`;
const FRAME = (
  <svg viewBox="0 0 100 100" aria-hidden="true">
    <circle cx="50" cy="50" r="47" fill="none" stroke="#f59e0b" strokeWidth="5" strokeDasharray="10 6" />
  </svg>
);

/**
 * 完整个人主页头部：展示封面、带框和认证角标的头像、徽章行、简介、补充资料、可点击统计及操作按钮。
 */
export function Basic() {
  return (
    <div style={{ width: "100%" }}>
      <ProfileHeader
        name="唐语桐"
        headingLevel={2}
        cover={COVER}
        avatarFrame={FRAME}
        avatarBadge={<CircleCheckIcon />}
        avatarBadgeLabel="已认证"
        badges={
          <>
            <Badge tone="accent" size="sm">独立音乐人</Badge>
            <Badge tone="success" size="sm">认证专栏</Badge>
            <Badge size="sm">年度创作</Badge>
          </>
        }
        bio="独立唱作人与现场制作人，记录编曲思路、模拟合成器实验与巡演现场手记。"
        meta={
          <>
            <span>成都</span>
            <span>2021 年加入</span>
          </>
        }
        stats={[
          { label: "关注", value: "86", href: "#following" },
          { label: "粉丝", value: "1.2万", href: "#followers" },
          { label: "获赞", value: "4.8万" },
          { label: "专栏", value: "132" },
        ]}
        actions={
          <>
            <ToggleButton>关注</ToggleButton>
            <Button variant="secondary">私信</Button>
            <MenuTrigger>
              <Button variant="ghost" icon={<MoreIcon />} aria-label="更多操作" />
              <Menu>
                <MenuItem id="share">分享主页</MenuItem>
                <MenuItem id="block" tone="danger">拉黑</MenuItem>
              </Menu>
            </MenuTrigger>
          </>
        }
      />
    </div>
  );
}

/**
 * 精简模式：未传封面时显示浅色背景占位，适用于查看本人主页时提供“编辑资料”入口。
 */
export function Minimal() {
  return (
    <div style={{ width: "min(100%, 32rem)" }}>
      <ProfileHeader name="顾远" headingLevel={2} bio="还没有填写简介。" stats={[{ label: "关注", value: "3" }, { label: "粉丝", value: "0" }]}
        actions={<Button variant="secondary" size="sm">编辑资料</Button>} />
    </div>
  );
}
