"use client";

import { useState } from "react";
import { Badge } from "../badge/badge";
import { Button } from "../button/button";
import { Switch } from "../switch/switch";
import { Tray, TrayPanel } from "./tray";
import { Stack } from "../stack/stack";

const DEPLOYS = [
  { id: "d1", branch: "fix/hl7-parser", time: "2 分钟前", status: "成功" },
  { id: "d2", branch: "main", time: "1 小时前", status: "成功" },
  { id: "d3", branch: "feat/qc-export", time: "昨天", status: "失败" },
];

/**
 * 检验报告服务的发布记录列表，顶部展示标题带与右侧操作按钮，面板自动在行间绘制分隔线。
 */
export function Deploys() {
  return (
    <div style={{ width: 420, maxWidth: "100%" }}>
      <Tray heading="部署记录" description="lis-report-web" actions={<Button size="sm" variant="ghost">查看全部</Button>}>
        <TrayPanel>
          {DEPLOYS.map((d) => (
            <Stack key={d.id} direction="horizontal" gap={2} align="center" style={{ padding: "var(--space-2) var(--space-3)" }}>
              <span style={{ flex: 1, fontFamily: "var(--font-mono)" }}>{d.branch}</span>
              <span style={{ color: "var(--text-secondary)" }}>{d.time}</span>
              <Badge size="sm" tone={d.status === "成功" ? "success" : "danger"}>
                {d.status}
              </Badge>
            </Stack>
          ))}
        </TrayPanel>
      </Tray>
    </div>
  );
}

/**
 * 检验科质控通知设置分组，底部凹槽栏放置状态提示与恢复默认按钮。
 */
export function Settings() {
  const [sms, setSms] = useState(true);
  const [digest, setDigest] = useState(false);
  return (
    <div style={{ width: 420, maxWidth: "100%" }}>
      <Tray
        heading="通知偏好"
        footer={
          <>
            <span>改动将立即生效</span>
            <Button size="sm" variant="ghost" onPress={() => (setSms(true), setDigest(false))}>
              恢复默认
            </Button>
          </>
        }
      >
        <TrayPanel>
          <div style={{ padding: "var(--space-3)" }}>
            <Switch isSelected={sms} onChange={setSms} description="危急值触发或室内质控失控时">
              危急值短信提醒
            </Switch>
          </div>
          <div style={{ padding: "var(--space-3)" }}>
            <Switch isSelected={digest} onChange={setDigest} description="每日 08:00 发送至值班组长">
              每日室间质控汇总
            </Switch>
          </div>
        </TrayPanel>
      </Tray>
    </div>
  );
}

/**
 * 省略标题并在内部面板设置 `divided={false}`，用于包裹单块命令片段或图表内容。
 */
export function Media() {
  return (
    <div style={{ width: 420, maxWidth: "100%" }}>
      <Tray>
        <TrayPanel divided={false}>
          <pre style={{ margin: 0, padding: "var(--space-3)", font: "var(--text-code, var(--text-small))", overflowX: "auto" }}>{"pnpm add @yuerchu/ui\npnpm docgen"}</pre>
        </TrayPanel>
      </Tray>
    </div>
  );
}
