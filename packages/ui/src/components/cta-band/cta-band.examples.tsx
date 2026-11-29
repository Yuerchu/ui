"use client";

import { Button } from "../button/button";
import { CtaBand } from "./cta-band";

/**
 * 专题页底部横幅：包含主标题、简短说明，以及主次操作按钮。
 */
export function Basic() {
  return (
    <CtaBand
      heading="预约本季“青铜与玉”特展入馆时段"
      lead="每周二至周日开放分时段核销入馆，支持单人预约与团队人工讲解登记。"
      actions={
        <>
          <Button size="lg">立即预约参观</Button>
          <Button size="lg" variant="secondary">
            查看展期安排
          </Button>
        </>
      }
    />
  );
}
