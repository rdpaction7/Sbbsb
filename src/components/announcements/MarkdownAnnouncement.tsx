import React from 'react';
import type { AppPage } from '@/src/components/layout/TopNav';
import {
  parseInlineMarkdown,
  parseMarkdownBlocks,
  type MarkdownInlineToken,
} from '@/src/lib/announcementMarkdown';

interface MarkdownAnnouncementProps {
  markdown: string;
  variant: 'banner' | 'popup';
  onNavigate?: (page: AppPage) => void;
  onActionComplete?: () => void;
}

function renderInlineTokens(
  tokens: MarkdownInlineToken[],
  keyPrefix: string,
  onNavigate?: (page: AppPage) => void,
  onActionComplete?: () => void
): React.ReactNode[] {
  return tokens.map((token, idx) => {
    const key = `${keyPrefix}-${idx}`;
    switch (token.type) {
      case 'text':
        return <React.Fragment key={key}>{token.text}</React.Fragment>;
      case 'bold':
        return (
          <strong key={key} className="font-semibold text-[#231B15]">
            {renderInlineTokens(token.children, key, onNavigate, onActionComplete)}
          </strong>
        );
      case 'italic':
        return (
          <em key={key} className="italic">
            {renderInlineTokens(token.children, key, onNavigate, onActionComplete)}
          </em>
        );
      case 'strike':
        return (
          <del key={key} className="opacity-75">
            {renderInlineTokens(token.children, key, onNavigate, onActionComplete)}
          </del>
        );
      case 'code':
        return (
          <code
            key={key}
            className="font-mono-tabular rounded border border-[#E2D8C8] bg-[#F3EDE2] px-1.5 py-0.5 text-[0.9em] text-[#231B15]"
          >
            {token.text}
          </code>
        );
      case 'link': {
        const btnClass =
          'inline-flex items-center justify-center rounded-md bg-[#8C6239] px-2.5 py-0.5 text-[11px] font-medium text-[#FAF7F2] no-underline transition-colors hover:bg-[#75502C] mx-0.5 align-baseline';
        if (token.resolved.kind === 'route') {
          const targetPage = token.resolved.page;
          return (
            <button
              key={key}
              type="button"
              onClick={() => {
                onNavigate?.(targetPage);
                onActionComplete?.();
              }}
              className={btnClass}
            >
              {token.label}
            </button>
          );
        }
        if (token.resolved.kind === 'external') {
          return (
            <a
              key={key}
              href={token.resolved.href}
              target="_blank"
              rel="noopener noreferrer"
              className={btnClass}
            >
              {token.label}
            </a>
          );
        }
        return <React.Fragment key={key}>{token.label}</React.Fragment>;
      }
      default:
        return null;
    }
  });
}

export function MarkdownAnnouncement({
  markdown,
  variant,
  onNavigate,
  onActionComplete,
}: MarkdownAnnouncementProps) {
  const source = (markdown || '').trim();
  if (!source) return null;

  if (variant === 'banner') {
    const singleLine = source
      .split(/\r?\n/)
      .map((line) => line.replace(/^#{1,3}\s+/, '').replace(/^>\s?/, '').replace(/^[-*]\s+/, '').trim())
      .filter(Boolean)
      .join(' · ');

    const tokens = parseInlineMarkdown(singleLine);
    return (
      <span className="break-words text-xs leading-relaxed text-[#231B15]">
        {renderInlineTokens(tokens, 'banner', onNavigate, onActionComplete)}
      </span>
    );
  }

  const blocks = parseMarkdownBlocks(source);
  return (
    <div className="mt-3 space-y-2.5 text-left text-sm leading-relaxed text-[#5E5044]">
      {blocks.map((block, bIdx) => {
        const key = `md-block-${bIdx}`;
        switch (block.type) {
          case 'heading': {
            const cls =
              block.level === 1
                ? 'font-serif-display text-lg font-semibold text-[#231B15]'
                : block.level === 2
                ? 'font-serif-display text-base font-semibold text-[#231B15]'
                : 'text-sm font-semibold text-[#231B15]';
            return (
              <h3 key={key} className={cls}>
                {renderInlineTokens(block.tokens, key, onNavigate, onActionComplete)}
              </h3>
            );
          }
          case 'paragraph':
            return (
              <p key={key} className="break-words">
                {renderInlineTokens(block.tokens, key, onNavigate, onActionComplete)}
              </p>
            );
          case 'ul':
            return (
              <ul key={key} className="list-disc space-y-1 pl-5 text-[#5E5044]">
                {block.items.map((itemTokens, iIdx) => (
                  <li key={`${key}-li-${iIdx}`} className="break-words">
                    {renderInlineTokens(itemTokens, `${key}-li-${iIdx}`, onNavigate, onActionComplete)}
                  </li>
                ))}
              </ul>
            );
          case 'ol':
            return (
              <ol key={key} className="list-decimal space-y-1 pl-5 text-[#5E5044]">
                {block.items.map((itemTokens, iIdx) => (
                  <li key={`${key}-li-${iIdx}`} className="break-words">
                    {renderInlineTokens(itemTokens, `${key}-li-${iIdx}`, onNavigate, onActionComplete)}
                  </li>
                ))}
              </ol>
            );
          case 'blockquote':
            return (
              <blockquote
                key={key}
                className="space-y-1 rounded-r-lg border-l-3 border-[#8C6239] bg-[#F3EDE2]/65 px-3 py-2 text-xs text-[#231B15]"
              >
                {block.lines.map((lineTokens, lIdx) => (
                  <p key={`${key}-q-${lIdx}`} className="break-words">
                    {renderInlineTokens(lineTokens, `${key}-q-${lIdx}`, onNavigate, onActionComplete)}
                  </p>
                ))}
              </blockquote>
            );
          case 'codeblock':
            return (
              <pre
                key={key}
                className="font-mono-tabular overflow-x-auto rounded-lg border border-[#E2D8C8] bg-[#FAF7F2] p-3 text-xs text-[#231B15]"
              >
                <code>{block.code}</code>
              </pre>
            );
          case 'hr':
            return <hr key={key} className="border-[#E2D8C8]" />;
          default:
            return null;
        }
      })}
    </div>
  );
}
