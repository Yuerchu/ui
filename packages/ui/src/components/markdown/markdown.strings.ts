import { defineStrings } from "../../lib/i18n";

export const markdownStrings = defineStrings(
  {
    table: "表格",
    code: "代码",
    codeIn: (v: { language: string }) => `${v.language} 代码`,
    done: "已完成：",
    todo: "未完成：",
    loading: "正在加载正文",
  },
  {
    table: "Table",
    code: "Code",
    codeIn: (v: { language: string }) => `${v.language} code`,
    done: "Done: ",
    todo: "Not done: ",
    loading: "Loading content",
  },
);
