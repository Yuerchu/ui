import { defineStrings } from "../../lib/i18n";

export const productCardStrings = defineStrings(
  {
    price: "价格",
    original: "原价",
    sold: (v: { count: string }) => `已售 ${v.count}`,
    soldOut: "已售罄",
  },
  {
    price: "Price",
    original: "Original price",
    sold: (v: { count: string }) => `${v.count} sold`,
    soldOut: "Sold out",
  },
);
