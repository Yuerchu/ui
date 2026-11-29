import { defineStrings } from "../../lib/i18n";

export const toggleButtonStrings = defineStrings(
  {
    count: ({ count }: { count: string }) => `共 ${count} 次`,
    failed: "更新失败，已恢复原来的状态",
  },
  {
    count: ({ count }: { count: string }) => `${count} in total`,
    failed: "Update failed. The previous state has been restored.",
  },
);
