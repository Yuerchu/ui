import { defineStrings } from "../../lib/i18n";

/** 中文各地区与书写变体的自身规范写法（`cn-mainland` 策略使用）。 */
export const ZH_VARIANT_NATIVE: Record<string, string> = {
  CN: "简体中文",
  TW: "繁體中文（中國台灣）",
  HK: "繁體中文（中國香港）",
  MO: "繁體中文（中國澳門）",
  SG: "简体中文（新加坡）",
  Hans: "简体中文",
  Hant: "繁體中文",
};

export const languageSwitcherStrings = defineStrings(
  {
    label: "语言",
    zhCN: "简体中文",
    zhTW: "繁体中文（中国台湾）",
    zhHK: "繁体中文（中国香港）",
    zhMO: "繁体中文（中国澳门）",
    zhSG: "简体中文（新加坡）",
    zhHans: "简体中文",
    zhHant: "繁体中文",
  },
  {
    label: "Language",
    zhCN: "Simplified Chinese",
    zhTW: "Traditional Chinese (Taiwan, China)",
    zhHK: "Traditional Chinese (Hong Kong, China)",
    zhMO: "Traditional Chinese (Macao, China)",
    zhSG: "Simplified Chinese (Singapore)",
    zhHans: "Simplified Chinese",
    zhHant: "Traditional Chinese",
  },
);
