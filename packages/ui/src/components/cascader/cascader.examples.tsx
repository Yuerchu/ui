"use client";

import { useState } from "react";
import type { CascaderNode } from "./cascader";
import { Cascader } from "./cascader";

const REGIONS: CascaderNode[] = [
  {
    id: "zj",
    label: "浙江",
    children: [
      { id: "hz", label: "杭州", children: [{ id: "xh", label: "西湖区" }, { id: "bj", label: "滨江区" }, { id: "yh", label: "余杭区" }] },
      { id: "nb", label: "宁波", children: [{ id: "hs", label: "海曙区" }, { id: "yz", label: "鄞州区" }] },
    ],
  },
  {
    id: "gd",
    label: "广东",
    children: [
      { id: "gz", label: "广州", children: [{ id: "th", label: "天河区" }, { id: "yx", label: "越秀区" }] },
      { id: "sz", label: "深圳", children: [{ id: "ns", label: "南山区" }, { id: "ft", label: "福田区" }] },
    ],
  },
  { id: "bj", label: "北京", children: [{ id: "hd", label: "海淀区" }, { id: "cy", label: "朝阳区" }] },
];

/**
 * 省市区寄件地址级联选择，支持在弹层顶部按完整路径搜索（例如输入“天河”）。
 */
export function Regions() {
  const [path, setPath] = useState<string[]>(["zj", "hz", "xh"]);
  return (
    <div style={{ display: "grid", gap: 8, width: 320, maxWidth: "100%" }}>
      <Cascader label="所在地区" options={REGIONS} value={path} onChange={setPath} />
      <p style={{ margin: 0 }}>value = {JSON.stringify(path)}</p>
    </div>
  );
}

const DEPARTMENTS: CascaderNode[] = [
  { id: "internal", label: "内科" },
  { id: "surgery", label: "外科" },
  { id: "pediatrics", label: "儿科" },
];

const CLINICS: Record<string, string[]> = {
  internal: ["呼吸内科", "消化内科", "心血管内科"],
  surgery: ["普通外科", "骨科", "泌尿外科"],
  pediatrics: ["小儿呼吸门诊", "小儿保健门诊", "新生儿门诊"],
};

/**
 * 医院门诊科室异步加载示例，允许只选到一级科室，其中“儿科”首次展开会模拟网络失败并支持重试；同时演示三种尺寸。
 */
export function AsyncTeams() {
  const [path, setPath] = useState<string[]>([]);
  const [failedOnce, setFailedOnce] = useState(false);
  const loadChildren = async (node: CascaderNode): Promise<CascaderNode[]> => {
    await new Promise((resolve) => setTimeout(resolve, 600));
    if (node.id === "pediatrics" && !failedOnce) {
      setFailedOnce(true);
      throw new Error("网络错误");
    }
    return (CLINICS[node.id] ?? []).map((name, i) => ({ id: `${node.id}-${i}`, label: name, isLeaf: true }));
  };
  return (
    <div style={{ display: "grid", gap: 12, width: 320, maxWidth: "100%" }}>
      <Cascader size="md" label="门诊科室" options={DEPARTMENTS} loadChildren={loadChildren} allowsParentSelection value={path} onChange={setPath} />
      <Cascader size="sm" aria-label="门诊科室（小）" options={DEPARTMENTS} loadChildren={loadChildren} />
      <Cascader size="lg" aria-label="门诊科室（大）" options={DEPARTMENTS} loadChildren={loadChildren} isDisabled />
    </div>
  );
}
