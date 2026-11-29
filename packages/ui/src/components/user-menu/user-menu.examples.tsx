"use client";

import { useState } from "react";
import { useNumberFormatter } from "react-aria";
import { Button } from "../button/button";
import { Link } from "../link/link";
import { SiteHeader, SiteNavLink } from "../site-header/site-header";
import { BellIcon, ClockIcon, DownloadIcon, ShieldCheckIcon } from "../../lib/icons";
import { UserMenu } from "./user-menu";

const SHORTCUTS = [
  { label: "待检标本", href: "#specimens", icon: <ClockIcon /> },
  { label: "质控记录", href: "#qc-logs", icon: <DownloadIcon /> },
  { label: "危急值", href: "#critical", icon: <BellIcon /> },
  { label: "账号安全", href: "#security", icon: <ShieldCheckIcon /> },
];

/**
 * 嵌入检验工作台顶栏右侧的用户菜单，支持悬停、点击头像或键盘触发展开，以及值班签到与退出登录后切换登录按钮。
 */
export function InHeader() {
  const [signedIn, setSignedIn] = useState(true);
  const [checkedIn, setCheckedIn] = useState(false);
  const [points, setPoints] = useState(2340);
  const number = useNumberFormatter();
  return (
    <div style={{ width: "100%", minHeight: "26rem" }}>
      <SiteHeader
        brand={
          <Link variant="standalone" href="#">
            <strong>仁和检验工作台</strong>
          </Link>
        }
        actions={
          <UserMenu
            user={signedIn ? { name: "陈志远", description: "临检主管技师 · 工号 0418" } : null}
            signIn={
              <Button size="sm" onPress={() => setSignedIn(true)}>
                登录
              </Button>
            }
            stats={[
              { label: "待复核", value: "12 份" },
              { label: "质控积分", value: number.format(points) },
              { label: "在控率", value: "99.4%" },
            ]}
            action={
              <Button
                size="sm"
                variant={checkedIn ? "ghost" : "secondary"}
                isDisabled={checkedIn}
                onPress={() => {
                  setCheckedIn(true);
                  setPoints((p) => p + 10);
                }}
              >
                {checkedIn ? "已签到" : "值班签到"}
              </Button>
            }
            shortcuts={SHORTCUTS}
            footer={
              <Button size="sm" variant="ghost" onPress={() => setSignedIn(false)}>
                退出登录
              </Button>
            }
          />
        }
      >
        <SiteNavLink href="#flow">标本流转</SiteNavLink>
        <SiteNavLink href="#eqa">室间质控</SiteNavLink>
      </SiteHeader>
    </div>
  );
}
