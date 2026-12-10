"use client";

import { useState } from "react";
import { TagField } from "./tag-field";
import { Grid } from "../grid/grid";

const MEMBERS = ["陈思", "沈宁", "顾远", "王一然", "许哲", "赵明轩", "孙悦", "李沐"].map((n) => ({ id: n, label: n }));

/**
 * 选择多位入职对接负责人：输入姓名筛选，按 Enter 选中后可继续输入下一项；输入框为空时按 Backspace 移除最后一项。
 */
export function Basic() {
  const [value, setValue] = useState<string[]>(["陈思"]);
  return <TagField label="负责人" size="md" placeholder="输入姓名搜索" options={MEMBERS} value={value} onChange={setValue} />;
}

const LABELS = ["bug", "功能", "文档", "性能", "无障碍"].map((n) => ({ id: n, label: n }));

/**
 * 允许新建标签：输入候选项之外的内容后按 Enter，或键入逗号、顿号即可生成标签；粘贴“a, b, c”会自动拆分为多个标签。
 */
export function AllowsCreate() {
  return (
    <TagField
      label="标签"
      description="可以输入新标签，用逗号分隔"
      options={LABELS}
      defaultValue={["bug"]}
      allowsCreate
    />
  );
}

/**
 * 小尺寸、必填报错与禁用状态。
 */
export function States() {
  return (
    <Grid gap={4} style={{ width: "100%", maxWidth: 360 }}>
      <TagField label="抄送" size="sm" options={MEMBERS} defaultValue={["沈宁", "王一然"]} />
      <TagField label="审批人" isRequired isInvalid errorMessage="至少选一位审批人" options={MEMBERS} />
      <TagField label="创建人" isDisabled options={MEMBERS} defaultValue={["顾远"]} />
    </Grid>
  );
}

const TEAM = [
  { id: "cs", label: "陈思", group: "技术部" },
  { id: "sn", label: "沈宁", group: "技术部" },
  { id: "gy", label: "顾远", group: "人事部" },
  { id: "wyr", label: "王一然", group: "人事部" },
  { id: "xz", label: "许哲", group: "设计部" },
];

/**
 * 分组与数量上限：下拉列表按部门分组显示；最多选择 3 人，选满后其余选项不可选，辅助说明显示“已选 3 / 3”。
 */
export function GroupedWithMax() {
  return <TagField label="面试官" options={TEAM} maxCount={3} defaultValue={["cs"]} description="每轮面试最多 3 位" />;
}

const DIRECTORY = ["陈思", "陈晓峰", "沈宁", "沈子涵", "顾远", "许哲", "王一然", "赵明轩", "孙悦"];

/**
 * 异步加载选项：输入时模拟服务端查询并展示加载状态；传入 `onInputChange` 后组件不再执行本地筛选。
 */
export function AsyncOptions() {
  const [options, setOptions] = useState<{ id: string; label: string }[]>([]);
  const [isLoading, setLoading] = useState(false);
  const [selected, setSelected] = useState<string[]>([]);
  return (
    <TagField
      label="抄送"
      options={options}
      isLoading={isLoading}
      value={selected}
      onChange={setSelected}
      onInputChange={(text) => {
        if (!text.trim()) return setOptions([]);
        setLoading(true);
        setTimeout(() => {
          setOptions(DIRECTORY.filter((n) => n.includes(text.trim())).map((n) => ({ id: n, label: n })));
          setLoading(false);
        }, 400);
      }}
    />
  );
}
