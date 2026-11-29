import { defineStrings } from "../../lib/i18n";

export const pageStackStrings = defineStrings(
  {
    back: "返回",
    backTo: (v: { heading: string }) => `返回${v.heading}`,
    content: (v: { heading: string }) => `${v.heading}内容`,
    empty: "选择一项查看详情。",
    discardHeading: "放弃未保存的修改？",
    discardDescription: "即将离开的页面有未保存的修改。",
    discard: "放弃修改",
    keepEditing: "继续编辑",
  },
  {
    back: "Back",
    backTo: (v: { heading: string }) => `Back to ${v.heading}`,
    content: (v: { heading: string }) => `${v.heading} content`,
    empty: "Select an item to view its details.",
    discardHeading: "Discard unsaved changes?",
    discardDescription: "There are unsaved changes on the pages you are leaving.",
    discard: "Discard changes",
    keepEditing: "Keep editing",
  },
);
