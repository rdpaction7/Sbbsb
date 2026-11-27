import React, { useMemo, useState } from 'react';
import { Download, FileText, Gauge, Smartphone, Sparkles, X } from 'lucide-react';
import { useUiSettings } from '@/src/contexts/UiSettingsContext';
import { downloadSkillSwapApk, isInsideAndroidAppWrapper } from '@/src/lib/apkDownload';
import { useToast } from '@/src/components/ui/Toast';
import type { AppPage } from '@/src/components/layout/TopNav';

interface DisplaySettingsPanelProps {
  onNavigate?: (page: AppPage) => void;
  onClose?: () => void;
}

export function DisplaySettingsPanel({ onNavigate, onClose }: DisplaySettingsPanelProps) {
  const { isCyberpunk, lowAnimations, toggleTheme, toggleLowAnimations } = useUiSettings();
  const { showToast } = useToast();
  const [downloadingApk, setDownloadingApk] = useState(false);
  const insideAndroidApp = useMemo(() => isInsideAndroidAppWrapper(), []);

  const handleApkDownload = async () => {
    setDownloadingApk(true);
    try {
      await downloadSkillSwapApk();
      showToast('Starting SkillSwap Android APK download...', 'success');
    } catch {
      showToast('Unable to start APK download right now.', 'error');
    } finally {
      setDownloadingApk(false);
    }
  };

  const openLegalPage = (page: 'privacy' | 'terms') => {
    onNavigate?.(page);
    onClose?.();
  };

  return (
    <div className="w-full max-w-full min-w-0 rounded-2xl border border-[#E2D8C8] bg-[#FFFDF9] p-5 sm:p-6">
      <div className="border-b border-[#E2D8C8] pb-3.5 pr-8">
        <h2 className="font-serif-display text-xl font-semibold text-[#231B15]">Settings</h2>
        <p className="mt-1 text-xs text-[#5E5044]">Saved automatically on this device.</p>
      </div>

      <div className="mt-4 divide-y divide-[#E2D8C8]/75">
        {/* Neon Cyberpunk 2077 Liquid Glass Switch */}
        <div className="flex min-w-0 items-center justify-between gap-4 py-3.5 first:pt-0">
          <div className="flex min-w-0 items-start gap-3">
            <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-[#8C6239]" />
            <div className="min-w-0">
              <p className="text-sm font-medium text-[#231B15]">Cyberpunk Glass Theme</p>
              <p className="mt-0.5 text-xs text-[#5E5044]">Dark translucent glass with neon highlights.</p>
            </div>
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={isCyberpunk}
            aria-label="Toggle Neon Cyberpunk 2077 Liquid Glass UI"
            onClick={toggleTheme}
            className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border transition-colors ${
              isCyberpunk ? 'border-[#00F0FF] bg-[#00F0FF]/25' : 'border-[#E2D8C8] bg-[#E2D8C8]'
            }`}
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full transition-transform ${
                isCyberpunk ? 'translate-x-6 bg-[#00F0FF]' : 'translate-x-1 bg-[#231B15]'
              }`}
            />
          </button>
        </div>

        {/* Low-End Device / Low Animation Switch */}
        <div className="flex min-w-0 items-center justify-between gap-4 py-3.5">
          <div className="flex min-w-0 items-start gap-3">
            <Gauge className="mt-0.5 h-4 w-4 shrink-0 text-[#4E5D42]" />
            <div className="min-w-0">
              <p className="text-sm font-medium text-[#231B15]">Reduced Motion</p>
              <p className="mt-0.5 text-xs text-[#5E5044]">Disables blur filters and transitions for speed.</p>
            </div>
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={lowAnimations}
            aria-label="Toggle Low-End Device Low Animations Mode"
            onClick={toggleLowAnimations}
            className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border transition-colors ${
              lowAnimations ? 'border-[#4E5D42] bg-[#4E5D42]' : 'border-[#E2D8C8] bg-[#E2D8C8]'
            }`}
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full transition-transform ${
                lowAnimations ? 'translate-x-6 bg-white' : 'translate-x-1 bg-[#231B15]'
              }`}
            />
          </button>
        </div>

        {/* Privacy & Terms */}
        {onNavigate && (
          <div className="flex min-w-0 flex-wrap items-center justify-between gap-3 py-3.5 sm:flex-nowrap">
            <div className="flex min-w-0 items-start gap-3">
              <FileText className="mt-0.5 h-4 w-4 shrink-0 text-[#8C6239]" />
              <div className="min-w-0">
                <p className="text-sm font-medium text-[#231B15]">Privacy &amp; Terms</p>
                <p className="mt-0.5 text-xs text-[#5E5044]">Policies for skillswap.is-a.dev.</p>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={() => openLegalPage('privacy')}
                className="whitespace-nowrap rounded-lg border border-[#E2D8C8] bg-[#FAF7F2] px-3 py-1.5 text-xs font-medium text-[#231B15] transition-colors hover:bg-[#F3EDE2]"
              >
                Read Privacy
              </button>
              <button
                type="button"
                onClick={() => openLegalPage('terms')}
                className="whitespace-nowrap rounded-lg border border-[#E2D8C8] bg-[#FAF7F2] px-3 py-1.5 text-xs font-medium text-[#231B15] transition-colors hover:bg-[#F3EDE2]"
              >
                Terms
              </button>
            </div>
          </div>
        )}

        {/* Browser-only Android App (APK) Download Option — hidden inside Web-to-APK wrapper */}
        {!insideAndroidApp && (
          <div className="flex min-w-0 flex-wrap items-center justify-between gap-3 pt-3.5 sm:flex-nowrap">
            <div className="flex min-w-0 items-start gap-3">
              <Smartphone className="mt-0.5 h-4 w-4 shrink-0 text-[#8C6239]" />
              <div className="min-w-0">
                <p className="text-sm font-medium text-[#231B15]">Android App (APK)</p>
                <p className="mt-0.5 text-xs text-[#5E5044]">Direct APK download from SkillSwap.</p>
              </div>
            </div>

            <button
              type="button"
              disabled={downloadingApk}
              onClick={() => void handleApkDownload()}
              className="inline-flex w-full shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg bg-[#231B15] px-3.5 py-2 text-xs font-medium text-[#FAF7F2] transition-colors hover:bg-[#3A2E25] disabled:opacity-60 sm:w-auto"
            >
              <Download className="h-3.5 w-3.5" />
              {downloadingApk ? 'Preparing...' : 'Download APK'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export function DisplaySettingsModal({
  open,
  onClose,
  onNavigate,
}: {
  open: boolean;
  onClose: () => void;
  onNavigate?: (page: AppPage) => void;
}) {
  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Settings"
      onClick={onClose}
      className="fixed inset-0 z-[60] flex items-end justify-center bg-[#231B15]/55 backdrop-blur-[2px] sm:items-center sm:p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative max-h-[92dvh] w-full max-w-lg overflow-y-auto rounded-t-2xl shadow-2xl sm:max-h-[90vh] sm:rounded-2xl"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close settings"
          className="absolute right-4 top-4 z-10 rounded-lg p-1.5 text-[#5E5044] hover:bg-[#F3EDE2]"
        >
          <X className="h-4 w-4" />
        </button>
        <DisplaySettingsPanel onNavigate={onNavigate} onClose={onClose} />
      </div>
    </div>
  );
}
