"use client";

import { useState } from "react";
import { EyeIcon, EyeOffIcon, PlusIcon } from "../../lib/icons";
import { Button } from "../button/button";
import { FloatingActions } from "./floating-actions";

/**
 * 页面右下角悬浮操作组，包含常用快捷按钮与滚动后出现的“回到顶部”按钮。
 */
export function Basic() {
  const [dark, setDark] = useState(false);
  return (
    <>
      <p id="floating-actions-demo">向下滚动页面查看右下角操作组。{dark ? "当前已切换为深色外观。" : ""}</p>
      <FloatingActions topTargetId="floating-actions-demo">
        <Button size="lg" icon={<PlusIcon />} aria-label="新建快捷键配置" />
        <Button variant="secondary" size="lg" icon={dark ? <EyeIcon /> : <EyeOffIcon />} aria-label={dark ? "切换到浅色外观" : "切换到深色外观"} onPress={() => setDark(!dark)} />
      </FloatingActions>
    </>
  );
}
