"use client";

import { Badge } from "../badge/badge";
import { Button } from "../button/button";
import { Checkbox } from "../checkbox/checkbox";
import { Form } from "../form/form";
import { TextField } from "../text-field/text-field";
import { DialogTrigger, Drawer } from "./drawer";

/**
 * 详情展示：从右侧打开发票详情抽屉，主体内容超出时可独立滚动，标题与底部操作区保持固定。
 */
export function Details() {
  return (
    <DialogTrigger>
      <Button variant="secondary">查看发票 INV-20260418</Button>
      <Drawer
        heading="发票详情 INV-20260418"
        description="华东云测科技有限公司 · 增值税专用发票 · 11 月 18 日"
        side="right"
        size="md"
        footer={({ close }) => (
          <>
            <Button variant="secondary" onPress={close}>
              关闭
            </Button>
            <Button onPress={close}>重发电子发票</Button>
          </>
        )}
      >
        <div style={{ display: "flex", flexDirection: "row", gap: 8 }}>
          <Badge tone="success">已开具</Badge>
          <Badge>电子专票</Badge>
        </div>
        {Array.from({ length: 30 }, (_, i) => (
          <p key={i} style={{ margin: 0 }}>
            {`[14:20:${String(i).padStart(2, "0")}] 校验节点 ${i + 1}：通过`}
          </p>
        ))}
      </Drawer>
    </DialogTrigger>
  );
}

/**
 * 编辑表单：在较宽（size="lg"）的抽屉中填写税务抬头与接收配置。
 */
export function EditForm() {
  return (
    <DialogTrigger>
      <Button variant="secondary">编辑开票信息</Button>
      <Drawer heading="编辑开票信息" side="right" size="lg">
        {({ close }) => (
          <Form
            onSubmit={(e) => {
              e.preventDefault();
              close();
            }}
          >
            <TextField label="单位名称" defaultValue="华东云测科技有限公司" isRequired />
            <TextField label="纳税人识别号" defaultValue="91310115MA1K4829X7" />
            <Checkbox defaultSelected>开具完成后自动发送至财务邮箱</Checkbox>
            <Button type="submit">保存</Button>
          </Form>
        )}
      </Drawer>
    </DialogTrigger>
  );
}

/**
 * 方向与高度：支持从底部弹出（高度随内容自适应，最高不超过 size 对应比例）及从左侧滑出。
 */
export function Sides() {
  return (
    <>
      <DialogTrigger>
        <Button variant="secondary">从底部</Button>
        <Drawer heading="筛选发票" side="bottom" size="sm">
          <Checkbox defaultSelected>只看已作废发票</Checkbox>
          <Checkbox>只看增值税专用发票</Checkbox>
        </Drawer>
      </DialogTrigger>
      <DialogTrigger>
        <Button variant="secondary">从左边</Button>
        <Drawer heading="开票主体" side="left" size="sm">
          <p style={{ margin: 0 }}>左侧抽屉，适合放置多主体切换或侧边导航。</p>
        </Drawer>
      </DialogTrigger>
    </>
  );
}
