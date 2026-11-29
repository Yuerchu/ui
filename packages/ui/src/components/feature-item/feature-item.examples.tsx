"use client";

import { CheckIcon, LinkIcon, SearchIcon } from "../../lib/icons";
import { Link } from "../link/link";
import { FeatureItem } from "./feature-item";

/**
 * 网格排列（图标居上）：用于展示鲜花烘焙同城配送的服务特性。
 */
export function Grid() {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "var(--space-8)", width: "100%" }}>
      <FeatureItem layout="stack" icon={<CheckIcon />} heading="鲜花冷链直达" description="花材清晨产地直采后恒温保鲜配送，花瓣饱满不易脱水。" />
      <FeatureItem layout="stack" icon={<SearchIcon />} heading="手工现烤出炉" description="下单后按配送时段现烤可颂与千层蛋糕，出炉两小时内送达。" />
      <FeatureItem
        layout="stack"
        icon={<LinkIcon />}
        heading="同城分时段配送"
        description="支持按上午、午后与傍晚两小时窗口预约收货，并附赠手写贺卡。"
        link={<Link href="#delivery-zones">查看同城配送范围</Link>}
      />
    </div>
  );
}

/**
 * 行内排列（图标居左）：适合放在窄栏或侧边说明列表中。
 */
export function Inline() {
  return <FeatureItem layout="inline" icon={<CheckIcon />} heading="准时达赔付保障" description="约定配送时段内超时 15 分钟以上，系统自动退还全额运费。" />;
}
