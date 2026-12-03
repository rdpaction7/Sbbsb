import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { BookOpen, ClipboardCheck, Compass, Coins, MessageSquare, Repeat, User } from 'lucide-react';
import { useUiSettings } from '@/src/contexts/UiSettingsContext';
import type { AppPage } from './TopNav';

interface MobileNavProps {
  activePage: AppPage;
  onNavigate: (page: AppPage) => void;
  isAdmin?: boolean;
  pendingCount?: number;
}

export function MobileNav({
  activePage,
  onNavigate,
  isAdmin = false,
  pendingCount = 0,
}: MobileNavProps) {
  const { isClassicUi, lowAnimations } = useUiSettings();

  const items = useMemo(
    () => [
      { id: 'discover' as AppPage, label: 'Discover', icon: Compass },
      { id: 'courses' as AppPage, label: 'Courses', icon: BookOpen },
      { id: 'swaps' as AppPage, label: 'Swaps', icon: Repeat },
      { id: 'messages' as AppPage, label: 'Messages', icon: MessageSquare },
      { id: 'wallet' as AppPage, label: 'Rewards', icon: Coins },
      ...(isAdmin
        ? [
            {
              id: 'approvals' as AppPage,
              label: 'Approve',
              icon: ClipboardCheck,
              badge: pendingCount > 0 ? pendingCount : undefined,
            },
          ]
        : []),
      { id: 'profile' as AppPage, label: 'Profile', icon: User },
    ],
    [isAdmin, pendingCount]
  );

  const count = items.length;
  const activeIdxFromPage = Math.max(
    0,
    items.findIndex((it) => it.id === activePage)
  );

  const trackRef = useRef<HTMLElement | null>(null);
  const lensRef = useRef<HTMLDivElement | null>(null);
  const draggingRef = useRef(false);
  const startXRef = useRef(0);
  const lastXRef = useRef(0);
  const lastTimeRef = useRef(0);
  const currentCenterXRef = useRef(0);
  const hasInitializedRef = useRef(false);
  const rafRef = useRef<number | null>(null);

  const [isDragging, setIsDragging] = useState(false);
  const [previewIdx, setPreviewIdx] = useState<number>(activeIdxFromPage);
  const [lensWidth, setLensWidth] = useState<number>(54);

  const getSlotMetrics = useCallback(() => {
    const track = trackRef.current;
    if (!track) return { width: 320, slotW: 52, pad: 4 };
    const rect = track.getBoundingClientRect();
    const pad = 4;
    const innerW = Math.max(120, rect.width - pad * 2);
    const slotW = innerW / count;
    return { width: rect.width, slotW, pad, left: rect.left };
  }, [count]);

  const applyLensTransform = useCallback(
    (centerX: number, scaleX = 1, scaleY = 1, animate = false, widthOverride?: number) => {
      const lens = lensRef.current;
      if (!lens) return;
      const w = widthOverride ?? lensWidth;
      const tx = centerX - w / 2;
      lens.style.transition =
        animate && !lowAnimations
          ? 'transform 400ms cubic-bezier(0.22, 1, 0.36, 1), background-color 220ms ease, box-shadow 220ms ease, backdrop-filter 220ms ease'
          : 'background-color 140ms ease, box-shadow 140ms ease';
      lens.style.transform = `translate3d(${tx.toFixed(2)}px, 0, 0) scale(${scaleX.toFixed(3)}, ${scaleY.toFixed(3)})`;
    },
    [lensWidth, lowAnimations]
  );

  // Sync resting lens to active route when not actively dragging
  useEffect(() => {
    if (isClassicUi) return;
    const syncToActive = () => {
      const { slotW, pad } = getSlotMetrics();
      const targetLensW = Math.max(46, Math.min(64, slotW + 2));
      setLensWidth(targetLensW);
      if (!draggingRef.current) {
        const centerX = pad + slotW * (activeIdxFromPage + 0.5);
        currentCenterXRef.current = centerX;
        setPreviewIdx(activeIdxFromPage);
        const shouldAnimate = hasInitializedRef.current;
        hasInitializedRef.current = true;
        requestAnimationFrame(() => {
          applyLensTransform(centerX, 1, 1, shouldAnimate, targetLensW);
        });
      }
    };

    syncToActive();
    window.addEventListener('resize', syncToActive);
    return () => window.removeEventListener('resize', syncToActive);
  }, [activeIdxFromPage, applyLensTransform, getSlotMetrics, isClassicUi]);

  const resolveIndexFromCenter = useCallback(
    (centerX: number) => {
      const { slotW, pad } = getSlotMetrics();
      const raw = Math.floor((centerX - pad) / slotW);
      return Math.max(0, Math.min(count - 1, raw));
    },
    [count, getSlotMetrics]
  );

  const clampCenterX = useCallback(
    (clientX: number) => {
      const { width, slotW, pad } = getSlotMetrics();
      const rectLeft = trackRef.current?.getBoundingClientRect().left ?? 0;
      const localX = clientX - rectLeft;
      const minCenter = pad + slotW * 0.5;
      const maxCenter = width - pad - slotW * 0.5;
      return Math.max(minCenter, Math.min(maxCenter, localX));
    },
    [getSlotMetrics]
  );

  const handlePointerDown = (e: React.PointerEvent<HTMLElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore synthetic events
    }
    draggingRef.current = true;
    startXRef.current = e.clientX;
    lastXRef.current = e.clientX;
    lastTimeRef.current = performance.now();

    const centerX = clampCenterX(e.clientX);
    currentCenterXRef.current = centerX;
    setIsDragging(true);
    setPreviewIdx(resolveIndexFromCenter(centerX));
    const liftX = lowAnimations ? 1 : 1.2;
    const liftY = lowAnimations ? 1 : 1.18;
    applyLensTransform(centerX, liftX, liftY, false);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (!draggingRef.current) return;

    const now = performance.now();
    const dt = Math.max(8, now - lastTimeRef.current);
    const vx = Math.abs(e.clientX - lastXRef.current) / dt;
    lastXRef.current = e.clientX;
    lastTimeRef.current = now;

    const stretch = lowAnimations ? 1 : Math.min(1.36, 1.2 + vx * 0.14);
    const liftY = lowAnimations ? 1 : 1.18;

    const centerX = clampCenterX(e.clientX);
    currentCenterXRef.current = centerX;
    const nextIdx = resolveIndexFromCenter(centerX);
    setPreviewIdx((prev) => (prev === nextIdx ? prev : nextIdx));

    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(() => {
      applyLensTransform(centerX, stretch, liftY, false);
    });
  };

  const releasePointer = (pointerId?: number, target?: HTMLElement | null) => {
    if (target && pointerId !== undefined) {
      try {
        if (target.hasPointerCapture?.(pointerId)) {
          target.releasePointerCapture(pointerId);
        }
      } catch {
        // Ignore release errors
      }
    }
  };

  const finishGesture = (clientX?: number, pointerId?: number, target?: HTMLElement | null) => {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    releasePointer(pointerId, target);

    const finalCenterX =
      clientX !== undefined ? clampCenterX(clientX) : currentCenterXRef.current;
    const chosenIdx = resolveIndexFromCenter(finalCenterX);
    const { slotW, pad } = getSlotMetrics();
    const snappedCenterX = pad + slotW * (chosenIdx + 0.5);

    setIsDragging(false);
    setPreviewIdx(chosenIdx);
    applyLensTransform(snappedCenterX, 1, 1, true);

    const targetItem = items[chosenIdx];
    if (targetItem && targetItem.id !== activePage) {
      onNavigate(targetItem.id);
    }
  };

  const cancelGesture = (pointerId?: number, target?: HTMLElement | null) => {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    releasePointer(pointerId, target);

    const { slotW, pad } = getSlotMetrics();
    const resetCenterX = pad + slotW * (activeIdxFromPage + 0.5);
    setIsDragging(false);
    setPreviewIdx(activeIdxFromPage);
    applyLensTransform(resetCenterX, 1, 1, true);
  };

  const displayedIdx = isDragging ? previewIdx : activeIdxFromPage;

  /* Classic Old UI Anchored Bottom Navigation */
  if (isClassicUi) {
    return (
      <nav
        aria-label="Mobile navigation"
        className="fixed inset-x-0 bottom-0 z-50 border-t border-[#E2D8C8] bg-[#FFFDF9]/95 px-1 py-1.5 md:hidden"
      >
        <div className={`mx-auto grid max-w-lg ${isAdmin ? 'grid-cols-7' : 'grid-cols-6'}`}>
          {items.map((item) => {
            const Icon = item.icon;
            const active = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                aria-label={item.label}
                aria-current={active ? 'page' : undefined}
                className={`relative flex flex-col items-center justify-center gap-0.5 rounded-lg py-1 text-[10px] font-medium transition-colors ${
                  active ? 'bg-[#F3EDE2] text-[#231B15]' : 'text-[#5E5044] hover:text-[#231B15]'
                }`}
              >
                <div className="relative">
                  <Icon className="h-[18px] w-[18px]" />
                  {typeof item.badge === 'number' && item.badge > 0 && (
                    <span className="font-mono-tabular absolute -right-2.5 -top-1 rounded-full bg-[#8C6239] px-1 py-[1px] text-[9px] font-semibold leading-none text-[#FAF7F2]">
                      {item.badge > 99 ? '99+' : item.badge}
                    </span>
                  )}
                </div>
                <span className="max-w-full truncate px-0.5">{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    );
  }

  return (
    <div className="pointer-events-none fixed bottom-3 left-3 right-3 z-50 mx-auto max-w-[348px] [transform:translate3d(0,0,0)] md:hidden">
      <nav
        ref={trackRef}
        aria-label="Mobile navigation"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={(e) => finishGesture(e.clientX, e.pointerId, e.currentTarget)}
        onPointerCancel={(e) => cancelGesture(e.pointerId, e.currentTarget)}
        className={`lg-dock-pill pointer-events-auto relative grid w-full touch-none select-none overflow-visible rounded-full p-1 ${
          isAdmin ? 'grid-cols-7' : 'grid-cols-6'
        }`}
      >
        {/* Sliding Optical Liquid Crystal Lens (Lifts & magnifies on press/slide like iOS 26 dock) */}
        <div
          ref={lensRef}
          aria-hidden="true"
          style={{ width: `${lensWidth}px` }}
          className={`pointer-events-none absolute top-1 bottom-1 left-0 z-10 rounded-full will-change-transform ${
            isDragging ? 'lg-sliding-lens-active' : 'lg-sliding-lens-rest'
          }`}
        />

        {items.map((item, idx) => {
          const Icon = item.icon;
          const active = displayedIdx === idx;
          return (
            <button
              key={item.id}
              type="button"
              onClick={(e) => {
                if (e.detail === 0) {
                  onNavigate(item.id);
                }
              }}
              aria-label={item.label}
              title={item.label}
              aria-current={activePage === item.id ? 'page' : undefined}
              className={`relative z-20 flex h-11 items-center justify-center rounded-full transition-transform duration-150 active:scale-[0.94] ${
                active ? 'lg-dock-icon-active' : 'text-[#5E5044]'
              }`}
            >
              <div className="relative flex items-center justify-center">
                <Icon
                  className={`h-[19px] w-[19px] transition-transform duration-200 ${
                    active && !lowAnimations ? (isDragging ? 'scale-115' : 'scale-105') : ''
                  }`}
                />
                {typeof item.badge === 'number' && item.badge > 0 && (
                  <span className="font-mono-tabular absolute -right-2.5 -top-1.5 rounded-full bg-[#FF2D55] px-1 py-[1px] text-[9px] font-semibold leading-none text-white">
                    {item.badge > 99 ? '99+' : item.badge}
                  </span>
                )}
              </div>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
