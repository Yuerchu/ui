"use client";

import { useEffect, useRef, useState } from "react";
import { Avatar } from "../avatar/avatar";
import { Badge } from "../badge/badge";
import { Button } from "../button/button";
import { Link } from "../link/link";
import { Skeleton } from "../skeleton/skeleton";
import { Reveal } from "./reveal";
import { Grid } from "../grid/grid";

/** 模拟一次请求：latency 毫秒后拿到数据 */
function useFakeLoad(initialLatency: number) {
  const [isLoading, setLoading] = useState(true);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const load = (latency: number) => {
    clearTimeout(timer.current);
    setLoading(true);
    timer.current = setTimeout(() => setLoading(false), latency);
  };
  useEffect(() => {
    timer.current = setTimeout(() => setLoading(false), initialLatency);
    return () => clearTimeout(timer.current);
  }, [initialLatency]);
  return { isLoading, load };
}

const row = { display: "flex", alignItems: "center", gap: "var(--space-2)", paddingBlock: "var(--space-1)" } as const;
const stack = { display: "grid", gap: "var(--space-3)" } as const;

const MEMBERS = [
  { name: "陈志远", role: "华东干线调度" },
  { name: "许嘉敏", role: "华南干线调度" },
  { name: "高文博", role: "运力统筹" },
];

/**
 * 慢请求会先淡入占位骨架再平滑切换至真实内容，而 200ms 内返回的快请求会跳过占位直接呈现结果。
 * 标题和操作按钮这类已就绪元素保留在 Reveal 外侧正常渲染。
 */
export function SlowAndFast() {
  const { isLoading, load } = useFakeLoad(1200);
  return (
    <section aria-labelledby="reveal-members" style={stack}>
      <h3 id="reveal-members">干线调度值班人员</h3>
      <div style={row}>
        <Button variant="secondary" size="sm" onPress={() => load(1200)}>
          慢速重新加载
        </Button>
        <Button variant="secondary" size="sm" onPress={() => load(80)}>
          快速重新加载
        </Button>
      </div>
      <Reveal
        isLoading={isLoading}
        loadingLabel="正在加载值班人员"
        loadedLabel="值班人员已加载"
        fallback={MEMBERS.map((m) => (
          <div key={m.name} style={row}>
            <Skeleton shape="circle" width={32} />
            <Skeleton width={120} />
          </div>
        ))}
      >
        {MEMBERS.map((m) => (
          <div key={m.name} style={row}>
            <Avatar name={m.name} />
            <span>
              {m.name} · {m.role}
            </span>
          </div>
        ))}
      </Reveal>
    </section>
  );
}

/**
 * 当列表摘要已知正文字数（例如“约 600 字”）时，可据此估算骨架行数，使切换前后的版面高度更接近。
 */
export function SizedFromKnownInfo() {
  const { isLoading, load } = useFakeLoad(1500);
  const chars = 600;
  // 一行约 32 个字
  const lines = Math.ceil(chars / 32);
  return (
    <article aria-labelledby="reveal-post" style={stack}>
      <h3 id="reveal-post">年度运营周报：华东干线准点率复盘</h3>
      <div style={row}>
        <Button variant="secondary" size="sm" onPress={() => load(1500)}>
          重新加载
        </Button>
      </div>
      <Reveal isLoading={isLoading} loadingLabel="正在加载周报正文" fallback={<Skeleton lines={lines} />}>
        <p>
          {"本周华东干线夜间发车班次共完成 418 趟，整体准点交付率稳定在 98.4%，其中沪宁线与杭甬线受凌晨雾情影响出现短时缓行，调度中心已提前启用的备选接驳通道有效压缩了中转积压。".repeat(8)}
        </p>
      </Reveal>
    </article>
  );
}

type Member = { name: string; role: string; email: string };

const SAMPLE_MEMBERS: Member[] = Array.from({ length: 3 }, () => ({ name: "待核验成员", role: "审核员", email: "review@yuerchu.cn" }));

/** 真实内容与测量示例共用同一列表项组件，保证骨架与实际元素对齐 */
function MemberRows({ members }: { members: Member[] }) {
  return members.map((m, i) => (
    <div key={i} style={{ ...row, justifyContent: "space-between" }}>
      <div style={row}>
        <Avatar name={m.name} />
        <Grid>
          <span>{m.name}</span>
          <Link href={`mailto:${m.email}`}>{m.email}</Link>
        </Grid>
        <Badge size="sm">{m.role}</Badge>
      </div>
      <Button variant="ghost" size="sm">
        管理
      </Button>
    </div>
  ));
}

/**
 * 传入 `sample` 从真实组件结构中自动量出骨架，并配合 `id` 在再次加载时沿用已渲染过的 4 行布局。
 */
export function MeasuredFromSample() {
  const { isLoading, load } = useFakeLoad(1200);
  const members: Member[] = [
    { name: "周明轩", role: "主审", email: "zhoumx@yuerchu.cn" },
    { name: "沈若兰", role: "复核", email: "shenrl@yuerchu.cn" },
    { name: "韩立新", role: "复核", email: "hanlx@yuerchu.cn" },
    { name: "梁思琪", role: "归档", email: "liangsq@yuerchu.cn" },
  ];
  return (
    // 占满宽度，使自适应宽度的容器能够参考示例文本尺寸
    <section aria-labelledby="reveal-sample" style={{ ...stack, inlineSize: "100%" }}>
      <h3 id="reveal-sample">运营周报审核人</h3>
      <div style={row}>
        <Button variant="secondary" size="sm" onPress={() => load(1200)}>
          重新加载
        </Button>
      </div>
      <Reveal isLoading={isLoading} loadingLabel="正在加载审核人员" id="reveal-example-members" sample={<MemberRows members={SAMPLE_MEMBERS} />}>
        <MemberRows members={members} />
      </Reveal>
    </section>
  );
}
