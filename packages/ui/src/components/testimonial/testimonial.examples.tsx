"use client";

import { Testimonial } from "./testimonial";

/**
 * 单条突出展示（`size="lg"`）：大号引言居中排版，无卡片外框。
 */
export function Large() {
  return (
    <Testimonial
      size="lg"
      quote="每周三上午十点前准时送到门店的冷链鲜花和现烤可颂，让我们的花材损耗比之前自己跑市场降了一半以上。"
      name="沈知秋"
      jobTitle="主理人 · 梧桐巷咖啡烘焙"
    />
  );
}

/**
 * 评价墙：多条来自不同业务场景的用户反馈排成等高网格。
 */
export function Wall() {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: "var(--space-4)", width: "100%" }}>
      <Testimonial size="md" quote="特展预约按小时分流，现场扫码直接核销入馆，周末带学生研学几乎不用排队。" name="许文博" jobTitle="中学历史教师" />
      <Testimonial size="md" quote="二手镜头寄售页面直接附上卡口微距图和暗房实拍原片，成色描述和到手完全一致。" name="陆明远" jobTitle="独立纪录片摄影师" />
      <Testimonial size="md" quote="把非标紧固件的 BOM 表导进去，两小时就能收到三家供应商的含税阶梯报价。" name="张志伟" jobTitle="采购主管 · 精诚机械" />
    </div>
  );
}
