import React, { useEffect, useRef, useState } from 'react';
import {
  Bold,
  Bookmark,
  CheckCircle2,
  Code2,
  Eye,
  Heading3,
  Italic,
  Link2,
  List,
  Megaphone,
  Pin,
  Quote,
  Save,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { useAuth } from '@/src/contexts/AuthContext';
import { useToast } from '@/src/components/ui/Toast';
import { MarkdownAnnouncement } from '@/src/components/announcements/MarkdownAnnouncement';
import {
  MARKDOWN_ANNOUNCEMENT_MAX_LENGTH,
  MARKDOWN_ANNOUNCEMENT_TEMPLATES,
  resolveBroadcastMarkdown,
} from '@/src/lib/announcementMarkdown';
import {
  clearBroadcastSlot,
  deleteAnnouncementDraft,
  listAnnouncementDrafts,
  publishRichBroadcast,
  saveAnnouncementDraft,
} from '@/src/services/firestoreService';
import type {
  AnnouncementDraft,
  BroadcastAudience,
  BroadcastFormat,
  BroadcastMode,
  PlatformBroadcast,
} from '@/src/types';

interface AnnouncementStudioProps {
  broadcastSlots: {
    header: PlatformBroadcast | null;
    popup: PlatformBroadcast | null;
  };
  onRunCommand: (cmd: string) => Promise<void>;
  runningCmd: boolean;
  onRefreshAudit?: () => void;
}

export function AnnouncementStudio({
  broadcastSlots,
  onRunCommand,
  runningCmd,
  onRefreshAudit,
}: AnnouncementStudioProps) {
  const { user } = useAuth();
  const { showToast } = useToast();
  const markdownRef = useRef<HTMLTextAreaElement | null>(null);

  const defaultTpl = MARKDOWN_ANNOUNCEMENT_TEMPLATES[0];

  const [slot, setSlot] = useState<BroadcastMode | 'both'>('header');
  const [format, setFormat] = useState<BroadcastFormat>('markdown');
  const [title, setTitle] = useState(defaultTpl.title);
  const [markdownText, setMarkdownText] = useState(defaultTpl.markdown);
  const [plainMessage, setPlainMessage] = useState('');

  const [audience, setAudience] = useState<BroadcastAudience>('all');
  const [pinned, setPinned] = useState(false);
  const [expiresAt, setExpiresAt] = useState('');
  const [previewVariant, setPreviewVariant] = useState<'banner' | 'popup'>('banner');
  const [publishing, setPublishing] = useState(false);

  const [drafts, setDrafts] = useState<AnnouncementDraft[]>([]);
  const [activeDraftId, setActiveDraftId] = useState<string | undefined>(undefined);
  const [savingDraft, setSavingDraft] = useState(false);

  useEffect(() => {
    if (!user?.emailVerified) return;
    listAnnouncementDrafts()
      .then(setDrafts)
      .catch(() => {
        // Admin drafts load silently if verified
      });
  }, [user?.uid, user?.emailVerified]);

  const handleApplyTemplate = (tplId: string) => {
    const tpl = MARKDOWN_ANNOUNCEMENT_TEMPLATES.find((t) => t.id === tplId);
    if (!tpl) return;
    setFormat('markdown');
    setTitle(tpl.title);
    setMarkdownText(tpl.markdown);
    if (tpl.slotHint !== 'both') {
      setSlot(tpl.slotHint);
      setPreviewVariant(tpl.slotHint === 'header' ? 'banner' : 'popup');
    }
  };

  const handleLoadActiveSlot = (which: BroadcastMode) => {
    const active = broadcastSlots[which];
    if (!active) return;
    setSlot(which);
    setPreviewVariant(which === 'header' ? 'banner' : 'popup');
    setTitle(active.title || '');
    setAudience(active.audience || 'all');
    setPinned(Boolean(active.pinned));
    setExpiresAt(active.expiresAt || '');

    if (active.format === 'markdown') {
      setFormat('markdown');
      setMarkdownText(resolveBroadcastMarkdown(active));
    } else {
      setFormat('text');
      setPlainMessage(active.message || '');
    }
    showToast(`Loaded active ${which} announcement into studio.`, 'info');
  };

  const insertMarkdownSnippet = (before: string, after = '', fallback = 'text') => {
    const el = markdownRef.current;
    if (!el) {
      setMarkdownText((prev) => `${prev}${prev && !prev.endsWith('\n') ? '\n' : ''}${before}${fallback}${after}`);
      return;
    }
    const start = el.selectionStart ?? markdownText.length;
    const end = el.selectionEnd ?? markdownText.length;
    const selected = markdownText.slice(start, end) || fallback;
    const next = `${markdownText.slice(0, start)}${before}${selected}${after}${markdownText.slice(end)}`.slice(
      0,
      MARKDOWN_ANNOUNCEMENT_MAX_LENGTH
    );
    setMarkdownText(next);
    requestAnimationFrame(() => {
      el.focus();
      const cursorStart = start + before.length;
      el.setSelectionRange(cursorStart, cursorStart + selected.length);
    });
  };

  const handlePublish = async () => {
    if (!user) return;
    const activeBody = format === 'text' ? plainMessage.trim() : markdownText.trim();
    if (!activeBody) {
      showToast(
        format === 'text'
          ? 'Enter an announcement message first.'
          : 'Enter Markdown announcement content first.',
        'error'
      );
      return;
    }

    setPublishing(true);
    try {
      await publishRichBroadcast({
        actorUid: user.uid,
        actorEmail: user.email || 'admin@skillswap',
        slot,
        format: format === 'text' ? 'text' : 'markdown',
        title: title.trim(),
        message: activeBody,
        smlSource: '',
        audience,
        pinned,
        expiresAt: expiresAt.trim(),
      });
      showToast(
        `Published ${format === 'text' ? 'text' : 'Markdown'} announcement to ${slot}.`,
        'success'
      );
      onRefreshAudit?.();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to publish announcement.', 'error');
    } finally {
      setPublishing(false);
    }
  };

  const handleTurnOffAll = async () => {
    if (!user) return;
    setPublishing(true);
    try {
      await clearBroadcastSlot({
        actorUid: user.uid,
        actorEmail: user.email || 'admin@skillswap',
        slot: 'both',
      });
      showToast('Turned off header & popup broadcasts.', 'success');
      onRefreshAudit?.();
    } catch {
      await onRunCommand('/broadcast off all');
    } finally {
      setPublishing(false);
    }
  };

  const handleSaveDraft = async () => {
    if (!user) return;
    setSavingDraft(true);
    try {
      const body = format === 'text' ? plainMessage.trim() : markdownText;
      const saved = await saveAnnouncementDraft({
        id: activeDraftId,
        actorUid: user.uid,
        actorEmail: user.email || 'admin@skillswap',
        title: title.trim() || 'Untitled Announcement',
        message: body,
        format: format === 'text' ? 'text' : 'markdown',
        smlSource: '',
        slot,
        audience,
        pinned,
        expiresAt: expiresAt.trim(),
        status: 'draft',
      });
      setActiveDraftId(saved.id);
      const updated = await listAnnouncementDrafts();
      setDrafts(updated);
      showToast(`Saved draft "${saved.title}".`, 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to save draft.', 'error');
    } finally {
      setSavingDraft(false);
    }
  };

  const handleLoadDraft = (d: AnnouncementDraft) => {
    setActiveDraftId(d.id);
    setTitle(d.title);
    if (d.format === 'text') {
      setFormat('text');
      setPlainMessage(d.message);
    } else {
      setFormat('markdown');
      setMarkdownText(resolveBroadcastMarkdown(d));
    }
    setSlot(d.slot);
    setAudience(d.audience);
    setPinned(Boolean(d.pinned));
    setExpiresAt(d.expiresAt || '');
    setPreviewVariant(d.slot === 'header' ? 'banner' : 'popup');
    showToast(`Loaded draft "${d.title}".`, 'info');
  };

  const handleDeleteDraft = async (draftId: string) => {
    try {
      await deleteAnnouncementDraft(draftId);
      setDrafts((prev) => prev.filter((d) => d.id !== draftId));
      if (activeDraftId === draftId) setActiveDraftId(undefined);
      showToast('Deleted announcement draft.', 'info');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not delete draft.', 'error');
    }
  };

  const slotBadgeText = (item: PlatformBroadcast | null) => {
    if (!item?.active) return 'OFF';
    if (item.format === 'markdown') return 'ON (Markdown)';
    if (item.format === 'sml') return 'ON (Legacy SML)';
    return 'ON (Text)';
  };

  return (
    <div className="w-full min-w-0 rounded-2xl border border-[#E2D8C8] bg-[#FFFDF9] p-4 sm:p-5">
      {/* Studio Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2D8C8]/80 pb-3">
        <div className="flex min-w-0 items-center gap-2 text-sm font-semibold text-[#231B15]">
          <Megaphone className="h-4 w-4 shrink-0 text-[#8C6239]" />
          <span className="truncate">Announcement Studio (Markdown)</span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
          <button
            type="button"
            onClick={() => handleLoadActiveSlot('header')}
            className={`rounded-md border px-2 py-0.5 font-medium transition-colors ${
              broadcastSlots.header?.active
                ? 'border-[#4E5D42]/40 bg-[#F2F5EE] text-[#324028]'
                : 'border-[#E2D8C8] bg-[#F3EDE2] text-[#847566]'
            }`}
          >
            1. Header: {slotBadgeText(broadcastSlots.header)}
          </button>
          <button
            type="button"
            onClick={() => handleLoadActiveSlot('popup')}
            className={`rounded-md border px-2 py-0.5 font-medium transition-colors ${
              broadcastSlots.popup?.active
                ? 'border-[#4E5D42]/40 bg-[#F2F5EE] text-[#324028]'
                : 'border-[#E2D8C8] bg-[#F3EDE2] text-[#847566]'
            }`}
          >
            2. Popup: {slotBadgeText(broadcastSlots.popup)}
          </button>
        </div>
      </div>

      <div className="mt-3.5 space-y-3.5">
        {/* Slot + Format Switchers */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="grid min-w-[240px] flex-1 grid-cols-3 gap-1.5">
            {(
              [
                { id: 'header', label: '1. Header Box' },
                { id: 'popup', label: '2. Popup Modal' },
                { id: 'both', label: 'Both Slots' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  setSlot(opt.id);
                  if (opt.id === 'header') setPreviewVariant('banner');
                  if (opt.id === 'popup') setPreviewVariant('popup');
                }}
                className={`rounded-lg border px-2.5 py-2 text-[11px] font-medium transition-colors whitespace-nowrap ${
                  slot === opt.id
                    ? 'border-[#231B15] bg-[#231B15] text-white'
                    : 'border-[#E2D8C8] bg-[#FAF7F2] text-[#5E5044] hover:text-[#231B15]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <div className="flex shrink-0 items-center gap-1 rounded-lg bg-[#F3EDE2] p-1">
            <button
              type="button"
              onClick={() => setFormat('markdown')}
              className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors whitespace-nowrap ${
                format !== 'text' ? 'bg-[#FFFDF9] text-[#231B15] shadow-xs' : 'text-[#5E5044] hover:text-[#231B15]'
              }`}
            >
              Markdown
            </button>
            <button
              type="button"
              onClick={() => setFormat('text')}
              className={`rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors whitespace-nowrap ${
                format === 'text' ? 'bg-[#FFFDF9] text-[#231B15] shadow-xs' : 'text-[#5E5044] hover:text-[#231B15]'
              }`}
            >
              Plain Text
            </button>
          </div>
        </div>

        {/* Title + Audience + Expiry */}
        <div className="grid min-w-0 gap-2 sm:grid-cols-12">
          <div className="sm:col-span-5">
            <label className="block text-[11px] font-medium text-[#5E5044]">Announcement Title</label>
            <input
              type="text"
              maxLength={120}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Title (shown in banner / popup)"
              className="mt-1 w-full min-w-0 rounded-lg border border-[#E2D8C8] bg-[#FAF7F2] px-3 py-1.5 text-xs text-[#231B15] focus:border-[#8C6239] focus:outline-none"
            />
          </div>

          <div className="sm:col-span-3">
            <label className="block text-[11px] font-medium text-[#5E5044]">Audience</label>
            <select
              aria-label="Target audience"
              value={audience}
              onChange={(e) => setAudience(e.target.value as BroadcastAudience)}
              className="mt-1 w-full min-w-0 rounded-lg border border-[#E2D8C8] bg-[#FAF7F2] px-2.5 py-1.5 text-xs text-[#231B15] focus:border-[#8C6239] focus:outline-none"
            >
              <option value="all">All Visitors</option>
              <option value="members">Signed-In Members</option>
              <option value="guests">Guests Only</option>
              <option value="admins">Admins &amp; Owner</option>
            </select>
          </div>

          <div className="sm:col-span-4">
            <label className="block text-[11px] font-medium text-[#5E5044]">Expires At (Optional)</label>
            <input
              type="datetime-local"
              value={expiresAt}
              onChange={(e) => setExpiresAt(e.target.value)}
              className="font-mono-tabular mt-1 w-full min-w-0 rounded-lg border border-[#E2D8C8] bg-[#FAF7F2] px-2.5 py-1.5 text-xs text-[#231B15] focus:border-[#8C6239] focus:outline-none"
            />
          </div>
        </div>

        {format === 'text' ? (
          <div>
            <div className="flex items-center justify-between">
              <label className="block text-[11px] font-medium text-[#5E5044]">
                Plain-Text Announcement Message
              </label>
              <span className="font-mono-tabular text-[11px] text-[#847566]">
                {plainMessage.length.toLocaleString()} / {MARKDOWN_ANNOUNCEMENT_MAX_LENGTH.toLocaleString()}
              </span>
            </div>
            <textarea
              rows={4}
              maxLength={MARKDOWN_ANNOUNCEMENT_MAX_LENGTH}
              value={plainMessage}
              onChange={(e) => setPlainMessage(e.target.value)}
              placeholder="Announcement message shown to visitors..."
              className="mt-1 w-full min-w-0 rounded-xl border border-[#E2D8C8] bg-[#FAF7F2] px-3 py-2 text-xs text-[#231B15] focus:border-[#8C6239] focus:outline-none"
            />
          </div>
        ) : (
          <div className="space-y-3">
            {/* ABOVE: Live Markdown Preview */}
            <div className="min-w-0 rounded-xl border border-[#E2D8C8] bg-[#FAF7F2] p-3">
              <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-[#231B15]">
                  <Eye className="h-3.5 w-3.5 text-[#8C6239]" />
                  <span>Live Preview</span>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <select
                    aria-label="Load starter Markdown template"
                    defaultValue=""
                    onChange={(e) => {
                      if (e.target.value) {
                        handleApplyTemplate(e.target.value);
                        e.target.value = '';
                      }
                    }}
                    className="rounded-lg border border-[#E2D8C8] bg-[#FFFDF9] px-2.5 py-1 text-[11px] text-[#231B15] focus:border-[#8C6239] focus:outline-none"
                  >
                    <option value="" disabled>
                      Load Starter Template...
                    </option>
                    {MARKDOWN_ANNOUNCEMENT_TEMPLATES.map((tpl) => (
                      <option key={tpl.id} value={tpl.id}>
                        {tpl.name}
                      </option>
                    ))}
                  </select>

                  <div className="flex items-center gap-1 rounded-lg border border-[#E2D8C8] bg-[#F3EDE2] p-0.5">
                    <button
                      type="button"
                      onClick={() => setPreviewVariant('banner')}
                      className={`rounded-md px-2.5 py-0.5 text-[11px] font-medium transition-colors whitespace-nowrap ${
                        previewVariant === 'banner' ? 'bg-[#FFFDF9] text-[#231B15] shadow-xs' : 'text-[#5E5044]'
                      }`}
                    >
                      Banner
                    </button>
                    <button
                      type="button"
                      onClick={() => setPreviewVariant('popup')}
                      className={`rounded-md px-2.5 py-0.5 text-[11px] font-medium transition-colors whitespace-nowrap ${
                        previewVariant === 'popup' ? 'bg-[#FFFDF9] text-[#231B15] shadow-xs' : 'text-[#5E5044]'
                      }`}
                    >
                      Popup
                    </button>
                  </div>
                </div>
              </div>

              <div
                className={`min-h-[72px] rounded-xl border border-[#E2D8C8] p-3.5 ${
                  previewVariant === 'banner' ? 'bg-[#F3EDE2]' : 'bg-[#FFFDF9]'
                }`}
              >
                {previewVariant === 'popup' && (
                  <div className="mb-2.5 flex items-center gap-2.5 border-b border-[#E2D8C8]/70 pb-2">
                    <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[#E2D8C8] bg-[#F3EDE2] text-[#8C6239]">
                      {pinned ? <Pin className="h-3.5 w-3.5" /> : <Sparkles className="h-3.5 w-3.5" />}
                    </div>
                    <div className="min-w-0">
                      <p className="text-[10px] font-medium uppercase tracking-[0.14em] text-[#8C6239]">
                        {pinned ? 'Pinned Announcement' : 'Platform Broadcast'}
                      </p>
                      <h4 className="truncate font-serif-display text-base font-semibold text-[#231B15]">
                        {title || 'SkillSwap Announcement'}
                      </h4>
                    </div>
                  </div>
                )}

                {previewVariant === 'banner' ? (
                  <div className="flex items-start gap-2 text-xs leading-relaxed">
                    {title.trim() && (
                      <span className="shrink-0 font-semibold text-[#8C6239]">{title.trim()}:</span>
                    )}
                    <MarkdownAnnouncement
                      markdown={markdownText}
                      variant="banner"
                      onNavigate={(page) =>
                        showToast(`Preview clicked route: /${page === 'landing' ? '' : page}`, 'info')
                      }
                    />
                  </div>
                ) : (
                  <MarkdownAnnouncement
                    markdown={markdownText}
                    variant="popup"
                    onNavigate={(page) =>
                      showToast(`Preview clicked route: /${page === 'landing' ? '' : page}`, 'info')
                    }
                  />
                )}
              </div>

              <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#5E5044]">
                <span className="inline-flex items-center gap-1.5 text-[#324028]">
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                  Pure Markdown rendering (supports headings, bold, italic, lists, quotes, code &amp; safe links).
                </span>
              </div>
            </div>

            {/* BENEATH: Markdown Editor */}
            <div className="min-w-0 overflow-hidden rounded-xl border border-[#E2D8C8] bg-[#FFFDF9]">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2D8C8] bg-[#F3EDE2] px-3 py-2">
                <div className="flex flex-wrap items-center gap-1">
                  <button
                    type="button"
                    onClick={() => insertMarkdownSnippet('**', '**', 'bold text')}
                    title="Bold"
                    className="inline-flex items-center gap-1 rounded border border-[#E2D8C8] bg-[#FFFDF9] px-2 py-1 text-[11px] font-medium text-[#231B15] hover:bg-[#FAF7F2]"
                  >
                    <Bold className="h-3 w-3" /> Bold
                  </button>
                  <button
                    type="button"
                    onClick={() => insertMarkdownSnippet('*', '*', 'italic text')}
                    title="Italic"
                    className="inline-flex items-center gap-1 rounded border border-[#E2D8C8] bg-[#FFFDF9] px-2 py-1 text-[11px] font-medium text-[#231B15] hover:bg-[#FAF7F2]"
                  >
                    <Italic className="h-3 w-3" /> Italic
                  </button>
                  <button
                    type="button"
                    onClick={() => insertMarkdownSnippet('### ', '', 'Heading')}
                    title="Heading"
                    className="inline-flex items-center gap-1 rounded border border-[#E2D8C8] bg-[#FFFDF9] px-2 py-1 text-[11px] font-medium text-[#231B15] hover:bg-[#FAF7F2]"
                  >
                    <Heading3 className="h-3 w-3" /> Heading
                  </button>
                  <button
                    type="button"
                    onClick={() => insertMarkdownSnippet('- ', '', 'List item')}
                    title="Bullet list"
                    className="inline-flex items-center gap-1 rounded border border-[#E2D8C8] bg-[#FFFDF9] px-2 py-1 text-[11px] font-medium text-[#231B15] hover:bg-[#FAF7F2]"
                  >
                    <List className="h-3 w-3" /> List
                  </button>
                  <button
                    type="button"
                    onClick={() => insertMarkdownSnippet('> ', '', 'Highlighted note')}
                    title="Blockquote"
                    className="inline-flex items-center gap-1 rounded border border-[#E2D8C8] bg-[#FFFDF9] px-2 py-1 text-[11px] font-medium text-[#231B15] hover:bg-[#FAF7F2]"
                  >
                    <Quote className="h-3 w-3" /> Quote
                  </button>
                  <button
                    type="button"
                    onClick={() => insertMarkdownSnippet('`', '`', 'code')}
                    title="Inline code"
                    className="inline-flex items-center gap-1 rounded border border-[#E2D8C8] bg-[#FFFDF9] px-2 py-1 text-[11px] font-medium text-[#231B15] hover:bg-[#FAF7F2]"
                  >
                    <Code2 className="h-3 w-3" /> Code
                  </button>
                  <button
                    type="button"
                    onClick={() => insertMarkdownSnippet('[', '](/courses)', 'Browse Courses')}
                    title="Link"
                    className="inline-flex items-center gap-1 rounded border border-[#E2D8C8] bg-[#FFFDF9] px-2 py-1 text-[11px] font-medium text-[#231B15] hover:bg-[#FAF7F2]"
                  >
                    <Link2 className="h-3 w-3" /> Link
                  </button>
                </div>

                <span className="font-mono-tabular text-[11px] text-[#5E5044]">
                  {markdownText.length.toLocaleString()} / {MARKDOWN_ANNOUNCEMENT_MAX_LENGTH.toLocaleString()} chars
                </span>
              </div>

              <textarea
                ref={markdownRef}
                rows={9}
                maxLength={MARKDOWN_ANNOUNCEMENT_MAX_LENGTH}
                aria-label="Markdown announcement editor"
                value={markdownText}
                onChange={(e) => setMarkdownText(e.target.value)}
                placeholder={'### Announcement Heading\n\nWrite normal **Markdown** here with lists, > quotes, and [Course Links](/courses).'}
                className="font-mono-tabular block w-full min-w-0 resize-y border-0 bg-[#FAF7F2] p-3.5 text-xs leading-relaxed text-[#231B15] placeholder:text-[#847566] focus:outline-none"
              />
            </div>
          </div>
        )}

        {/* Action Row */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={publishing || runningCmd}
              onClick={() => void handlePublish()}
              className="inline-flex min-h-[36px] items-center justify-center gap-1.5 rounded-lg bg-[#8C6239] px-3.5 py-1.5 text-xs font-medium text-white hover:bg-[#75502C] disabled:opacity-50"
            >
              <Megaphone className="h-3.5 w-3.5" />
              {publishing
                ? 'Publishing...'
                : format === 'text'
                ? 'Publish Text Broadcast'
                : 'Publish Markdown'}
            </button>

            <button
              type="button"
              disabled={savingDraft}
              onClick={() => void handleSaveDraft()}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[#E2D8C8] bg-[#FAF7F2] px-3 py-1.5 text-xs font-medium text-[#231B15] hover:bg-[#F3EDE2] disabled:opacity-50"
            >
              <Save className="h-3.5 w-3.5 text-[#8C6239]" />
              {savingDraft ? 'Saving...' : activeDraftId ? 'Update Draft' : 'Save Draft'}
            </button>

            <button
              type="button"
              onClick={() => setPinned((p) => !p)}
              className={`inline-flex min-h-[36px] items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                pinned
                  ? 'border-[#4E5D42] bg-[#F2F5EE] text-[#324028]'
                  : 'border-[#E2D8C8] bg-[#FAF7F2] text-[#5E5044]'
              }`}
            >
              <Pin className="h-3.5 w-3.5" />
              {pinned ? 'Pinned' : 'Pin'}
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={publishing || runningCmd}
              onClick={() => void handleTurnOffAll()}
              className="min-h-[36px] rounded-lg border border-[#C86D51]/40 bg-[#FDF3EF] px-3 py-1.5 text-xs font-medium text-[#A1452C] hover:bg-[#F9E3DA] disabled:opacity-50"
            >
              Turn Off All
            </button>
            <button
              type="button"
              disabled={runningCmd}
              onClick={() => void onRunCommand('/broadcast status')}
              className="min-h-[36px] rounded-lg border border-[#E2D8C8] bg-[#FAF7F2] px-3 py-1.5 text-xs font-medium text-[#5E5044] hover:text-[#231B15] disabled:opacity-50"
            >
              Check Status
            </button>
          </div>
        </div>

        {/* Saved Drafts List */}
        {drafts.length > 0 && (
          <div className="border-t border-[#E2D8C8] pt-3">
            <div className="mb-2 flex items-center justify-between">
              <p className="flex items-center gap-1.5 text-xs font-semibold text-[#231B15]">
                <Bookmark className="h-3.5 w-3.5 text-[#8C6239]" />
                Saved Announcement Drafts ({drafts.length})
              </p>
              {activeDraftId && (
                <button
                  type="button"
                  onClick={() => setActiveDraftId(undefined)}
                  className="text-[11px] text-[#8C6239] underline"
                >
                  New Draft
                </button>
              )}
            </div>
            <div className="flex flex-wrap gap-2">
              {drafts.slice(0, 8).map((d) => (
                <div
                  key={d.id}
                  className={`flex items-center gap-2 rounded-lg border px-2.5 py-1.5 text-xs ${
                    activeDraftId === d.id
                      ? 'border-[#8C6239] bg-[#F3EDE2]'
                      : 'border-[#E2D8C8] bg-[#FAF7F2]'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => handleLoadDraft(d)}
                    className="font-medium text-[#231B15] hover:text-[#8C6239]"
                  >
                    {d.title} ({d.format === 'text' ? 'TEXT' : 'MARKDOWN'} · {d.slot})
                  </button>
                  <button
                    type="button"
                    aria-label={`Delete draft ${d.title}`}
                    onClick={() => void handleDeleteDraft(d.id)}
                    className="text-[#847566] hover:text-[#A1452C]"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
