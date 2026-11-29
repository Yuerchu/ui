import { defineStrings } from "../../lib/i18n";

export const mentionFieldStrings = defineStrings(
  {
    mentioned: (v: { name: string }) => `已提及 ${v.name}`,
    inserted: (v: { name: string }) => `已插入 ${v.name}`,
    options: "可提及对象",
    searching: "正在搜索…",
  },
  {
    mentioned: (v: { name: string }) => `Mentioned ${v.name}`,
    inserted: (v: { name: string }) => `Inserted ${v.name}`,
    options: "Mention suggestions",
    searching: "Searching…",
  },
);
