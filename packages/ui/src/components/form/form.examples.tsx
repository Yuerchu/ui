"use client";

import { useState } from "react";
import { Button } from "../button/button";
import { Checkbox } from "../checkbox/checkbox";
import { ListBoxItem } from "../listbox/listbox";
import { Select } from "../select/select";
import { TextField } from "../text-field/text-field";
import { Fieldset, Form, FormActions, FormRow } from "./form";

/**
 * 分组表单示例：使用两个 Fieldset 组织联系人与收货地址，并将姓名并排。直接点击“保存”会在字段下方显示错误，焦点移至第一个出错字段。
 */
export function Grouped() {
  const [saved, setSaved] = useState(false);
  return (
    <Form
      onSubmit={(e) => {
        e.preventDefault();
        setSaved(true);
      }}
    >
      <Fieldset heading="联系人">
        <FormRow>
          <TextField label="姓" name="familyName" autoComplete="family-name" isRequired />
          <TextField label="名" name="givenName" autoComplete="given-name" isRequired />
        </FormRow>
        <TextField label="手机号" name="tel" type="tel" autoComplete="tel" isRequired />
      </Fieldset>
      <Fieldset heading="收货地址" description="只支持中国大陆地址。">
        <Select label="省份" name="province" placeholder="选择省份" isRequired>
          <ListBoxItem id="bj">北京</ListBoxItem>
          <ListBoxItem id="sh">上海</ListBoxItem>
          <ListBoxItem id="gd">广东</ListBoxItem>
        </Select>
        <TextField label="详细地址" name="street" autoComplete="street-address" isRequired />
        <TextField label="邮编" name="postalCode" autoComplete="postal-code" inputMode="numeric" />
        <Checkbox name="default">设为默认地址</Checkbox>
      </Fieldset>
      <FormActions>
        <Button type="submit">保存</Button>
        <Button variant="ghost" type="reset" onPress={() => setSaved(false)}>
          重置
        </Button>
      </FormActions>
      <p aria-live="polite">{saved ? "已保存。" : ""}</p>
    </Form>
  );
}

/**
 * 服务端校验示例：提交后将服务端错误按字段 name 传给 validationErrors，修改该字段并失焦后错误自动清除。
 * 用户名填写 admin 时会提示“已被占用”。
 */
export function ServerErrors() {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isPending, setPending] = useState(false);
  return (
    <Form
      validationErrors={errors}
      onSubmit={async (e) => {
        e.preventDefault();
        const name = String(new FormData(e.currentTarget).get("username") ?? "");
        setPending(true);
        await new Promise((r) => setTimeout(r, 600));
        setPending(false);
        setErrors(name === "admin" ? { username: "这个用户名已被占用，换一个试试。" } : {});
      }}
    >
      <TextField label="用户名" name="username" defaultValue="admin" isRequired />
      <FormActions>
        <Button type="submit" isPending={isPending}>
          注册
        </Button>
      </FormActions>
    </Form>
  );
}
