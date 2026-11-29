"use client";

import { Slider } from "./slider";

/**
 * 基础单值滑块，展示桌面端音量调节。
 */
export function Basic() {
  return <Slider label="音量" defaultValue={60} />;
}

/**
 * 区间滑块，通过数组设定开票金额上下限并使用 thumbLabels 分别命名两个滑块。
 */
export function Range() {
  return (
    <Slider
      label="开票金额区间"
      defaultValue={[500, 5000]}
      minValue={0}
      maxValue={10000}
      step={100}
      thumbLabels={["最低金额", "最高金额"]}
      formatOptions={{ style: "currency", currency: "CNY", maximumFractionDigits: 0 }}
    />
  );
}

/**
 * 百分比格式与禁用态，结合 data-control="accent" 展示浏览器插件悬浮窗透明度设置。
 */
export function PercentAndDisabled() {
  return (
    <div data-control="accent">
      <Slider label="插件悬浮窗透明度" defaultValue={0.8} minValue={0} maxValue={1} step={0.05} formatOptions={{ style: "percent" }} />
      <Slider label="自动同步间隔（由企业管理员锁定）" defaultValue={30} isDisabled />
    </div>
  );
}

/**
 * 使用 showValue="thumb" 在每个滑块上方展示跟随移动的数值气泡。
 */
export function ThumbValue() {
  return (
    <Slider
      label="价格区间"
      showValue="thumb"
      defaultValue={[200, 800]}
      minValue={0}
      maxValue={1000}
      step={50}
      thumbLabels={["最低价", "最高价"]}
      formatOptions={{ style: "currency", currency: "CNY", maximumFractionDigits: 0 }}
    />
  );
}

/**
 * 有序命名档位，用于切换桌面端界面字号。
 */
export function Stops() {
  return <Slider label="界面字号" stops={["小", "中", "大", "特大"]} defaultValue={1} />;
}

/**
 * 带档位说明、两端标注（endLabels）与末档强调（emphasizeLast）的思考强度滑块。
 */
export function Effort() {
  return (
    <Slider
      label="思考强度"
      stops={[
        { label: "关闭", description: "不思考，直接回答" },
        { label: "低" },
        { label: "中" },
        { label: "高" },
        { label: "最高", description: "最慢，用量最多" },
      ]}
      endLabels={["更快", "更深入"]}
      emphasizeLast
      defaultValue={3}
    />
  );
}
