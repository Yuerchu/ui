"use client";

import * as FlagIcons from "country-flag-icons/react/3x2";
import type { ComponentType, ReactNode, SVGProps } from "react";
import { useMemo } from "react";
import { useCollator, useLocale } from "react-aria";
import { useStrings } from "./i18n";
import { CN_HIDDEN_FLAG_CODES, type RegionPolicy } from "./region-policy";
import { regionStrings } from "./regions.strings";

export type { RegionPolicy } from "./region-policy";

/** ISO 3166-1 两个字母的代码（去掉了已经废止的），加上常用的 XK */
export const ISO_REGIONS =
  "AD AE AF AG AI AL AM AO AQ AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT BV BW BY BZ CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ DE DJ DK DM DO DZ EC EE EG EH ER ES ET FI FJ FK FM FO FR GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GS GT GU GW GY HK HM HN HR HT HU ID IE IL IM IN IO IQ IR IS IT JE JM JO JP KE KG KH KI KM KN KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK ML MM MN MO MP MQ MR MS MT MU MV MW MX MY MZ NA NC NE NF NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL PM PN PR PS PT PW PY QA RE RO RS RU RW SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV SX SY SZ TC TD TF TG TH TJ TK TL TM TN TO TR TT TV TW TZ UA UG UM US UY UZ VA VC VE VG VI VN VU WF WS XK YE YT ZA ZM ZW".split(
    " ",
  );

export interface RegionItem {
  code: string;
  name: string;
  native?: string;
  /** 当地写法用的语言（lang 属性） */
  nativeLang?: string;
  suffix?: string;
  search: string;
}

const FLAG_MAP = FlagIcons as Record<string, ComponentType<SVGProps<SVGSVGElement>> | undefined>;

/** cn-mainland 策略下不附带繁简体冗余 native 的代码 */
const CN_SUPPRESS_NATIVE_CODES = new Set(["HK", "MO", "TW"]);

function regionName(code: string, locale: string) {
  try {
    return new Intl.DisplayNames([locale], { type: "region", fallback: "none" }).of(code);
  } catch {
    return undefined;
  }
}

/** 这个地区最常用的语言（Intl.Locale 的 maximize 推出来，例如 und-DE → de-DE） */
function nativeLocale(code: string) {
  try {
    const language = new Intl.Locale(`und-${code}`).maximize().language;
    return language === "und" ? undefined : `${language}-${code}`;
  } catch {
    return undefined;
  }
}

/** 判断该地区在指定策略下是否需要留空旗帜位。 */
export function isRegionFlagHidden(code: string, policy: RegionPolicy): boolean {
  const upper = code.toUpperCase();
  if (policy === "cn-mainland" && CN_HIDDEN_FLAG_CODES.has(upper)) return true;
  return !FLAG_MAP[upper];
}

/**
 * 渲染指定国家/地区的 3:2 矢量旗帜（MIT 协议 `country-flag-icons`）；
 * 合规留空或找不到对应图标时返回 `null`，由调用方保留固定宽度占位对齐。
 */
export function renderRegionFlag(
  code: string,
  policy: RegionPolicy,
  className: string,
  customRender?: (code: string) => ReactNode,
): ReactNode {
  if (customRender) return customRender(code);
  const upper = code.toUpperCase();
  if (isRegionFlagHidden(upper, policy)) return null;
  const Icon = FLAG_MAP[upper]!;
  return <Icon aria-hidden="true" className={className} />;
}

export interface UseRegionsOptions {
  /** 限定地区代码列表；未传时使用全量 ISO 地区列表。 */
  codes?: readonly string[];
  /** 地区名称与旗帜合规策略。 */
  policy: RegionPolicy;
  /** 附加在每项名称后的文字并参与搜索（如电话区号 `"+86"`）。 */
  itemSuffix?: (code: string) => string | undefined;
}

/**
 * 按当前语言、排序规则与合规策略生成国家/地区列表（含中英文、当地写法、别名、代码及后缀搜索索引）。
 */
export function useRegions({ codes = ISO_REGIONS, policy, itemSuffix }: UseRegionsOptions): RegionItem[] {
  const t = useStrings(regionStrings);
  const { locale } = useLocale();
  const collator = useCollator();

  return useMemo(() => {
    const cnNames: Partial<Record<string, string>> =
      policy === "cn-mainland"
        ? { CN: t.regionCN, HK: t.regionHK, MO: t.regionMO, TW: t.regionTW }
        : {};
    const cnAliases: Partial<Record<string, string>> =
      policy === "cn-mainland"
        ? { HK: t.regionHKAlias, MO: t.regionMOAlias, TW: t.regionTWAlias }
        : {};

    return codes
      .map((raw): RegionItem | null => {
        const code = raw.toUpperCase();
        const cldrName = regionName(code, locale);
        const name = cnNames[code] ?? cldrName;
        if (!name) return null;
        const suppressNative = policy === "cn-mainland" && CN_SUPPRESS_NATIVE_CODES.has(code);
        const nativeLang = suppressNative ? undefined : nativeLocale(code);
        const native = nativeLang ? regionName(code, nativeLang) : undefined;
        const english = regionName(code, "en");
        const suffix = itemSuffix?.(code);
        const suffixBare = suffix?.startsWith("+") ? suffix.slice(1) : undefined;
        return {
          code,
          name,
          native: native && native !== name ? native : undefined,
          nativeLang,
          suffix,
          search: [name, cldrName, cnAliases[code], native, english, code, suffix, suffixBare].filter(Boolean).join(" ").toLowerCase(),
        };
      })
      .filter((r): r is RegionItem => r !== null)
      .sort((a, b) => collator.compare(a.name, b.name));
    // itemSuffix 通常是内联函数（如区号映射），不放进依赖避免无效重算
  }, [codes, locale, collator, policy, t]);
}
