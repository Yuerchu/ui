import { defineStrings } from "../../lib/i18n";

export const holdButtonStrings = defineStrings(
  {
    hint: (v: { seconds: number }) => `按住 ${v.seconds} 秒确认`,
    question: (v: { action: string }) => `${v.action}？`,
  },
  {
    hint: (v: { seconds: number }) => `Press and hold for ${v.seconds} ${v.seconds === 1 ? "second" : "seconds"} to confirm`,
    question: (v: { action: string }) => `${v.action}?`,
  },
);
