import { defineStrings } from "../../lib/i18n";

export const orderCardStrings = defineStrings(
  {
    order: (v: { id: string }) => `订单 ${v.id}`,
    items: "商品",
    count: (v: { count: string }) => `共 ${v.count} 件`,
    quantity: (v: { count: string }) => `× ${v.count}`,
    paid: "实付",
    progress: "订单进度",
    address: "收货地址",
    fees: "费用明细",
    logistics: "物流",
    afterSales: "售后进度",
    info: "订单信息",
  },
  {
    order: (v: { id: string }) => `Order ${v.id}`,
    items: "Items",
    count: (v: { count: string }) => `${v.count} items`,
    quantity: (v: { count: string }) => `× ${v.count}`,
    paid: "Paid",
    progress: "Order progress",
    address: "Shipping address",
    fees: "Charges",
    logistics: "Shipping",
    afterSales: "Return progress",
    info: "Order details",
  },
);
