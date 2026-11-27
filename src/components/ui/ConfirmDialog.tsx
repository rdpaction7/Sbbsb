import React from 'react';

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  description: string;
  confirmLabel: string;
  cancelLabel?: string;
  tone?: 'default' | 'danger';
  busy?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel,
  cancelLabel = 'Cancel',
  tone = 'default',
  busy = false,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-dialog-title"
      className="fixed inset-0 z-[70] flex items-center justify-center bg-[#231B15]/45 p-4 backdrop-blur-[2px]"
    >
      <div className="w-full max-w-md rounded-2xl border border-[#E2D8C8] bg-[#FFFDF9] p-6 shadow-lg">
        <h3 id="confirm-dialog-title" className="font-serif-display text-xl font-semibold text-[#231B15]">
          {title}
        </h3>
        <p className="mt-2 text-sm leading-relaxed text-[#5E5044]">{description}</p>
        <div className="mt-6 flex items-center justify-end gap-3">
          <button
            type="button"
            disabled={busy}
            onClick={onCancel}
            className="whitespace-nowrap rounded-lg border border-[#E2D8C8] bg-[#FAF7F2] px-4 py-2 text-sm font-medium text-[#231B15] transition-colors hover:bg-[#F3EDE2] focus-visible:outline-2 focus-visible:outline-[#8C6239]"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={onConfirm}
            className={`whitespace-nowrap rounded-lg px-4 py-2 text-sm font-medium text-white transition-colors focus-visible:outline-2 focus-visible:outline-[#8C6239] disabled:opacity-50 ${
              tone === 'danger'
                ? 'bg-[#A1452C] hover:bg-[#8A3923]'
                : 'bg-[#231B15] hover:bg-[#3A2E25]'
            }`}
          >
            {busy ? 'Working...' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
