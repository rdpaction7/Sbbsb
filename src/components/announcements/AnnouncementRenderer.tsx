import React, { Suspense, lazy } from 'react';
import type { AppPage } from '@/src/components/layout/TopNav';
import { MarkdownAnnouncement } from '@/src/components/announcements/MarkdownAnnouncement';
import { resolveBroadcastMarkdown } from '@/src/lib/announcementMarkdown';
import type { PlatformBroadcast } from '@/src/types';

const LazySmlRenderer = lazy(() =>
  import('@/src/sml/renderer').then((m) => ({ default: m.SmlRenderer }))
);

interface AnnouncementRendererProps {
  broadcast: PlatformBroadcast;
  variant: 'banner' | 'popup';
  onNavigate?: (page: AppPage) => void;
  onActionComplete?: () => void;
  viewerIsSignedIn?: boolean;
  viewerIsAdmin?: boolean;
}

export function AnnouncementRenderer({
  broadcast,
  variant,
  onNavigate,
  onActionComplete,
  viewerIsSignedIn,
  viewerIsAdmin,
}: AnnouncementRendererProps) {
  // Legacy SML fallback loaded lazily only if a historical SML announcement doc still exists
  if (broadcast.format === 'sml' && broadcast.smlSource?.trim()) {
    return (
      <div className={variant === 'banner' ? 'flex flex-wrap items-center gap-2' : 'mt-3 w-full'}>
        {broadcast.title && variant === 'banner' && (
          <span className="text-xs font-semibold text-[#8C6239]">{broadcast.title}:</span>
        )}
        <Suspense
          fallback={
            <span className="text-xs text-[#5E5044]">{broadcast.message || broadcast.title}</span>
          }
        >
          <LazySmlRenderer
            source={broadcast.smlSource}
            variant={variant}
            fallbackText={broadcast.message}
            onNavigate={onNavigate}
            onActionComplete={onActionComplete}
            viewerIsSignedIn={viewerIsSignedIn}
            viewerIsAdmin={viewerIsAdmin}
          />
        </Suspense>
      </div>
    );
  }

  if (broadcast.format === 'markdown') {
    const markdown = resolveBroadcastMarkdown(broadcast);
    if (variant === 'banner') {
      return (
        <div className="min-w-0 flex-1 text-xs leading-relaxed">
          {broadcast.title && (
            <span className="mr-1.5 font-semibold text-[#8C6239]">{broadcast.title}:</span>
          )}
          <MarkdownAnnouncement
            markdown={markdown}
            variant="banner"
            onNavigate={onNavigate}
            onActionComplete={onActionComplete}
          />
        </div>
      );
    }

    return (
      <MarkdownAnnouncement
        markdown={markdown}
        variant="popup"
        onNavigate={onNavigate}
        onActionComplete={onActionComplete}
      />
    );
  }

  if (variant === 'banner') {
    return (
      <div className="min-w-0 flex-1 text-xs leading-relaxed">
        {broadcast.title && (
          <span className="mr-1.5 font-semibold text-[#8C6239]">{broadcast.title}:</span>
        )}
        <span className="break-words text-[#231B15]">{broadcast.message}</span>
      </div>
    );
  }

  return (
    <p className="mt-3 whitespace-pre-line break-words text-sm leading-relaxed text-[#5E5044]">
      {broadcast.message}
    </p>
  );
}
