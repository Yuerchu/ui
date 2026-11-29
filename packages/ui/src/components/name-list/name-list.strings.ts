import { defineStrings } from "../../lib/i18n";

export const nameListStrings = defineStrings(
  {
    showRest: (v: { rest: string }) => `查看${v.rest}`,
  },
  {
    showRest: (v: { rest: string }) => `Show ${v.rest}`,
  },
);
