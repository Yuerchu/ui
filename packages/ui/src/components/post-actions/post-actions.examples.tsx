"use client";

import { useState } from "react";
import { Button } from "../button/button";
import { PostActions } from "./post-actions";

const URL = "https://example.com/posts/gongga-ridge-trail";
const share = (base: string) => `${base}${encodeURIComponent(URL)}`;

/**
 * 完整文章操作栏：包含点赞、收藏（模拟保存失败后自动回滚并播报）、双渠道打赏弹窗与分享弹窗。
 */
export function Basic() {
  const [poster, setPoster] = useState(false);
  return (
    <PostActions
      size="md"
      like={{ defaultCount: 864 }}
      favorite={{ defaultCount: 129, onCommit: async () => { await new Promise((r) => setTimeout(r, 600)); return false; } }}
      tip={{
        description: "如果这篇路书对你有帮助，欢迎赞赏支持作者继续实地踩线。",
        methods: [
          { id: "wechat", label: "微信", value: "https://example.com/pay/wechat/shenyechuan" },
          { id: "alipay", label: "支付宝", value: "https://example.com/pay/alipay/shenyechuan" },
        ],
      }}
      share={{
        url: URL,
        platforms: [
          { label: "微博", href: share("https://example.com/share/weibo?url=") },
          { label: "QQ 空间", href: share("https://example.com/share/qzone?url=") },
          { label: "豆瓣", href: share("https://example.com/share/douban?url=") },
          { label: "邮件", href: `mailto:?body=${encodeURIComponent(URL)}` },
        ],
        poster: (
          <Button variant="ghost" size="sm" onPress={() => setPoster(true)}>
            {poster ? "海报已生成（示例）" : "生成分享海报"}
          </Button>
        ),
      }}
    />
  );
}

/**
 * 紧凑尺寸：通过 `size="sm"` 仅保留点赞与收藏，并在末尾追加自定义操作按钮，适用于信息流卡片下方。
 */
export function Compact() {
  return (
    <PostActions size="sm" like={{ defaultSelected: true, defaultCount: 42 }} favorite={{}}>
      <Button variant="ghost" size="sm">举报</Button>
    </PostActions>
  );
}
