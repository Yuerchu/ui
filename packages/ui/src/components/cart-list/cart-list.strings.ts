import { defineStrings } from "../../lib/i18n";

export const cartListStrings = defineStrings(
  {
    list: "购物车",
    selectAll: "全选",
    select: (v: { name: string }) => `选择 ${v.name}`,
    quantity: (v: { name: string }) => `${v.name} 的数量`,
    remove: (v: { name: string }) => `删除 ${v.name}`,
    removed: (v: { name: string }) => `已删除 ${v.name}`,
    invalid: "失效",
    invalidGroup: (v: { count: string }) => `失效商品（${v.count}）`,
    summary: (v: { count: string }) => `已选 ${v.count} 件`,
    total: "合计",
    checkout: "去结算",
    empty: "购物车是空的",
  },
  {
    list: "Cart",
    selectAll: "Select all",
    select: (v: { name: string }) => `Select ${v.name}`,
    quantity: (v: { name: string }) => `Quantity of ${v.name}`,
    remove: (v: { name: string }) => `Remove ${v.name}`,
    removed: (v: { name: string }) => `Removed ${v.name}`,
    invalid: "Unavailable",
    invalidGroup: (v: { count: string }) => `Unavailable items (${v.count})`,
    summary: (v: { count: string }) => `${v.count} selected`,
    total: "Total",
    checkout: "Check out",
    empty: "Your cart is empty",
  },
);
