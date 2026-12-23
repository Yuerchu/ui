import { rules } from "../../src/eslint/index.ts";
import { bad, tester } from "./setup.ts";

tester.run("no-title-attr", rules["no-title-attr"], {
  valid: [
    `<Button aria-label="编辑" icon={<EditIcon />} />`,
    `<span className="ui-label">项目</span>`,
    `<Tooltip>编辑 ⌘E</Tooltip>`,
  ],
  invalid: [
    ...bad([`<button title="编辑" />`, `<Button title={label} />`]),
    ...bad([`<svg aria-hidden="true"><title>图标</title></svg>`]),
  ],
});

tester.run("no-direct-clipboard", rules["no-direct-clipboard"], {
  valid: [`const { state, copy } = useCopy();`, `await copyText(code);`, `const nav = navigator.language;`],
  invalid: [
    ...bad([`await navigator.clipboard.writeText(text);`]),
    ...bad([`if (navigator.clipboard) {}`]),
    ...bad([`const { clipboard } = window.navigator.clipboard ? navigator.clipboard : {};`]),
  ],
});

tester.run("ime-composing-guard", rules["ime-composing-guard"], {
  valid: [
    `if (isImeComposing(e)) return;`,
    `if (e.nativeEvent.isComposing || e.keyCode === 229) return;`,
    `if (Boolean(native.isComposing) || native.keyCode === 229) return;`,
    `if (e.key === "Enter" && !e.nativeEvent.isComposing && e.keyCode !== 229) submit();`,
    `if (!(e.nativeEvent?.isComposing || e.nativeEvent?.keyCode === 229)) submit();`,
    `new KeyboardEvent("keydown", { key: "Enter", isComposing: true });`,
  ],
  invalid: [
    ...bad([`if (e.nativeEvent.isComposing) return;`]),
    ...bad([`if (e.isComposing) return;`]),
    ...bad([`if (e.key === "Enter" && !e.nativeEvent.isComposing) submit();`]),
    ...bad([`if (e.altKey || e.nativeEvent.isComposing) return;`]),
    ...bad([`if (e.nativeEvent.isComposing && e.keyCode === 229) return;`]),
    ...bad([`if (e.key === "Enter" && !e.nativeEvent.isComposing && e.keyCode !== 13) submit();`]),
  ],
});

tester.run("no-await-in-optional-call", rules["no-await-in-optional-call"], {
  valid: [
    `const ok = await copy(value); onCopy?.(ok);`,
    `onChange?.(String(id));`,
    `onPress?.(async () => { await save(); });`,
  ],
  invalid: [
    ...bad([`onCopy?.(await copy(value));`]),
    ...bad([`props.onDone?.({ ok: await save() });`]),
    ...bad([`cb?.(a, (await load()).items);`]),
  ],
});

tester.run("no-hardcoded-text", rules["no-hardcoded-text"], {
  valid: [
    `const t = useStrings(spinnerStrings); <ProgressBar aria-label={ariaLabel ?? t.loading} />`,
    `if (!ok) throw new Error("复制失败");`,
    `console.warn("缺少 aria-label");`,
    { code: `export const s = defineStrings({ menu: "菜单" }, { menu: "Menu" });`, filename: "/repo/packages/ui/src/components/site-header/site-header.strings.ts" },
    { code: `export const Basic = () => <Button>保存</Button>;`, filename: "/repo/packages/ui/src/components/button/button.examples.tsx" },
    `<Button aria-label="Close" />`,
    { code: `const data = { label: "笑脸" };`, filename: "/repo/components/emoji-picker/emoji-data-zh.ts" },
  ],
  invalid: [
    { ...bad([`const label = "搜索";`])[0]!, filename: "/repo/components/emoji-picker/emoji-catalog.ts" },
    { ...bad([`const label = "搜索";`])[0]!, filename: "/repo/components/other/emoji-data-zh.ts" },
    ...bad([`<Button aria-label="关闭" />`]),
    ...bad([`<span>已复制</span>`]),
    ...bad([`function Spinner({ label = "加载中" }) {}`]),
    ...bad([`announce(\`已移除 \${name}\`);`]),
  ],
});

tester.run("no-hardcoded-locale", rules["no-hardcoded-locale"], {
  valid: [
    `const numbers = useNumberFormatter(); numbers.format(n)`,
    `export function UIProvider({ locale = "zh-CN" }) {}`,
    `n.toLocaleString(locale)`,
  ],
  invalid: [
    ...bad([`n.toLocaleString("zh-CN")`]),
    ...bad([`const c = new Intl.Collator("zh-CN", { numeric: true })`]),
    ...bad([`a.localeCompare(b, "en")`]),
  ],
});

tester.run("no-hidden-live-region", rules["no-hidden-live-region"], {
  valid: [
    `<VisuallyHidden>，第 2 个版本</VisuallyHidden>`,
    `<p className="ui-message-actions__thanks" role="status">谢谢反馈</p>`,
    `<VisuallyHidden elementType="span">{label}</VisuallyHidden>`,
  ],
  invalid: [
    ...bad([`<VisuallyHidden role="status">{announcement}</VisuallyHidden>`]),
    ...bad([`<VisuallyHidden role="alert">出错了</VisuallyHidden>`]),
    ...bad([`<VisuallyHidden aria-live="polite">{text}</VisuallyHidden>`]),
  ],
});

tester.run("svg-aria-hidden", rules["svg-aria-hidden"], {
  valid: [
    `<svg aria-hidden="true" viewBox="0 0 24 24" />`,
    `<svg role="img" aria-label="使用量图表" />`,
    `<svg {...props} />`,
  ],
  invalid: bad([`<svg viewBox="0 0 24 24" />`, `<svg aria-hidden="false" />`, `<svg role="img" />`]),
});

tester.run("use-client", rules["use-client"], {
  valid: [`"use client";\nexport function A() {}`, `"use client";`, `"use client";\nimport x from "y";`],
  invalid: bad([`export function A() {}`, `import x from "y";\n"use client";`, `"use strict";\nexport const a = 1;`]),
});

tester.run("no-forward-ref", rules["no-forward-ref"], {
  valid: [`function Button({ ref }) { return <AriaButton ref={ref} /> }`, `const r = useRef(null);`, `forward(ref);`],
  invalid: bad([`const B = forwardRef((p, r) => null);`, `const B = React.forwardRef(fn);`, `export default forwardRef(Button);`]),
});

tester.run("no-namespace-compound", rules["no-namespace-compound"], {
  valid: [`Button.displayName = "Button";`, `export function DialogTitle() {}`, `obj.Title = 1;`],
  invalid: bad([`Dialog.Title = DialogTitle;`, `Card.Header = function () {};`, `Select.Item = Item;`]),
});

tester.run("classname-ui-prefix", rules["classname-ui-prefix"], {
  valid: [
    `<div className="ui-card" />`,
    `<div className={\`ui-label \${className}\`} />`,
    `<div className={className} />`,
  ],
  invalid: bad([
    `<div className="flex gap-2" />`,
    `<div className={"ui-card p-4"} />`,
    `<div className={\`card \${x}\`} />`,
  ]),
});

tester.run("no-reduced-motion-branch", rules["no-reduced-motion-branch"], {
  valid: [
    `const d = "var(--dur-fast)";`,
    `useMotionValue(0);`,
    `matchMedia("(pointer: coarse)");`,
    `const { duration, spring } = useMotionTokens();`,
    `getComputedStyle(el).getPropertyValue("--ui-slider-thumb");`,
    `getComputedStyle(el).getPropertyValue("--radius-control");`,
    // 只有 lib/motion.ts 能判断减弱动效
    { code: `matchMedia("(prefers-reduced-motion: reduce)");`, filename: "/repo/packages/ui/src/lib/motion.ts" },
  ],
  invalid: [
    ...bad([
      `const r = useReducedMotion();`,
      `matchMedia("(prefers-reduced-motion: reduce)");`,
      "const q = `(prefers-reduced-motion: reduce)`;",
      `getComputedStyle(el).getPropertyValue("--dur-fast");`,
      `style.getPropertyValue("--ease-spring");`,
      `getComputedStyle(el).getPropertyValue("--press-scale");`,
      `import { useReducedMotion } from "motion/react";`,
    ]),
    // 只豁免 lib/motion.ts，旁边的文件不算
    { code: `matchMedia("(prefers-reduced-motion: reduce)");`, filename: "/repo/packages/ui/src/lib/motion-tokens.ts", errors: [{ messageId: "violation" as const }] },
  ],
});

tester.run("no-raw-interactive", rules["no-raw-interactive"], {
  valid: [`<Button onPress={f}>保存</Button>`, `<div className="ui-card" />`, `<Input type="email" />`],
  invalid: bad([
    `<button onClick={f}>保存</button>`,
    `<input type="text" />`,
    `<a href="/x">链接</a>`,
    `<div onClick={f}>保存</div>`,
    `<span onKeyDown={f} />`,
  ]),
});

tester.run("no-autocomplete-off", rules["no-autocomplete-off"], {
  valid: [
    `<Input autoComplete="username" />`,
    `<Input autoComplete={value} />`,
    `<Input autoComplete="one-time-code" />`,
    `<PasswordField label="API 密钥" autoComplete="secret" />`,
  ],
  invalid: bad([
    `<Input autoComplete="off" />`,
    `<input autocomplete="off" />`,
    `<Input autoComplete={"off"} />`,
    `<PasswordField label="API 密钥" autoComplete="off" />`,
  ]),
});

tester.run("no-block-paste", rules["no-block-paste"], {
  valid: [
    `<Input onPaste={(e) => setValue(e.clipboardData.getData("text").trim())} />`,
    `<Input onChange={(e) => e.preventDefault()} />`,
    `<Input />`,
  ],
  invalid: bad([
    `<Input onPaste={(e) => e.preventDefault()} />`,
    `<Input onPaste={(e) => { if (x) e.preventDefault(); }} />`,
    `<input onPaste={e => e.nativeEvent.preventDefault()} />`,
  ]),
});

tester.run("password-native", rules["password-native"], {
  valid: [
    `<Input type="password" autoComplete="current-password" />`,
    `<Input type={isVisible ? "text" : "password"} autoComplete="new-password" />`,
    `<div contentEditable={false} />`,
    `<PasswordField label="密码" autoComplete="current-password" />`,
  ],
  invalid: bad([
    `<div contentEditable />`,
    `<div role="textbox" />`,
    `<Input type="text" autoComplete="current-password" />`,
    `<Input autoComplete="new-password" />`,
    `<TextField label="密码" autoComplete="current-password" />`,
  ]),
});

tester.run("icon-button-label", rules["icon-button-label"], {
  valid: [
    `<Button icon={<XIcon />} aria-label="关闭" />`,
    `<Button icon={<PlusIcon />}>新建</Button>`,
    `<ToggleButton icon={<BoldIcon />} aria-labelledby="bold-label" />`,
    // React Aria 通过 slot 提供名称
    `<Button slot="previous" variant="ghost" icon={<ChevronLeftIcon />} />`,
    `<Button slot="next" icon={<ChevronRightIcon />} />`,
  ],
  invalid: bad([
    `<Button icon={<XIcon />} />`,
    `<ToggleButton icon={<BoldIcon />} />`,
    `<IconButton iconRight={<ChevronIcon />}></IconButton>`,
    `<Button icon={<XIcon />}>   </Button>`,
    // close 不是 React Aria 会提供名称的 slot
    `<Button slot="close" icon={<XIcon />} />`,
  ]),
});

tester.run("field-label", rules["field-label"], {
  valid: [
    `<TextField label="项目名称" />`,
    `<TextField aria-label="搜索项目" />`,
    `<Select aria-labelledby="sort-label" />`,
    `<TextField><Label>项目名称</Label><Input /></TextField>`,
    `<TextField {...props} />`,
    `<ButtonGroup />`,
    `<SettingsRow label="语言"><Select /></SettingsRow>`,
    `<SettingsRow label="显示名称" description="其他成员看到的名字"><TextField size="sm" /></SettingsRow>`,
    `<SettingsRow label={t("lang")}>{isAdmin ? <Select /> : <ComboBox />}</SettingsRow>`,
  ],
  invalid: bad([
    `<TextField placeholder="项目名称" />`,
    `<PasswordField />`,
    `<Select><Button /></Select>`,
    `<TextArea description="最多 200 字" />`,
    `<SettingsRow><Select /></SettingsRow>`,
    `<SettingsGroup heading="通用"><Select /></SettingsGroup>`,
    `<Row label="语言"><TextField /></Row>`,
  ]),
});

tester.run("password-reveal-safe", rules["password-reveal-safe"], {
  valid: [
    `<Input type={revealed ? "text" : "password"} spellCheck={false} />`,
    `<Input type={revealed ? "text" : "password"} autoComplete="current-password" spellCheck="false" />`,
    `<Input type="password" autoComplete="current-password" />`,
    `<Input type={kind} />`,
    `<Input type={revealed ? "text" : "password"} {...inputProps} />`,
  ],
  invalid: bad([
    `<Input type={revealed ? "text" : "password"} />`,
    `<input type={show ? "text" : "password"} spellCheck={true} />`,
    `<Input type={inputType} autoComplete="new-password" />`,
    `<Input type={revealed && "text" || "password"} spellCheck={checkSpelling} />`,
  ]),
});

tester.run("otp-single-input", rules["otp-single-input"], {
  valid: [
    `<OTPField label="验证码" />`,
    `<Input autoComplete="one-time-code" inputMode="numeric" />`,
    `cells.map((c, i) => <div key={i} className="ui-otp-field__cell">{c}</div>)`,
    `items.map((item) => <TextField key={item.id} label={item.name} />)`,
    `<input maxLength={1} aria-label="首字母" />`,
  ],
  invalid: bad([
    `digits.map((d, i) => <input key={i} maxLength={1} value={d} />)`,
    `Array.from({ length: 6 }, (_, i) => <Input key={i} maxLength="1" />)`,
    `codes.map((c) => <Input autoComplete="one-time-code" />)`,
    `<><Input autoComplete="one-time-code" /><Input autoComplete="one-time-code" /></>`,
  ]),
});

tester.run("no-native-widget", rules["no-native-widget"], {
  valid: [
    `<ProgressBar label="上传" value={40} />`,
    `<Disclosure><DisclosureTrigger>更多</DisclosureTrigger></Disclosure>`,
    `const confirm = useConfirm(); const ok = await confirm({ heading: "删除？" });`,
    `function f({ alert }) { alert("x"); }`,
    `toast.alert("x");`,
  ],
  invalid: [
    ...bad([`<progress value={40} max={100} />`, `<meter value={0.6} />`]),
    ...bad([`<details><summary>更多</summary>内容</details>`], 2),
    ...bad([`<dialog open>你好</dialog>`, `<datalist id="cities" />`]),
    ...bad([`alert("已保存");`, `if (confirm("删除？")) remove();`, `const name = window.prompt("名字");`]),
    ...bad([`globalThis.confirm("确定？");`]),
  ],
});

tester.run("no-zoom-lock", rules["no-zoom-lock"], {
  valid: [
    `<meta name="viewport" content="width=device-width, initial-scale=1" />`,
    `export const viewport = { width: "device-width", initialScale: 1, themeColor: "#fff" };`,
    `export const viewport = { userScalable: true };`,
    `const scale = { maxScale: 4 }; const label = "最大缩放";`,
  ],
  invalid: bad([
    `<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1" />`,
    `<meta name="viewport" content="width=device-width, user-scalable=no" />`,
    `export const viewport = { width: "device-width", maximumScale: 1 };`,
    `export const viewport = { userScalable: false };`,
    "meta.setAttribute(\"content\", `width=device-width, user-scalable=0`);",
  ]),
});

tester.run("no-raw-typography", rules["no-raw-typography"], {
  valid: [
    `<Heading level={2} size="title-3">分节标题</Heading>`,
    `<Text tone="secondary" size="small">辅助说明</Text>`,
    `<div className="ui-block-hero__wrap"><SectionHeading heading="概览" /></div>`,
  ],
  invalid: bad([
    `<h2 className="ui-block-foo__title">标题</h2>`,
    `<h1>主标题</h1>`,
    `<p role="alert">出错了</p>`,
  ]),
});

tester.run("no-inline-layout", rules["no-inline-layout"], {
  valid: [
    `<Stack direction="horizontal" gap={2}><Button>保存</Button></Stack>`,
    `<Grid columns={2} gap={4}><Card /></Grid>`,
    `<img src={url} alt="" style={{ display: "block", width: "100%" }} />`,
  ],
  invalid: bad([
    `<div style={{ display: "flex", gap: "var(--space-2)" }} />`,
    `<div style={{ display: "grid", gap: 12 }} />`,
    `<ul style={{ display: "inline-flex", alignItems: "center" }} />`,
  ]),
});

tester.run("no-tabs-in-settings", rules["no-tabs-in-settings"], {
  valid: [
    `<SettingsGroup heading="通用"><SettingsRow label="外观"><Select><ListBoxItem id="system">跟随系统</ListBoxItem></Select></SettingsRow></SettingsGroup>`,
    `<Tabs><TabList aria-label="设置分区"><Tab id="general">通用</Tab></TabList><TabPanel id="general"><SettingsGroup heading="外观"><SettingsRow label="深色"><Switch /></SettingsRow></SettingsGroup></TabPanel></Tabs>`,
    `<Card heading="视图"><SegmentedControl aria-label="视图"><Segment id="list">列表</Segment></SegmentedControl></Card>`,
  ],
  invalid: bad([
    `<SettingsGroup heading="通用"><SettingsRow label="外观"><SegmentedControl><Segment id="light">浅色</Segment></SegmentedControl></SettingsRow></SettingsGroup>`,
    `<SettingsRow label="搜索源"><SegmentedControl size="sm"><Segment id="a">A</Segment></SegmentedControl></SettingsRow>`,
    `<SettingsGroup heading="高级"><Tabs><TabPanel id="a">内容</TabPanel></Tabs></SettingsGroup>`,
  ]),
});
