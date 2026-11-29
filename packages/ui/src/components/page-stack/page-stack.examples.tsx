"use client";

import { useState } from "react";
import { Button } from "../button/button";
import { EmptyState } from "../empty-state/empty-state";
import { Form, FormActions } from "../form/form";
import { SettingsGroup, SettingsNavRow } from "../settings-list/settings-list";
import { TextField } from "../text-field/text-field";
import { PageStack, usePageStackDirty } from "./page-stack";

type Fields = Record<string, string>;

function RecordEditor({ saved, onSave }: { saved: Fields; onSave: (fields: Fields) => void }) {
  const [draft, setDraft] = useState(saved);
  const dirty = Object.entries(draft).some(([field, value]) => value !== saved[field]);
  usePageStackDirty(dirty);
  return (
    <Form onSubmit={(event) => { event.preventDefault(); onSave(draft); }}>
      {Object.entries(draft).map(([field, value]) => (
        <TextField key={field} label={field} name={field} value={value}
          onChange={(text) => setDraft((prev) => ({ ...prev, [field]: text }))} />
      ))}
      <FormActions><Button type="submit" isDisabled={!dirty}>保存修改</Button></FormActions>
    </Form>
  );
}

const bodyLayout = { display: "grid", gap: "var(--space-5)", minWidth: 0 };
const equipmentHeadings = { workshop: "车间档案", sensor: "振动传感器", calibration: "校准记录" };
type EquipmentPage = keyof typeof equipmentHeadings;
const equipmentFiles: Record<EquipmentPage, Fields> = {
  workshop: {
    车间名称: "一号机加车间", 负责人: "林禾", 班次: "早班", 联系分机: "8021",
    巡检路线: "北门至三号机床", 交接说明: "交班前核对巡检记录",
  },
  sensor: {
    设备名称: "主轴振动传感器", 设备编号: "VS-042", 安装位置: "三号机床",
    采样间隔: "30 秒", 点检负责人: "陈一", 巡检说明: "每周检查接线和底座",
  },
  calibration: {
    记录编号: "CAL-026", 参考仪器: "标准振动台", 校准人: "陈一", 复核人: "林禾",
    环境记录: "常温", 校准备注: "复核读数后归档",
  },
};

function EquipmentStack({ history, suffix = "" }: { history?: boolean; suffix?: string }) {
  const [files, setFiles] = useState(equipmentFiles);
  return (
    <PageStack<EquipmentPage>
      initialPage="workshop" layout="stack" maxHeight={260} headingLevel={3} history={history}
      getKey={(page) => page} getHeading={(page) => equipmentHeadings[page] + suffix}
      renderPage={(page, nav) => {
        const next = page === "workshop" ? "sensor" : page === "sensor" ? "calibration" : null;
        return (
          <div style={bodyLayout}>
            {next !== null ? (
              <SettingsGroup heading={`关联档案${suffix}`} headingLevel={4}>
                <SettingsNavRow label={equipmentHeadings[next]}
                  description={next === "sensor" ? "三号机床 · VS-042" : "最近一次校准 · CAL-026"}
                  isCurrent={nav.child === next} onPress={(e) => void nav.push(next, e.target)} />
              </SettingsGroup>
            ) : null}
            <RecordEditor saved={files[page]} onSave={(fields) => setFiles((prev) => ({ ...prev, [page]: fields }))} />
          </div>
        );
      }}
    />
  );
}

/** 从车间档案逐层进入设备详情与校准记录，三层表单各自维护未保存草稿，进入下级不丢失，返回上一层时触发离开确认。 */
export function ThreeLevels() {
  return <EquipmentStack />;
}

/** 打开 `history`：每进一层写一条同地址的历史记录，浏览器的后退按钮和手机的返回手势逐层返回；有未保存修改时后退同样先问，选“继续编辑”后下一次后退仍然逐层生效。 */
export function WithHistory() {
  // 同页还有一份设备档案（ThreeLevels）：页标题和分组标题加后缀，两个示例的地名才不重名；导航行标签不变
  return <EquipmentStack history suffix=" · 返回手势" />;
}

const mailHeadings = { templates: "邮件模板", mention: "提及通知", digest: "每周摘要", sender: "发件人" };
type MailPage = keyof typeof mailHeadings;
const mailFields: Record<Exclude<MailPage, "templates">, Fields> = {
  mention: { 邮件主题: "有人提到了你", 预览文字: "查看对话并回复" },
  digest: { 邮件主题: "本周工作区动态", 预览文字: "查看本周更新" },
  sender: { 发件人名称: "工作区通知", 回复地址: "team@example.com" },
};

/** 宽容器下左侧保留模板列表、右侧编辑主题或发件人；直接切换至另一份模板时，旧分支任意层级的未保存草稿都会受到保护。 */
export function MasterDetail() {
  const [templates, setTemplates] = useState(mailFields);
  return (
    <PageStack<MailPage>
      initialPage="templates" layout="master-detail" maxHeight={320} headingLevel={3}
      getKey={(page) => page} getHeading={(page) => mailHeadings[page]}
      emptyDetail={<EmptyState size="sm" heading="选择邮件模板" headingLevel={3} description="从列表选择要编辑的模板。" />}
      renderPage={(page, nav) => {
        if (page === "templates") {
          return (
            <SettingsGroup heading="工作区模板" headingLevel={4}>
              {(["mention", "digest"] as const).map((id) => (
                <SettingsNavRow key={id} label={mailHeadings[id]} description={templates[id].邮件主题}
                  isCurrent={nav.child === id} onPress={(e) => void nav.push(id, e.target)} />
              ))}
            </SettingsGroup>
          );
        }
        return (
          <div style={bodyLayout}>
            {page === "mention" ? (
              <SettingsGroup heading="投递设置" headingLevel={4}>
                <SettingsNavRow label={mailHeadings.sender} description="名称和回复地址"
                  isCurrent={nav.child === "sender"} onPress={(e) => void nav.push("sender", e.target)} />
              </SettingsGroup>
            ) : null}
            <RecordEditor saved={templates[page]}
              onSave={(fields) => setTemplates((prev) => ({ ...prev, [page]: fields }))} />
          </div>
        );
      }}
    />
  );
}

type DevicePage = { kind: "list" } | { kind: "device"; index: number };
const DEVICE_COUNT = 24;

/** 整个面板只有一个滚动条（`scroller="host"`）：外层容器滚动，进入设备详情从顶部开始，返回设备列表时回到离开时的位置。 */
export function HostScroll() {
  return (
    <div style={{ height: 320, overflowY: "auto", padding: "var(--space-4)", border: "1px solid var(--border)", borderRadius: "var(--radius-panel)" }}>
      <PageStack<DevicePage>
        initialPage={{ kind: "list" }} scroller="host" headingLevel={3}
        getKey={(page) => (page.kind === "list" ? "list" : `device-${page.index}`)}
        getHeading={(page) => (page.kind === "list" ? "设备列表" : `设备 ${page.index + 1}`)}
        renderPage={(page, nav) =>
          page.kind === "list" ? (
            <SettingsGroup heading="全部设备" headingLevel={4}>
              {Array.from({ length: DEVICE_COUNT }, (_, index) => (
                <SettingsNavRow key={index} label={`设备 ${index + 1}`} description="点检周期 7 天"
                  onPress={(e) => void nav.push({ kind: "device", index }, e.target)} />
              ))}
            </SettingsGroup>
          ) : (
            <div style={bodyLayout}>
              {Array.from({ length: 20 }, (_, line) => (
                <p key={line} style={{ margin: 0 }}>{`设备 ${page.index + 1} 的巡检记录 ${line + 1}：运行平稳，无异常。`}</p>
              ))}
            </div>
          )
        }
      />
    </div>
  );
}