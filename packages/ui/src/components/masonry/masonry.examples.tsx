"use client";

import { useState } from "react";
import { Button } from "../button/button";
import { Card } from "../card/card";
import { Masonry } from "./masonry";
import { Grid } from "../grid/grid";

const topics = [
  "地下室底板后浇带封堵前需复核止水钢板焊缝质量。",
  "幕墙钢龙骨预埋件实测偏差较大：二层东侧 14 轴至 18 轴需补充化学锚栓加固并留存拉拔试验报告，审核通过后方能进入龙骨吊装工序。",
  "屋面防水卷材收口节点详图已更新为第 3 版。",
  "消防水泵房机电管综碰撞排查完成，主干喷淋管与桥架标高已按最新 BIM 模型调整，现场按 B2-MEP-09 变更单施工并归档竣工草图。",
  "主体结构第 12 次沉降观测数据已上传归档。",
  "地下车库坡道入口净高复核满足大型消防车辆通行要求。",
];

/** 最多三列的图纸批注墙，容器变窄时自动收为两列或单列。 */
export function Basic() {
  return (
    <Masonry aria-label="施工图纸批注" minColumnWidth={200} maxColumns={3} gap="md">
      {topics.map((description, i) => (
        <Card key={description} heading={`图纸批注 ${i + 1}`} headingLevel={4} description={description}
          href={`#drawing-${i + 1}`} />
      ))}
    </Masonry>
  );
}

/** 追加新卡片时保留已有 DOM 节点与焦点位置。 */
export function LoadMore() {
  const [count, setCount] = useState(4);
  return (
    <Grid gap={4} style={{ width: "100%" }}>
      <Masonry aria-label="待归档现场巡检" minColumnWidth={180} maxColumns={4} gap="sm">
        {Array.from({ length: count }, (_, i) => (
          <Card key={i} heading={`巡检单 ${i + 1}`} headingLevel={4} description={topics[i % topics.length]} href={`#inspection-${i + 1}`} />
        ))}
      </Masonry>
      <Button variant="secondary" onPress={() => setCount((n) => n + 3)}>加载更多</Button>
    </Grid>
  );
}

/** 较宽卡片间距与最多两列的布局示例。 */
export function Spacious() {
  return (
    <Masonry aria-label="重点竣工图归档" gap="lg" minColumnWidth={240} maxColumns={2}>
      {topics.slice(0, 3).map((description, i) => <Card key={description} heading={`竣工图 ${i + 1}`} headingLevel={4} description={description} />)}
    </Masonry>
  );
}
