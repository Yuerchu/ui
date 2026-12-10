"use client";

import { Avatar } from "../avatar/avatar";
import { Link } from "../link/link";
import { HoverCard } from "./hover-card";
import { Stack } from "../stack/stack";

function Person({ name, team, bio }: { name: string; team: string; bio: string }) {
  return (
    <>
      <Stack direction="horizontal" align="center">
        <Avatar name={name} size="lg" />
        <div>
          <div style={{ font: "var(--text-body-medium)" }}>{name}</div>
          <div style={{ color: "var(--text-secondary)" }}>{team}</div>
        </div>
      </Stack>
      <p style={{ margin: 0 }}>{bio}</p>
    </>
  );
}

/**
 * 成员资料预览：悬停或键盘聚焦人名链接时弹出资料卡，在多个触发元素间移动可快速切换。
 */
export function People() {
  return (
    <p style={{ margin: 0, lineHeight: 2 }}>
      本次权限策略变更由{" "}
      <HoverCard content={<Person name="沈砚" team="权限与安全组 · 管理员" bio="负责成员角色分配、操作审计与单点登录配置。" />}>
        <Link href="#shen">沈砚</Link>
      </HoverCard>{" "}
      和{" "}
      <HoverCard content={<Person name="唐嘉" team="财务与税务组 · 协作者" bio="维护企业开票抬头、税盘对接与月度对账。" />}>
        <Link href="#tang">唐嘉</Link>
      </HoverCard>{" "}
      联合复核，完整审批记录见变更日志。
    </p>
  );
}

/**
 * 链接预览：展示页面标题、摘要和来源域名，仅放置只读预览信息。
 */
export function LinkPreview() {
  return (
    <HoverCard
      placement="top start"
      content={
        <>
          <strong style={{ font: "var(--text-body-medium)" }}>React Aria：无障碍的 React 组件</strong>
          <span>一组没有样式的组件和 Hooks，处理键盘、焦点、读屏和国际化。</span>
          <span style={{ color: "var(--text-secondary)" }}>react-spectrum.adobe.com</span>
        </>
      }
    >
      <Link href="https://react-spectrum.adobe.com/react-aria/" isExternal>
        React Aria 文档
      </Link>
    </HoverCard>
  );
}
