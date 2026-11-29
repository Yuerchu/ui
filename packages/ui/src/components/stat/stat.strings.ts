import { defineStrings } from "../../lib/i18n";

export const statStrings = defineStrings(
  {
    better: "，变好",
    worse: "，变差",
    trend: (v: { label: string }) => `${v.label}近期走向`,
  },
  {
    better: ", better",
    worse: ", worse",
    trend: (v: { label: string }) => `${v.label}, recent trend`,
  },
);
