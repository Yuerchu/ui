"use client";

import type { ReactNode } from "react";
import { useId } from "react";
import { useNumberFormatter } from "react-aria";
import { useStrings } from "../../lib/i18n";
import { ArrowUpRightIcon, DownloadIcon } from "../../lib/icons";
import { Button } from "../button/button";
import { CopyButton } from "../copy-button/copy-button";
import { downloadBoxStrings } from "./download-box.strings";
import "./download-box.css";

/**
 * 展示文件元信息、多个下载渠道入口、可复制提取码与当日剩余下载次数的资源下载区块。
 *
 * @packageDocumentation
 * @category 展示
 * @status 实验中
 */

export interface DownloadSource {
  /** 下载源唯一标识。 */
  id: string;
  /** 下载源名称，同时作为按钮文字，例如“官网直连”“华东镜像”。 */
  label: string;
  /** 下载链接地址。 */
  href: string;
  /** 提取码；传入后会在下载按钮旁展示并附带复制按钮。 */
  code?: string;
  /** 按钮下方的补充说明，例如“国内较快”“需要登录企业账号”。 */
  note?: string;
}

export interface DownloadBoxProps {
  /** 下载源列表，按推荐顺序排列；第一项渲染为主按钮，其余为次按钮。 */
  sources: readonly DownloadSource[];
  /** 资源元信息，例如文件大小、版本号或更新时间。 */
  meta?: readonly { label: string; value: ReactNode }[];
  /** 当日剩余下载次数；为 0 时禁用下载按钮并展示提示原因。 */
  remaining?: number;
  /** 在线演示页面地址。 */
  demoHref?: string;
  /** 点击下载链接时的回调，可用于统计或扣减次数。 */
  onDownload?: (source: DownloadSource) => void;
  /** 区块标题。 @default "资源下载"（英文界面 "Downloads"） */
  heading?: ReactNode;
  /**
   * 标题级别。
   * @default 3
   */
  headingLevel?: 2 | 3 | 4;
  /** 底部补充说明，例如“解压密码见压缩包注释”。 */
  footer?: ReactNode;
  /** 自定义根元素类名。 */
  className?: string;
}

/**
 * 资源下载区块。外层为以标题命名的 `<section>` 区域，下载源渲染为链接列表并在提取码旁提供复制按钮；
 * 当下载次数用尽时，链接将禁用并通过 `aria-describedby` 关联提示原因。
 */
export function DownloadBox({ sources, meta, remaining, demoHref, onDownload, heading, headingLevel = 3, footer, className }: DownloadBoxProps) {
  const t = useStrings(downloadBoxStrings);
  const format = useNumberFormatter();
  const headingId = useId();
  const quotaId = useId();
  const Heading = `h${headingLevel}` as const;
  const exhausted = remaining !== undefined && remaining <= 0;
  return (
    <section aria-labelledby={headingId} className={className ? `ui-download-box ${className}` : "ui-download-box"}>
      <Heading id={headingId} className="ui-download-box__heading">
        {heading ?? t.heading}
      </Heading>
      {meta?.length ? (
        <dl className="ui-download-box__meta">
          {meta.map((item) => (
            <div key={item.label} className="ui-download-box__meta-item">
              <dt>{item.label}</dt>
              <dd>{item.value}</dd>
            </div>
          ))}
        </dl>
      ) : null}
      {remaining !== undefined ? (
        <p id={quotaId} className="ui-download-box__quota" data-exhausted={exhausted || undefined}>
          {exhausted ? t.exhausted : t.remaining({ count: format.format(remaining) })}
        </p>
      ) : null}
      <ul aria-label={t.sources} className="ui-download-box__sources">
        {sources.map((source, index) => (
          <li key={source.id} className="ui-download-box__source">
            <Button
              href={source.href}
              variant={index === 0 ? "primary" : "secondary"}
              icon={<DownloadIcon />}
              isDisabled={exhausted}
              aria-describedby={exhausted ? quotaId : undefined}
              onPress={() => onDownload?.(source)}
            >
              {source.label}
            </Button>
            {source.code ? (
              <span className="ui-download-box__code">
                {t.code}
                <code>{source.code}</code>
                <CopyButton value={source.code} iconOnly variant="ghost" label={t.copyCode({ source: source.label })} copiedMessage={t.codeCopied} />
              </span>
            ) : null}
            {source.note ? <span className="ui-download-box__note">{source.note}</span> : null}
          </li>
        ))}
      </ul>
      {demoHref || footer ? (
        <div className="ui-download-box__footer">
          {demoHref ? (
            <Button href={demoHref} variant="ghost" size="sm" iconRight={<ArrowUpRightIcon />}>
              {t.demo}
            </Button>
          ) : null}
          {footer ? <span className="ui-download-box__note">{footer}</span> : null}
        </div>
      ) : null}
    </section>
  );
}
