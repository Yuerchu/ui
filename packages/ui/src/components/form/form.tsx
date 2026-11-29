"use client";

import type { ReactNode, Ref } from "react";
import { useId } from "react";
import type { FormProps as AriaFormProps } from "react-aria-components";
import { Form as AriaForm } from "react-aria-components";
import "./form.css";

/**
 * 提供表单布局与校验容器，包含纵向排列并接管校验的 Form、字段分组 Fieldset、短字段并排容器 FormRow 与操作按钮行 FormActions。
 *
 * @packageDocumentation
 * @category 表单
 * @status 实验中
 */

export interface FormProps extends AriaFormProps {
  /** 指向底层 `form` 元素的引用。 */
  ref?: Ref<HTMLFormElement>;
}

/**
 * 表单容器，基于 React Aria Form。提交时校验所有字段，将错误显示在字段下方并把焦点移到第一个出错字段；
 * 服务端错误通过 `validationErrors` 按字段 `name` 传入，用户修改该字段并失焦后自动清除。
 *
 * @promote onSubmit, validationErrors, action
 */
export function Form({ className, ...props }: FormProps) {
  return <AriaForm {...props} className={className ? `ui-form ${className}` : "ui-form"} />;
}

export interface FieldsetProps {
  /** 分组标题（`legend`），如“收货地址”。读屏进入组内第一个字段时会读出。 */
  heading: ReactNode;
  /** 标题下方的补充说明，通过 `aria-describedby` 关联到整组。 */
  description?: ReactNode;
  /** 组内的字段内容。 */
  children: ReactNode;
  /** 附加到根元素的自定义类名。 */
  className?: string;
}

/**
 * 字段分组容器，渲染为原生 `fieldset` 与 `legend`。单选组与多选组自身已带分组语义，无需再嵌套一层。
 */
export function Fieldset({ heading, description, children, className }: FieldsetProps) {
  const descriptionId = useId();
  return (
    <fieldset
      className={className ? `ui-fieldset ${className}` : "ui-fieldset"}
      aria-describedby={description ? descriptionId : undefined}
    >
      <legend className="ui-fieldset__legend">{heading}</legend>
      {description ? (
        <p id={descriptionId} className="ui-fieldset__description">
          {description}
        </p>
      ) : null}
      <div className="ui-fieldset__fields">{children}</div>
    </fieldset>
  );
}

export interface FormRowProps {
  /** 需要并排展示的短字段，如姓与名、城市与邮编。 */
  children: ReactNode;
}

/**
 * 短字段并排容器，每个字段保持至少 200px 宽度，空间不足时自动换行。
 */
export function FormRow({ children }: FormRowProps) {
  return <div className="ui-form-row">{children}</div>;
}

export interface FormActionsProps {
  /** 操作按钮，通常将主按钮放在最前面。 */
  children: ReactNode;
  /**
   * 按钮对齐方式。页面表单中一般靠左与字段对齐；对话框底部的操作行请改用 DialogFooter。
   * @default "start"
   */
  align?: "start" | "end";
}

/**
 * 表单底部的操作按钮行。
 */
export function FormActions({ children, align = "start" }: FormActionsProps) {
  return (
    <div className="ui-form-actions" data-align={align}>
      {children}
    </div>
  );
}
