"use client";

import { useState } from "react";
import { Button } from "../button/button";
import { Paywall } from "./paywall";

// 示例预览图使用内联 SVG 生成，不依赖外部图片资源
const photo = (sky: string, ground: string) =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="480" height="320" viewBox="0 0 480 320"><rect width="480" height="320" fill="${sky}"/><path d="M0 250 L120 150 L210 220 L320 120 L480 240 L480 320 L0 320 Z" fill="${ground}"/></svg>`,
  )}`;

/**
 * 二手相机验机报告付费解锁：展示现价、删除线原价、会员价与已售数，点击“购买”模拟原地解锁。
 */
export function Purchase() {
  const [paid, setPaid] = useState(false);
  return (
    <div style={{ width: "min(100%, 36rem)" }}>
      <Paywall
        condition="purchase"
        isUnlocked={paid}
        description="完整版包含暗房噪点测试原片、快门寿命检测记录与拆修排查清单。"
        price={{ amount: 9.9, original: 19.9, member: 6.9 }}
        sold={1280}
        action={<Button variant="primary" onPress={() => setPaid(true)}>购买</Button>}
      >
        <p style={{ margin: 0 }}>实测累计快门 8,420 次，CMOS 坏点检测零异常，卡口金属触点无氧化痕迹……</p>
      </Paywall>
    </div>
  );
}

/**
 * 博物馆特展高清图集：上方展示前两张拓片预览，下方提示开通会员解锁全集。
 */
export function Gallery() {
  return (
    <div style={{ width: "min(100%, 36rem)" }}>
      <Paywall
        condition="membership"
        description="本套共收录 12 张馆藏青铜器高清拓片大图，开通特展会员后可查看并下载。"
        preview={
          <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: "var(--space-2)" }}>
            <img src={photo("#dbeafe", "#1e3a8a")} alt="预览图 1：西周青铜簋器型全貌" style={{ width: "100%", height: "auto", borderRadius: "var(--radius-item)" }} />
            <img src={photo("#fde68a", "#7c2d12")} alt="预览图 2：器底铭文局部放大" style={{ width: "100%", height: "auto", borderRadius: "var(--radius-item)" }} />
          </div>
        }
        action={<Button variant="primary">开通会员</Button>}
      />
    </div>
  );
}

/**
 * 多种门限条件：登录、评论、积分兑换与认证可见，根据 `condition` 自动匹配标题。
 */
export function Conditions() {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(11rem, 1fr))", gap: "var(--space-4)", width: "100%" }}>
      <Paywall condition="login" description="登录企业账号后可查看阶梯批发报价。" action={<Button>登录</Button>} />
      <Paywall condition="comment" description="提交选型咨询后可查看装机实测反馈。" action={<Button>去评论</Button>} />
      <Paywall condition="points" price={{ amount: 200 }} sold={356} action={<Button>兑换</Button>} />
      <Paywall condition="verified" description="仅向完成企业资质认证的采购方开放下载图纸。" action={<Button>去认证</Button>} />
    </div>
  );
}
