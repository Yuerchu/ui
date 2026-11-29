"use client";

import { useState } from "react";
import { Rating } from "./rating";

/** 整星评分并支持清除回未评分状态。 */
export function Basic() {
  const [value, setValue] = useState(3);
  return <Rating label="服务体验" value={value} onChange={setValue} allowsClear />;
}

/** 半星评分，支持点击每颗星左右半区或使用方向键以 0.5 分步进。 */
export function HalfStars() {
  return <Rating label="内容质量" defaultValue={2.5} step={0.5} allowsClear />;
}

/** 只读展示平均分，渲染为带无障碍名称的图像而非可编辑单选框。 */
export function ReadOnly() {
  return <Rating label="平均评分" value={4.3} isReadOnly />;
}

/** 禁用状态，保留已提交的开票服务评价且不允许修改。 */
export function Disabled() {
  return <Rating label="已提交的开票服务评价" value={4} isDisabled />;
}
