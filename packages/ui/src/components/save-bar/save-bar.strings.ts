import { defineStrings } from "../../lib/i18n";

export const saveBarStrings = defineStrings(
  {
    region: "未保存的改动",
    dirty: "有未保存的改动",
    saving: "正在保存",
    failed: "保存失败，再试一次",
    saved: "已保存",
    save: "保存",
    discard: "撤销",
    leave: "这个页面有未保存的改动",
  },
  {
    region: "Unsaved changes",
    dirty: "You have unsaved changes",
    saving: "Saving",
    failed: "Couldn't save. Try again.",
    saved: "Saved",
    save: "Save",
    discard: "Discard",
    leave: "This page has unsaved changes",
  },
);
