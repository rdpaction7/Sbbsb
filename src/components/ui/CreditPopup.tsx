import React, { useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Sparkles, X } from 'lucide-react';

interface CreditPopupProps {
  open: boolean;
  onClose: () => void;
}

export function CreditPopup({ open, onClose }: CreditPopupProps) {
  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="skillswap-credit-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.24, ease: 'easeOut' }}
          onClick={onClose}
          className="fixed inset-0 z-[70] flex items-center justify-center bg-[#231B15]/55 p-4 backdrop-blur-[3px]"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.92, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 12 }}
            transition={{ type: 'spring', stiffness: 320, damping: 26, mass: 0.85 }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-md overflow-hidden rounded-2xl border border-[#E2D8C8] bg-[#FFFDF9] p-7 text-center shadow-2xl sm:p-8"
          >
            {/* Subtle top accent shimmer bar */}
            <motion.div
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: 0.65, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
              style={{ transformOrigin: 'left' }}
              className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#8C6239] via-[#C69C6D] to-[#4E5D42]"
            />

            <motion.button
              type="button"
              onClick={onClose}
              whileHover={{ scale: 1.08, rotate: 90 }}
              whileTap={{ scale: 0.92 }}
              transition={{ duration: 0.18 }}
              aria-label="Close credit popup"
              className="absolute right-4 top-4 rounded-lg p-1.5 text-[#5E5044] hover:bg-[#F3EDE2]"
            >
              <X className="h-4 w-4" />
            </motion.button>

            <motion.div
              initial={{ scale: 0.5, opacity: 0, rotate: -18 }}
              animate={{ scale: 1, opacity: 1, rotate: 0 }}
              transition={{ type: 'spring', stiffness: 360, damping: 20, delay: 0.1 }}
              className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-[#E2D8C8] bg-[#F3EDE2] text-[#8C6239] shadow-xs"
            >
              <motion.div
                animate={{ rotate: [0, 10, -8, 0], scale: [1, 1.08, 1] }}
                transition={{ duration: 3.4, repeat: Infinity, ease: 'easeInOut' }}
              >
                <Sparkles className="h-5 w-5" />
              </motion.div>
            </motion.div>

            <motion.p
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: 0.16, ease: 'easeOut' }}
              className="mt-4 text-xs font-medium uppercase tracking-[0.18em] text-[#8C6239]"
            >
              SkillSwap Credits
            </motion.p>

            <motion.h2
              id="skillswap-credit-title"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.42, delay: 0.24, ease: [0.22, 1, 0.36, 1] }}
              className="mt-2 font-serif-display text-2xl font-semibold leading-snug text-[#231B15]"
            >
              Made by Tanishq Lalwani and Japneet Singh
            </motion.h2>

            <motion.div
              initial={{ scaleX: 0, opacity: 0 }}
              animate={{ scaleX: 1, opacity: 1 }}
              transition={{ duration: 0.45, delay: 0.32, ease: 'easeOut' }}
              className="mx-auto mt-3.5 h-px w-16 bg-[#E2D8C8]"
            />

            <motion.p
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.38, delay: 0.36, ease: 'easeOut' }}
              className="mt-3 text-sm text-[#5E5044]"
            >
              Thank you for visiting SkillSwap!
            </motion.p>

            <motion.button
              type="button"
              onClick={onClose}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: 0.44, ease: 'easeOut' }}
              whileHover={{ y: -1, scale: 1.01 }}
              whileTap={{ scale: 0.98 }}
              className="mt-6 w-full rounded-lg bg-[#231B15] px-5 py-2.5 text-sm font-medium text-[#FAF7F2] transition-colors hover:bg-[#3A2E25]"
            >
              Continue
            </motion.button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
