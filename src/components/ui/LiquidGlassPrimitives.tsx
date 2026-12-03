import React, { useCallback, useRef } from 'react';

/**
 * Lightweight no-op mount kept for root shell compatibility; optical glass uses
 * GPU-native CSS specular rims instead of heavy per-frame SVG displacement shaders.
 */
export function LiquidGlassSvgFilters() {
  return null;
}

/**
 * Tracks desktop pointer movement on primary Liquid Glass surfaces to update `--lg-x` / `--lg-y`
 * for interactive Layer D specular sheen without triggering React re-renders or touch drag lag.
 */
export function useLiquidGlassSheen<T extends HTMLElement = HTMLDivElement>(disabled = false) {
  const ref = useRef<T | null>(null);
  const lastUpdateRef = useRef(0);

  const onPointerMove = useCallback(
    (e: React.PointerEvent<T>) => {
      if (disabled || e.pointerType !== 'mouse') return;
      const now = performance.now();
      if (now - lastUpdateRef.current < 32) return;
      lastUpdateRef.current = now;
      const el = e.currentTarget;
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        const xPct = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
        const yPct = Math.max(0, Math.min(100, ((e.clientY - rect.top) / rect.height) * 100));
        el.style.setProperty('--lg-x', `${xPct.toFixed(1)}%`);
        el.style.setProperty('--lg-y', `${yPct.toFixed(1)}%`);
      }
    },
    [disabled]
  );

  const onPointerLeave = useCallback((e: React.PointerEvent<T>) => {
    if (e.pointerType !== 'mouse') return;
    e.currentTarget.style.setProperty('--lg-x', '50%');
    e.currentTarget.style.setProperty('--lg-y', '0%');
  }, []);

  return {
    ref,
    sheenProps: {
      onPointerMove,
      onPointerLeave,
    },
  };
}

interface LiquidGlassSwitchProps {
  checked: boolean;
  onToggle: () => void;
  ariaLabel: string;
  accent?: 'blue' | 'emerald' | 'amber';
}

/**
 * Water-droplet Liquid Glass switch inspired by iOS 26 controls.
 */
export function LiquidGlassSwitch({
  checked,
  onToggle,
  ariaLabel,
  accent = 'blue',
}: LiquidGlassSwitchProps) {
  const trackActiveClass =
    accent === 'emerald'
      ? 'lg-switch-track-emerald'
      : accent === 'amber'
      ? 'lg-switch-track-amber'
      : 'lg-switch-track-blue';

  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={ariaLabel}
      onClick={onToggle}
      className={`lg-switch relative inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full p-0.5 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#007AFF] ${
        checked ? trackActiveClass : 'lg-switch-track-off'
      }`}
    >
      <span
        className={`lg-droplet-thumb pointer-events-none inline-block h-6 w-6 rounded-full transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          checked ? 'translate-x-5' : 'translate-x-0'
        }`}
      />
    </button>
  );
}
