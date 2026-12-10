"use client";

import { useState } from "react";
import { BellIcon, CheckIcon, CircleXIcon, CopyIcon, DownloadIcon } from "../../lib/icons";
import { MenuItem, MenuSeparator } from "../menu/menu";
import { SplitButton } from "./split-button";
import { Grid } from "../grid/grid";
import { Stack } from "../stack/stack";

/**
 * 默认主操作搭配下拉变体菜单，菜单项可附带图标并在末尾用分隔线隔开危险操作。
 */
export function Basic() {
  const [lastAction, setLastAction] = useState("");
  return (
    <Grid justifyItems="start">
      <SplitButton
        icon={<CheckIcon />}
        onPress={() => setLastAction("已发布")}
        onAction={(key) => setLastAction(`已执行：${String(key)}`)}
        menuLabel="更多发布方式"
        menu={
          <>
            <MenuItem id="notify" icon={<BellIcon />}>
              发布并通知成员
            </MenuItem>
            <MenuItem id="draft" icon={<CopyIcon />}>
              保存为草稿
            </MenuItem>
            <MenuSeparator />
            <MenuItem id="delete" icon={<CircleXIcon />} tone="danger">
              删除草稿
            </MenuItem>
          </>
        }
      >
        发布
      </SplitButton>
      <p aria-live="polite">{lastAction}</p>
    </Grid>
  );
}

/**
 * 主次外观、三种尺寸及禁用、等待状态展示。
 */
export function VariantsAndSizes() {
  return (
    <Stack direction="horizontal" align="center" wrap>
      <SplitButton
        variant="primary"
        size="sm"
        icon={<DownloadIcon />}
        menu={
          <>
            <MenuItem id="csv">导出 CSV</MenuItem>
            <MenuItem id="json">导出 JSON</MenuItem>
          </>
        }
      >
        导出
      </SplitButton>
      <SplitButton
        variant="secondary"
        size="md"
        icon={<CopyIcon />}
        menu={
          <>
            <MenuItem id="markdown">复制为 Markdown</MenuItem>
            <MenuItem id="plain">复制纯文本</MenuItem>
          </>
        }
      >
        复制内容
      </SplitButton>
      <SplitButton
        size="lg"
        isDisabled
        menu={
          <>
            <MenuItem id="retry">重试</MenuItem>
          </>
        }
      >
        已锁定
      </SplitButton>
    </Stack>
  );
}
