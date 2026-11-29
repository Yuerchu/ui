import { defineStrings } from "../../lib/i18n";

export const phoneFieldStrings = defineStrings(
  { label: "手机号", country: "国家 / 地区", number: "号码", invalid: "电话号码格式有误，请检查位数", required: "请填写电话号码" },
  { label: "Phone number", country: "Country or region", number: "Number", invalid: "Enter a valid phone number", required: "Enter a phone number" },
);
