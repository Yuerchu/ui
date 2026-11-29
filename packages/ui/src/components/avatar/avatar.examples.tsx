"use client";

import { useState } from "react";
import { CircleCheckIcon } from "../../lib/icons";
import { Button } from "../button/button";
import { Avatar, AvatarGroup } from "./avatar";

// 示例用的内联图片，不依赖外部网站
const PHOTO =
  "data:image/svg+xml," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" fill="#c7d2fe"/><circle cx="32" cy="26" r="12" fill="#6366f1"/><rect x="12" y="42" width="40" height="30" rx="15" fill="#6366f1"/></svg>`,
  );
// 解码失败的图片：演示加载失败时显示缩写（不用 404 地址，避免控制台报错）
const BROKEN = "data:image/png;base64,broken";

/**
 * 图片、缩写、加载失败。中文名取最后两个字，英文名取首尾两个词的首字母。
 */
export function Basic() {
  return (
    <>
      <Avatar name="张三" src={PHOTO} />
      <Avatar name="欧阳娜娜" />
      <Avatar name="Ada Lovelace" />
      <Avatar name="李四" src={BROKEN} />
    </>
  );
}

/**
 * 四种尺寸与组织方形头像：`sm` 仅显示最后一个汉字，`xl` 常用于个人主页头部。
 */
export function Sizes() {
  return (
    <>
      <Avatar name="欧阳娜娜" size="sm" />
      <Avatar name="欧阳娜娜" size="md" />
      <Avatar name="欧阳娜娜" size="lg" />
      <Avatar name="欧阳娜娜" size="xl" />
      <Avatar name="山行社" shape="square" size="lg" />
    </>
  );
}

/**
 * 一组成员叠放展示：最多显示 4 个头像，其余合并为“+N”。
 */
export function Group() {
  return (
    <AvatarGroup aria-label="路线领队" max={4}>
      <Avatar name="周牧" src={PHOTO} />
      <Avatar name="沈青" />
      <Avatar name="许清" />
      <Avatar name="Ada Lovelace" />
      <Avatar name="顾远" />
      <Avatar name="唐宁" />
    </AvatarGroup>
  );
}

/**
 * 姓名已在旁侧展示时设置 `isDecorative`，避免读屏重复播报。
 */
export function WithName() {
  return (
    <p>
      <Avatar name="周牧" size="sm" isDecorative /> 周牧 更新了路线轨距记录
    </p>
  );
}

/**
 * 加载占位与外层容器的 `aria-busy` 配合使用，头像占位本身对读屏隐藏。
 */
export function Loading() {
  const [isLoading, setLoading] = useState(true);
  return (
    <div style={{ display: "flex", flexDirection: "row", alignItems: "center", gap: "var(--space-3)" }} aria-busy={isLoading}>
      <Avatar name={isLoading ? "" : "周牧"} src={PHOTO} isLoading={isLoading} />
      <Avatar name={isLoading ? "" : "编辑部"} shape="square" isLoading={isLoading} />
      <Button variant="secondary" size="sm" onPress={() => setLoading((v) => !v)}>
        {isLoading ? "加载完成" : "重新加载"}
      </Button>
    </div>
  );
}

/** 装饰框和认证角标随头像尺寸等比缩放，装饰框仅作视觉展示。 */
export function Decorated() {
  const frame = (
    <svg viewBox="0 0 40 40" aria-hidden="true" focusable="false">
      <circle cx="20" cy="20" r="17" fill="none" stroke="currentColor" strokeWidth="2" />
      <path d="M13 5 16 2 20 5 24 2 27 5" fill="none" stroke="currentColor" strokeWidth="2" />
    </svg>
  );
  return (
    <div style={{ display: "flex", flexDirection: "row", gap: "var(--space-6)", padding: "var(--space-2)", alignItems: "center" }}>
      <Avatar name="沈青" src={PHOTO} size="sm" frame={frame} badge={<CircleCheckIcon />} badgeLabel="已认证" />
      <Avatar name="顾远" size="md" frame={frame} badge={<CircleCheckIcon />} badgeLabel="已认证" />
      <Avatar name="唐宁" size="lg" frame={frame} badge={<CircleCheckIcon />} badgeLabel="已认证" />
    </div>
  );
}

/** 不传装饰框时也可单独展示角标，方形头像的图片仍按圆角裁切。 */
export function BadgeOnly() {
  return (
    <div style={{ display: "flex", gap: "var(--space-5)", padding: "var(--space-2)" }}>
      <Avatar name="设计组" src={PHOTO} shape="square" size="lg" badge={<CircleCheckIcon />} badgeLabel="已认证" />
      <Avatar name="沈青" size="md" badge={<CircleCheckIcon />} badgeLabel="在线" />
    </div>
  );
}
