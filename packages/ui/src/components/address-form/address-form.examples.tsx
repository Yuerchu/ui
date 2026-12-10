"use client";

import { useState } from "react";
import type { CascaderNode } from "../cascader/cascader";
import type { AddressValue } from "./address-form";
import { AddressForm } from "./address-form";
import { Grid } from "../grid/grid";

// 示例省市区数据；实际使用时可通过 loadRegions 按需加载下级地区。
const REGIONS: CascaderNode[] = [
  {
    id: "zj",
    label: "浙江省",
    children: [
      { id: "hz", label: "杭州市", children: [{ id: "xh", label: "西湖区" }, { id: "bj", label: "滨江区" }] },
      { id: "nb", label: "宁波市", children: [{ id: "hs", label: "海曙区" }] },
    ],
  },
  {
    id: "gd",
    label: "广东省",
    children: [{ id: "sz", label: "深圳市", children: [{ id: "ns", label: "南山区" }, { id: "ft", label: "福田区" }] }],
  },
];

/**
 * 新增同城配送收货地址：未填写必填项时提交，会在字段下方提示并将焦点移至第一个出错字段。
 */
export function Basic() {
  const [saved, setSaved] = useState<AddressValue | null>(null);
  return (
    <Grid gap={4} style={{ width: "min(100%, 36rem)" }}>
      <AddressForm regions={REGIONS} tags={["家", "公司", "学校"]} onSubmit={(value) => setSaved(value)} onCancel={() => setSaved(null)} />
      <p>{saved ? `已保存：${saved.name} ${saved.phone} ${saved.regionLabels.join(" ")} ${saved.detail}${saved.isDefault ? "（默认）" : ""}` : "还没有保存"}</p>
    </Grid>
  );
}

/**
 * 编辑已有收货地址，回显初始省市区、标签与默认地址状态。
 */
export function Edit() {
  return (
    <div style={{ width: "min(100%, 36rem)" }}>
      <AddressForm
        regions={REGIONS}
        tags={["家", "公司"]}
        defaultValue={{ name: "沈知意", phone: "+8613800138000", region: ["zj", "hz", "xh"], regionLabels: ["浙江省", "杭州市", "西湖区"], detail: "文二西路 218 号桂花坊 2 栋 401", tag: "家", isDefault: true }}
        onSubmit={() => {}}
      />
    </div>
  );
}
