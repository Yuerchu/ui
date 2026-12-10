"use client";

import { useState } from "react";
import { Button } from "../button/button";
import { Steps } from "./steps";
import { Grid } from "../grid/grid";
import { Stack } from "../stack/stack";

const ITEMS = [
  { label: "上传图纸", description: "CAD 与 PDF 版" },
  { label: "校验图签", description: "图号与比例核对" },
  { label: "专业会签" },
  { label: "归档入库" },
];

/**
 * 工程图纸归档向导，传入 `onStepPress` 后可点击已完成步骤返回修改。
 */
export function Wizard() {
  const [current, setCurrent] = useState(1);
  return (
    <Grid gap={4} style={{ width: "100%" }}>
      <Steps items={ITEMS} current={current} onStepPress={setCurrent} orientation="horizontal" />
      <Stack direction="horizontal" gap={2}>
        <Button variant="secondary" isDisabled={current === 0} onPress={() => setCurrent((c) => c - 1)}>
          上一步
        </Button>
        <Button isDisabled={current >= ITEMS.length} onPress={() => setCurrent((c) => c + 1)}>
          下一步
        </Button>
      </Stack>
    </Grid>
  );
}

/**
 * 纵向步骤条，演示检验科生化标本检测流程中的质控异常提示。
 */
export function Vertical() {
  return (
    <Steps
      orientation="vertical"
      current={2}
      items={[
        { label: "标本核收", description: "条码扫描通过，核对患者与申请单信息" },
        { label: "离心前处理", description: "3500 转/分离心 10 分钟，血清分离完成" },
        { label: "生化仪上机质控", description: "质控异常：钾离子高值质控品超出 2SD 范围", isError: true },
        { label: "审核签发报告" },
      ]}
    />
  );
}
