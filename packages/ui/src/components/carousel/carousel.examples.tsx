"use client";

import { useState } from "react";
import { Switch } from "../switch/switch";
import { Card } from "../card/card";
import { Link } from "../link/link";
import { Carousel } from "./carousel";

const slides = [
  { id: "bronze", label: "商周青铜礼器展", children: <Card heading="商周青铜礼器展" headingLevel={4} description="集中展出馆藏鼎、簋、尊等三十余件礼器，配有纹饰线描与铭文释读。"><Link href="#bronze">查看青铜器导览</Link></Card> },
  { id: "porcelain", label: "宋代青瓷雅集", children: <Card heading="宋代青瓷雅集" headingLevel={4} description="汇集龙泉窑与越窑代表性器物，呈现釉色与开片的细微层次。"><Link href="#porcelain">查看青瓷导览</Link></Card> },
  { id: "scroll", label: "江南书画手卷特展", children: <Card heading="江南书画手卷特展" headingLevel={4} description="分段展陈历代山水手卷与名家题跋，可提前预约人工讲解场次。"><Link href="#scroll">查看讲解预约</Link></Card> },
];

/** 基础轮播：仅手动切换，支持左右箭头、页码跳转与水平滑动。 */
export function Basic() {
  return <Carousel aria-label="本期特展导览" slides={slides} />;
}

/** 开启自动播放，支持悬停暂停与焦点进入停止。 */
export function Automatic() {
  const [enabled, setEnabled] = useState(true);
  return (
    <div style={{ display: "grid", gap: "var(--space-3)", width: "100%" }}>
      <Switch isSelected={enabled} onChange={setEnabled}>开启自动播放</Switch>
      <Carousel aria-label="特展自动轮播" slides={slides} autoPlay={enabled} />
    </div>
  );
}

/** 关闭首尾循环，在第一张或最后一张时禁用对应方向箭头。 */
export function NoLoop() {
  return <Carousel aria-label="馆藏精选展品" slides={slides} loop={false} />;
}
