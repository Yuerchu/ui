import type { TSESLint } from "@typescript-eslint/utils";
import classnameUiPrefix from "./rules/classname-ui-prefix.ts";
import fieldLabel from "./rules/field-label.ts";
import iconButtonLabel from "./rules/icon-button-label.ts";
import noAutocompleteOff from "./rules/no-autocomplete-off.ts";
import noBlockPaste from "./rules/no-block-paste.ts";
import noAwaitInOptionalCall from "./rules/no-await-in-optional-call.ts";
import noDirectClipboard from "./rules/no-direct-clipboard.ts";
import noForwardRef from "./rules/no-forward-ref.ts";
import noHardcodedLocale from "./rules/no-hardcoded-locale.ts";
import noHardcodedText from "./rules/no-hardcoded-text.ts";
import noHiddenLiveRegion from "./rules/no-hidden-live-region.ts";
import noNamespaceCompound from "./rules/no-namespace-compound.ts";
import noNativeWidget from "./rules/no-native-widget.ts";
import noRawInteractive from "./rules/no-raw-interactive.ts";
import noReducedMotionBranch from "./rules/no-reduced-motion-branch.ts";
import noTitleAttr from "./rules/no-title-attr.ts";
import otpSingleInput from "./rules/otp-single-input.ts";
import passwordNative from "./rules/password-native.ts";
import passwordRevealSafe from "./rules/password-reveal-safe.ts";
import svgAriaHidden from "./rules/svg-aria-hidden.ts";
import noZoomLock from "./rules/no-zoom-lock.ts";
import useClient from "./rules/use-client.ts";

/** 规则名（不含 ui/ 前缀）→ 规则。新增规则时在这里登记。 */
export const rules = {
  "classname-ui-prefix": classnameUiPrefix,
  "field-label": fieldLabel,
  "icon-button-label": iconButtonLabel,
  "no-autocomplete-off": noAutocompleteOff,
  "no-block-paste": noBlockPaste,
  "no-await-in-optional-call": noAwaitInOptionalCall,
  "no-direct-clipboard": noDirectClipboard,
  "no-forward-ref": noForwardRef,
  "no-hardcoded-locale": noHardcodedLocale,
  "no-hardcoded-text": noHardcodedText,
  "no-hidden-live-region": noHiddenLiveRegion,
  "no-namespace-compound": noNamespaceCompound,
  "no-native-widget": noNativeWidget,
  "no-raw-interactive": noRawInteractive,
  "no-reduced-motion-branch": noReducedMotionBranch,
  "no-title-attr": noTitleAttr,
  "otp-single-input": otpSingleInput,
  "password-native": passwordNative,
  "password-reveal-safe": passwordRevealSafe,
  "svg-aria-hidden": svgAriaHidden,
  "no-zoom-lock": noZoomLock,
  "use-client": useClient,
};

const plugin = {
  meta: { name: "@yuerchu/lint" },
  rules: rules as unknown as Record<string, TSESLint.LooseRuleDefinition>,
};

const all = (names: (keyof typeof rules)[]) => Object.fromEntries(names.map((n) => [`ui/${n}`, "error" as const]));

/** 组件库内部（packages/ui/src）用：全部规则，除了只针对组件文件的 use-client */
export const uiRules = all(
  (Object.keys(rules) as (keyof typeof rules)[]).filter((n) => n !== "use-client"),
);

/** 组件文件（components 和 lib 里的 .tsx）额外要求 "use client" */
export const componentFileRules = all(["use-client"]);

/** 使用组件库的业务项目：比组件库内部宽松 */
export const appRules = all(["field-label", "no-title-attr", "no-autocomplete-off", "no-block-paste", "no-native-widget", "password-native", "password-reveal-safe", "otp-single-input", "icon-button-label", "no-zoom-lock"]);

export default plugin;
