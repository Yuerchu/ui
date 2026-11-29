"use client";

import { useState } from "react";
import { Button } from "../button/button";
import { Checkbox, CheckboxGroup } from "./checkbox";

/**
 * 基础勾选框示例，点击方框或文字均可切换选中状态。
 */
export function Basic() {
  return (
    <Checkbox variant="default" defaultSelected>
      记住我
    </Checkbox>
  );
}

/**
 * 带补充说明的勾选框，用于解释开启后的具体影响。
 */
export function WithDescription() {
  return <Checkbox description="每周一上午发送权限与成员变更摘要至工作邮箱。">接收团队权限变更周报</Checkbox>;
}

const CHANNELS = [
  { value: "email", label: "邮件" },
  { value: "sms", label: "短信" },
  { value: "push", label: "App 推送" },
];

/**
 * 全选联动示例：部分选中时显示半选态，点击半选状态的“全选”会选中全部选项。
 */
export function SelectAll() {
  const [selected, setSelected] = useState<string[]>(["email"]);
  const all = selected.length === CHANNELS.length;
  return (
    <div>
      <Checkbox
        isSelected={all}
        isIndeterminate={selected.length > 0 && !all}
        onChange={(on) => setSelected(on ? CHANNELS.map((c) => c.value) : [])}
      >
        全部通知方式
      </Checkbox>
      <CheckboxGroup aria-label="通知方式" value={selected} onChange={setSelected}>
        {CHANNELS.map((c) => (
          <Checkbox key={c.value} value={c.value}>
            {c.label}
          </Checkbox>
        ))}
      </CheckboxGroup>
    </div>
  );
}

/**
 * 多选分组与必填校验示例，未选择任何项时提交会显示错误提示。
 */
export function Group() {
  return (
    <form onSubmit={(e) => e.preventDefault()}>
      <CheckboxGroup label="通知方式" name="channels" isRequired errorMessage="至少选择一种通知方式。">
        {CHANNELS.map((c) => (
          <Checkbox key={c.value} value={c.value}>
            {c.label}
          </Checkbox>
        ))}
      </CheckboxGroup>
      <Button type="submit">保存</Button>
    </form>
  );
}

/**
 * 横向排列示例，适合选项较少且标签简短的场景。
 */
export function Horizontal() {
  return (
    <CheckboxGroup label="工作日" orientation="horizontal" defaultValue={["mon", "tue", "wed", "thu", "fri"]}>
      {["一", "二", "三", "四", "五", "六", "日"].map((d, i) => (
        <Checkbox key={d} value={["mon", "tue", "wed", "thu", "fri", "sat", "sun"][i]}>
          周{d}
        </Checkbox>
      ))}
    </CheckboxGroup>
  );
}

/**
 * 禁用状态示例，包含未选中与已选中两种状态。
 */
export function Disabled() {
  return (
    <>
      <Checkbox isDisabled>自动开具电子发票</Checkbox>
      <Checkbox isDisabled defaultSelected>
        管理员基础权限（由组织策略锁定）
      </Checkbox>
    </>
  );
}

/**
 * 必填单个勾选框示例，未勾选直接提交时会触发错误提示。
 */
export function Required() {
  return (
    <form onSubmit={(e) => e.preventDefault()}>
      <Checkbox isRequired name="terms">
        我已阅读并同意服务条款
      </Checkbox>
      <Button type="submit">注册</Button>
    </form>
  );
}

/**
 * 卡片外观示例（variant="card"），适合每项都需要附带说明的功能或权限配置。
 */
export function Cards() {
  return (
    <CheckboxGroup label="开启的功能" defaultValue={["preview"]}>
      <Checkbox variant="card" value="preview" description="每个 PR 自动部署一个预览环境">
        预览部署
      </Checkbox>
      <Checkbox variant="card" value="analytics" description="记录访问量和性能指标，保留 30 天">
        访问统计
      </Checkbox>
      <Checkbox variant="card" value="firewall" description="拦截常见攻击，按请求数计费">
        防火墙
      </Checkbox>
    </CheckboxGroup>
  );
}
