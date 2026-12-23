"use client";

import { SearchIcon } from "../../lib/icons";
import { TextField } from "./text-field";

/**
 * 活动短链接标识：将格式要求写在下方的 `description` 中，避免塞进 `placeholder`。
 */
export function Basic() {
  return (
    <TextField
      label="活动短链接标识"
      description="只能包含小写字母、数字和连字符。"
      defaultValue="spring-meetup"
      name="slug"
    />
  );
}

/**
 * 三种尺寸。触屏设备上会自动适配触控高度并将字号调整为 16px。
 */
export function Sizes() {
  return (
    <>
      <TextField size="sm" label="小号" placeholder="例如 spring-meetup" />
      <TextField size="md" label="中号" placeholder="例如 spring-meetup" />
      <TextField size="lg" label="大号" placeholder="例如 spring-meetup" />
    </>
  );
}

/**
 * 左侧装饰图标，对读屏隐藏。
 */
export function WithIcon() {
  return <TextField label="搜索候选人" icon={<SearchIcon />} placeholder="输入姓名或应聘岗位" />;
}

/**
 * 前后缀：输入框内部两侧的固定提示文字，不计入输入值。点击前后缀同样会聚焦输入框，读屏将其作为补充说明播报。
 */
export function PrefixSuffix() {
  return (
    <>
      <TextField label="网站" prefix="https://" placeholder="events.example.cn" />
      <TextField label="活动子域名" suffix=".yxqi.cn" defaultValue="meetup" />
    </>
  );
}

/**
 * 校验：必填与邮箱格式由原生约束检查，自定义业务规则通过 `validate` 在失焦或提交时检查。
 */
export function Validation() {
  return (
    <TextField
      label="通知邮箱"
      type="email"
      autoComplete="email"
      isRequired
      placeholder="name@company.cn"
      validate={(value) => (value.endsWith("@example.com") ? "请填写有效的企业或常用邮箱。" : null)}
      errorMessage={({ validationDetails }) =>
        validationDetails.valueMissing ? "请填写通知邮箱。" : validationDetails.typeMismatch ? "邮箱格式不正确。" : "请填写有效的企业或常用邮箱。"
      }
    />
  );
}

/**
 * 服务端返回的错误：通过 `isInvalid` 与 `errorMessage` 直接展示在输入框下方。
 */
export function ServerError() {
  return <TextField label="活动短链接标识" defaultValue="spring-meetup" isInvalid errorMessage="该标识已被占用，请更换后重试。" />;
}

/**
 * 禁用与只读状态：只读内容仍可选中和复制，禁用状态不可交互。
 */
export function DisabledAndReadOnly() {
  return (
    <>
      <TextField label="员工编号" defaultValue="EMP-20260418" isReadOnly />
      <TextField label="所属部门" defaultValue="华东研发中心" isDisabled />
    </>
  );
}

/**
 * 窄屏底部编辑面板（`mobile="sheet"`）：桌面端直接内联输入，小于 640px 的窄屏转为摘要按钮，点击后弹出底部编辑面板。
 */
export function MobileSheet() {
  return (
    <TextField
      label="收件人昵称"
      description="用于包裹面单与短信通知称呼。"
      defaultValue="周明远"
      mobile="sheet"
    />
  );
}
