"use client";

import { Button } from "../button/button";
import type { OrderItem } from "./order-card";
import { OrderCard, OrderDetail } from "./order-card";

// 示例缩略图使用内联 SVG 生成，不依赖外部图片资源
const photo = (bg: string, fg: string) =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="160" height="160"><rect width="160" height="160" fill="${bg}"/><rect x="44" y="36" width="72" height="88" rx="10" fill="${fg}"/></svg>`,
  )}`;

const BOUQUET: OrderItem = { name: "白荔枝玫瑰混搭花束", image: photo("#e0e7ff", "#312e81"), spec: "11 枝礼盒装 / 雾面牛皮纸", price: 198, quantity: 1 };
const CAKE: OrderItem = { name: "开心果覆盆子千层蛋糕", image: photo("#fef3c7", "#92400e"), spec: "6 英寸 / 附 5 人份餐具", price: 228, quantity: 1 };
const CARD: OrderItem = { name: "手写火漆祝福卡", image: photo("#dcfce7", "#166534"), price: 12, quantity: 1 };

/**
 * 同城鲜花烘焙订单列表：单种商品展示详情，多种商品展示缩略图与总件数。
 */
export function Cards() {
  return (
    <div style={{ display: "grid", gap: "var(--space-3)", width: "min(100%, 40rem)" }}>
      <OrderCard orderNumber="20261112-0391" href="#o1" meta="陌上花房 · 静安店" status={{ label: "配送中", tone: "accent" }} items={[BOUQUET, CAKE, CARD]} total={438}
        actions={<><Button variant="secondary" size="sm">查看配送</Button><Button size="sm">确认收货</Button></>} />
      <OrderCard orderNumber="20261101-1207" href="#o2" meta="麦田手工烘焙" status={{ label: "已完成", tone: "success" }} items={[CAKE]} total={228}
        actions={<Button variant="secondary" size="sm">评价</Button>} />
    </div>
  );
}

/**
 * 同城配送订单详情：展示状态、配送进度、收货地址、商品与费用明细、同城物流轨迹及售后进度。
 */
export function Detail() {
  return (
    <div style={{ width: "min(100%, 40rem)" }}>
      <OrderDetail
        headingLevel={3}
        status={{ label: "配送中", tone: "accent" }}
        statusDescription="同城冷链专送骑手已取件，预计今日 14:30 送达。"
        progress={{ steps: [{ label: "下单" }, { label: "付款" }, { label: "备货" }, { label: "配送" }, { label: "评价" }], current: 3 }}
        address={{ name: "宋文静", phone: "139****4820", address: "上海市静安区愚园路 308 号 4 楼" }}
        items={[BOUQUET, CAKE]}
        fees={[
          { label: "商品总价", amount: 426 },
          { label: "同城配送费", amount: 0 },
          { label: "门店满减", amount: 30, isDiscount: true },
        ]}
        total={396}
        logistics={[
          { id: "l3", time: new Date("2026-11-12T13:50:00+08:00"), title: "骑手距收货地址约 1.2 公里" },
          { id: "l2", time: new Date("2026-11-12T13:20:00+08:00"), title: "冷链专送员已从门店取件" },
          { id: "l1", time: new Date("2026-11-12T12:45:00+08:00"), title: "花束与现烤蛋糕备货完成", tone: "success" },
        ]}
        afterSales={{ steps: [{ label: "提交申请" }, { label: "门店核实" }, { label: "补发处理" }, { label: "处理完成" }], current: 1 }}
        info={[
          { label: "订单号", value: "20261112-0391" },
          { label: "下单时间", value: "2026-11-12 11:18" },
          { label: "支付方式", value: "在线支付" },
        ]}
        actions={<><Button variant="secondary">申请售后</Button><Button>确认收货</Button></>}
      />
    </div>
  );
}
