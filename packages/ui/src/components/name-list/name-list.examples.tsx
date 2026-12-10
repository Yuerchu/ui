"use client";

import { useState } from "react";
import { Avatar, AvatarGroup } from "../avatar/avatar";
import { NameList } from "./name-list";
import { Grid } from "../grid/grid";
import { Stack } from "../stack/stack";

const PEOPLE = ["陆明远", "苏瑾瑜", "顾行健", "韩清晏", "许知微"];

/**
 * 人少时全部列出，超出 `max` 时自动折叠为“另外 N 人”，并随当前语言环境切换顿号、逗号与连接词。
 */
export function Basic() {
  return (
    <Grid gap={2}>
      <p style={{ margin: 0 }}>
        <NameList names={PEOPLE.slice(0, 3)} /> 审阅了这份技术方案
      </p>
      <p style={{ margin: 0 }}>
        <NameList names={PEOPLE} max={3} /> 审阅了这份技术方案
      </p>
      <p style={{ margin: 0 }}>
        抄送给 <NameList names={["架构组", "前端组", "测试组", "文档组"]} max={2} rest={(n) => `另外 ${n} 个小组`} />
      </p>
    </Grid>
  );
}

/**
 * 搭配头像组展示：头像组展示 3 个头像与“+2”，文字说明列举前 3 位成员与可点击的“另外 2 人”按钮展开完整名单。
 */
export function WithAvatars() {
  const [all, setAll] = useState<string[] | null>(null);
  return (
    <Grid gap={2}>
      <Stack direction="horizontal" gap={2} align="center" wrap>
        <AvatarGroup aria-label="已读成员" max={3} size="sm">
          {PEOPLE.map((name) => (
            <Avatar key={name} name={name} />
          ))}
        </AvatarGroup>
        <span>
          <NameList names={PEOPLE} max={4} onShowRest={setAll} renderName={(name) => <strong>{name}</strong>} /> 已读
        </span>
      </Stack>
      {all ? <p style={{ margin: 0, color: "var(--text-secondary)" }}>另外还有：{all.join("、")}</p> : null}
    </Grid>
  );
}
