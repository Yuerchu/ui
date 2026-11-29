import { defineStrings } from "../../lib/i18n";

export const paywallStrings = defineStrings(
  {
    login: "登录后可见",
    comment: "评论后可见",
    purchase: "付费内容",
    points: "积分兑换",
    membership: "会员专享",
    verified: "认证用户可见",
    unlocked: "已解锁",
    price: "价格",
    original: "原价",
    member: (v: { price: string }) => `会员价 ${v.price}`,
    pointsValue: (v: { count: string }) => `${v.count} 积分`,
    sold: (v: { count: string }) => `已售 ${v.count}`,
  },
  {
    login: "Sign in to view",
    comment: "Comment to view",
    purchase: "Paid content",
    points: "Redeem with points",
    membership: "Members only",
    verified: "Verified users only",
    unlocked: "Unlocked",
    price: "Price",
    original: "Original price",
    member: (v: { price: string }) => `Members ${v.price}`,
    pointsValue: (v: { count: string }) => `${v.count} points`,
    sold: (v: { count: string }) => `${v.count} sold`,
  },
);
