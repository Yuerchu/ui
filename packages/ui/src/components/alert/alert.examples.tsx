"use client";

import { useState } from "react";
import { Button } from "../button/button";
import { Link } from "../link/link";
import { Alert } from "./alert";

/**
 * 展示四种不同语气的提示框，标题概括状况，正文给出处理建议。
 */
export function Tones() {
  return (
    // 等宽容器，防止外层 flex-start 布局使 Alert 按内容收缩
    <div style={{ display: "grid", gap: "var(--space-3)", width: "100%" }}>
      <Alert tone="neutral" heading="开放接口 v2 将在下季度下线">
        请尽快迁移至 <Link href="/components/link">v3 调度接口</Link>，接入说明见迁移文档。
      </Alert>
      <Alert tone="success" heading="企业短信签名已通过审核">
        现在可以通过“清禾云台”向客户发送物流状态通知。
      </Alert>
      <Alert tone="warning" heading="华东节点存储空间即将耗尽">
        当前已用 92%，占满后新的巡检日志上传将会失败。
      </Alert>
      <Alert tone="danger" heading="对公账户自动扣款失败">
        尾号 4242 的银行账户余额不足。请在 3 个工作日内完成补缴，以免影响算力调度服务。
      </Alert>
    </div>
  );
}

/**
 * 展示带操作按钮与关闭回调的提示框交互。
 */
export function WithActions() {
  const [isOpen, setOpen] = useState(true);
  if (!isOpen) return <Button onPress={() => setOpen(true)}>重新显示</Button>;
  return (
    <Alert
      tone="neutral"
      heading="域名 HTTPS 证书将在 3 天后到期"
      actions={
        <>
          <Button size="sm">立即续签</Button>
          <Button size="sm" variant="ghost">
            查看证书详情
          </Button>
        </>
      }
      onDismiss={() => setOpen(false)}
    >
      到期未更新会导致小程序与开放接口调用被浏览器拦截。
    </Alert>
  );
}

/**
 * 展示提交后动态出现的错误提示，开启 `shouldAnnounce` 使读屏立即播报。
 */
export function Announced() {
  const [hasError, setError] = useState(false);
  return (
    <div>
      <Button variant="secondary" onPress={() => setError(true)}>
        提交
      </Button>
      {hasError ? (
        <Alert tone="danger" heading="提交失败" shouldAnnounce>
          网络连接中断，表单内容还在，可以稍后重试。
        </Alert>
      ) : null}
    </div>
  );
}
