"use client";

import type { FormEvent } from "react";
import { useId, useRef, useState } from "react";
import { announce } from "../../lib/announce";
import { useStrings } from "../../lib/i18n";
import { Button } from "../button/button";
import type { CascaderNode } from "../cascader/cascader";
import { Cascader } from "../cascader/cascader";
import { Form, FormActions } from "../form/form";
import { PhoneField } from "../phone-field/phone-field";
import { Segment, SegmentedControl } from "../segmented-control/segmented-control";
import { Switch } from "../switch/switch";
import { TextArea } from "../text-area/text-area";
import { TextField } from "../text-field/text-field";
import { addressFormStrings } from "./address-form.strings";
import "./address-form.css";

/**
 * 用于新增或编辑收货地址的表单组件，包含收货人、手机号、省市区级联选择、详细地址、地址标签和默认地址开关，并在提交时完成校验与错误聚焦。
 *
 * @packageDocumentation
 * @category 表单
 * @status 实验中
 */

export interface AddressValue {
  /** 收货人姓名。 */
  name: string;
  /** 手机号（国际格式，例如 `"+8613800138000"`）。 */
  phone: string;
  /** 所在地区从省到区的节点 id 列表。 */
  region: string[];
  /** 所在地区的名称列表，与 `region` 一一对应。 */
  regionLabels: string[];
  /** 详细地址。 */
  detail: string;
  /** 地址标签，例如“家”“公司”。 */
  tag?: string;
  /** 是否设为默认地址。 */
  isDefault: boolean;
}

export interface AddressFormProps {
  /** 省市区级联数据；数据量较大时可只传入第一级节点，再配合 `loadRegions` 按需加载下级。 */
  regions: CascaderNode[];
  /** 按需加载下一级地区数据。 */
  loadRegions?: (node: CascaderNode) => Promise<CascaderNode[]>;
  /** 编辑已有地址时的初始值。 */
  defaultValue?: Partial<AddressValue>;
  /** 可选的地址标签列表，例如 `["家", "公司", "学校"]`。 */
  tags?: readonly string[];
  /** 提交保存回调；返回 `false` 或抛出异常时会保留已填内容并播报失败提示。 */
  onSubmit: (value: AddressValue) => void | boolean | Promise<void | boolean>;
  /** 取消回调；传入后在表单底部显示取消按钮。 */
  onCancel?: () => void;
  /** 自定义根元素类名。 */
  className?: string;
}

/**
 * 收货地址表单，基于 `Form` 构建。必填项未填时会在字段下方显示错误并将焦点移至第一个出错字段；
 * 手机号与所在地区未通过校验时同样会在字段下方提示并聚焦。
 */
export function AddressForm({ regions, loadRegions, defaultValue, tags, onSubmit, onCancel, className }: AddressFormProps) {
  const t = useStrings(addressFormStrings);
  const phoneErrorId = useId();
  const regionErrorId = useId();
  const tagLabelId = useId();
  const formRef = useRef<HTMLFormElement>(null);
  const [phone, setPhone] = useState<{ e164: string | null; isValid: boolean }>({ e164: defaultValue?.phone ?? null, isValid: !!defaultValue?.phone });
  const [region, setRegion] = useState<{ ids: string[]; labels: string[] }>({ ids: defaultValue?.region ?? [], labels: defaultValue?.regionLabels ?? [] });
  const [tag, setTag] = useState(defaultValue?.tag ?? tags?.[0]);
  const [isDefault, setIsDefault] = useState(defaultValue?.isDefault ?? false);
  const [errors, setErrors] = useState<{ phone?: boolean; region?: boolean }>({});
  const [pending, setPending] = useState(false);
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const found = { phone: !phone.isValid || !phone.e164, region: region.ids.length === 0 };
    setErrors(found);
    if (found.phone || found.region) {
      // 必填的文本框由 Form 管；这两个自己管：焦点移到第一个出错的
      const target = found.phone ? formRef.current?.querySelector<HTMLElement>(".ui-address-form__phone input[type=tel]") : formRef.current?.querySelector<HTMLElement>(".ui-address-form__region button");
      target?.focus();
      // 错误写在字段下方，焦点移过去时读屏不一定读到：再播报一次
      announce(found.phone ? t.phoneInvalid : t.regionMissing, "assertive");
      return;
    }
    setPending(true);
    let ok = true;
    try {
      ok = (await onSubmit({
        name: String(data.get("name") ?? "").trim(),
        phone: phone.e164!,
        region: region.ids,
        regionLabels: region.labels,
        detail: String(data.get("detail") ?? "").trim(),
        tag,
        isDefault,
      })) !== false;
    } catch {
      ok = false;
    }
    setPending(false);
    announce(ok ? t.saved : t.failed, ok ? "polite" : "assertive");
  };
  return (
    <Form ref={formRef} onSubmit={submit} className={className ? `ui-address-form ${className}` : "ui-address-form"}>
      <div className="ui-address-form__row">
        <TextField name="name" label={t.name} isRequired defaultValue={defaultValue?.name} autoComplete="name" />
        <div className="ui-address-form__phone">
          <PhoneField label={t.phone} isRequired defaultValue={defaultValue?.phone} onChange={(value) => { setPhone(value); setErrors((e) => ({ ...e, phone: false })); }} />
          {errors.phone ? <p id={phoneErrorId} className="ui-address-form__error">{t.phoneInvalid}</p> : null}
        </div>
      </div>
      <div className="ui-address-form__region">
        <Cascader label={t.region} placeholder={t.regionPlaceholder} options={regions} loadChildren={loadRegions} value={region.ids.length ? region.ids : null}
          onChange={(ids, nodes) => { setRegion({ ids, labels: nodes.map((n) => n.label) }); setErrors((e) => ({ ...e, region: false })); }} />
        {errors.region ? <p id={regionErrorId} className="ui-address-form__error">{t.regionMissing}</p> : null}
      </div>
      <TextArea name="detail" label={t.detail} placeholder={t.detailPlaceholder} isRequired rows={2} defaultValue={defaultValue?.detail} autoComplete="street-address" />
      {tags?.length ? (
        <div className="ui-address-form__tags">
          <span className="ui-address-form__label" id={tagLabelId}>{t.tag}</span>
          <SegmentedControl size="sm" aria-labelledby={tagLabelId} selectedKey={tag} onSelectionChange={(key) => setTag(String(key))}>
            {tags.map((item) => (
              <Segment key={item} id={item}>{item}</Segment>
            ))}
          </SegmentedControl>
        </div>
      ) : null}
      <Switch isSelected={isDefault} onChange={setIsDefault}>{t.isDefault}</Switch>
      <FormActions>
        <Button type="submit" isPending={pending}>{t.save}</Button>
        {onCancel ? <Button variant="secondary" onPress={onCancel}>{t.cancel}</Button> : null}
      </FormActions>
    </Form>
  );
}
