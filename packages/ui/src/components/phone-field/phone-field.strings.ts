import { defineStrings } from "../../lib/i18n";

export const phoneFieldStrings = defineStrings(
  {
    label: "手机号",
    country: "国家 / 地区",
    number: "号码",
    search: "搜索国家或地区",
    searchPlaceholder: "搜索国家、地区或区号（如 +86）",
    common: "常用",
    all: "全部国家 / 地区",
    empty: "没有匹配的国家或地区",
    invalid: "电话号码格式有误，请检查位数",
    required: "请填写电话号码",
  },
  {
    label: "Phone number",
    country: "Country or region",
    number: "Number",
    search: "Search country or region",
    searchPlaceholder: "Search country, region, or code (+1)",
    common: "Common",
    all: "All countries / regions",
    empty: "No matching country or region",
    invalid: "Enter a valid phone number",
    required: "Enter a phone number",
  },
);
