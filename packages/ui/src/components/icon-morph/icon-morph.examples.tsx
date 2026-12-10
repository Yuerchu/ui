"use client";

import { useState } from "react";
import { Button } from "../button/button";
import { IconMorph } from "./icon-morph";
import { Stack } from "../stack/stack";

/**
 * 演示菜单、添加、展开与播放四组图标在按钮中的状态形变效果。
 */
export function Toggles() {
  const [menu, setMenu] = useState(false);
  const [add, setAdd] = useState(false);
  const [more, setMore] = useState(false);
  const [playing, setPlaying] = useState(false);
  return (
    <Stack direction="horizontal" gap={2}>
      <Button variant="secondary" icon={<IconMorph icon="menu" isActive={menu} />} aria-label="菜单" aria-expanded={menu} onPress={() => setMenu((v) => !v)} />
      <Button variant="secondary" icon={<IconMorph icon="plus" isActive={add} />} aria-label={add ? "取消添加" : "添加"} onPress={() => setAdd((v) => !v)} />
      <Button variant="secondary" icon={<IconMorph icon="chevron" isActive={more} />} aria-label="详情" aria-expanded={more} onPress={() => setMore((v) => !v)} />
      <Button variant="secondary" icon={<IconMorph icon="play" isActive={playing} />} aria-label={playing ? "暂停" : "播放"} onPress={() => setPlaying((v) => !v)} />
    </Stack>
  );
}
