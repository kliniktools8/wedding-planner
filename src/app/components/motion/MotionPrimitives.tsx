"use client";

import type { ReactNode } from "react";
import { useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
  type Variants,
} from "motion/react";
import {
  MOTION_EASINGS,
  collapseVariants,
  modalBackdropVariants,
  modalPanelVariants,
  pageVariants,
} from "./motionTokens";

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

type PageTransitionProps = {
  viewKey: string;
  children: ReactNode;
  className?: string;
  initial?: boolean;
};

/**
 * Wrapper transisi antarhalaman / sub-view menggunakan AnimatePresence mode="wait".
 */
export function PageTransition({
  viewKey,
  children,
  className,
  initial = false,
}: PageTransitionProps) {
  return (
    <AnimatePresence mode="wait" initial={initial}>
      <motion.div
        key={viewKey}
        variants={pageVariants}
        initial="initial"
        animate="animate"
        exit="exit"
        className={className}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
}

type AnimatedModalProps = {
  isOpen: boolean;
  children: ReactNode;
  onBackdropClick?: () => void;
  backdropClassName?: string;
  panelClassName?: string;
  panelVariants?: Variants;
  ariaLabel?: string;
  ariaLabelledBy?: string;
};

/**
 * Wrapper modal & confirmation dialog dengan animasi backdrop fade, panel spring,
 * atribut dialog aksesibel, focus trap, serta pengembalian fokus saat ditutup.
 */
export function AnimatedModal({
  isOpen,
  children,
  onBackdropClick,
  backdropClassName = "fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-[2px] dark:bg-black/65",
  panelClassName = "w-full max-w-lg",
  panelVariants = modalPanelVariants,
  ariaLabel,
  ariaLabelledBy,
}: AnimatedModalProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;

    previousFocusRef.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;

    const frameId = window.requestAnimationFrame(() => {
      const panel = panelRef.current;
      if (!panel || panel.contains(document.activeElement)) return;

      const firstFocusable = panel.querySelector<HTMLElement>(FOCUSABLE_SELECTOR);
      if (firstFocusable) {
        firstFocusable.focus();
      } else {
        panel.focus();
      }
    });

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Tab") return;
      const panel = panelRef.current;
      if (!panel) return;

      const focusables = Array.from(
        panel.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)
      ).filter(
        (el) =>
          window.getComputedStyle(el).visibility !== "hidden" &&
          el.getClientRects().length > 0
      );

      if (focusables.length === 0) {
        event.preventDefault();
        panel.focus();
        return;
      }

      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      const active = document.activeElement;

      if (event.shiftKey) {
        if (active === first || !panel.contains(active)) {
          event.preventDefault();
          last.focus();
        }
      } else if (active === last || !panel.contains(active)) {
        event.preventDefault();
        first.focus();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.cancelAnimationFrame(frameId);
      window.removeEventListener("keydown", handleKeyDown);
      const prev = previousFocusRef.current;
      previousFocusRef.current = null;
      if (prev && prev.isConnected) {
        prev.focus();
      }
    };
  }, [isOpen]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          variants={modalBackdropVariants}
          initial="initial"
          animate="animate"
          exit="exit"
          onClick={onBackdropClick}
          className={backdropClassName}
        >
          <motion.div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-label={ariaLabel}
            aria-labelledby={ariaLabelledBy}
            tabIndex={-1}
            variants={panelVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            onClick={(event) => event.stopPropagation()}
            className={panelClassName}
          >
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

type AnimatedCollapseProps = {
  isOpen: boolean;
  children: ReactNode;
  className?: string;
};

/**
 * Wrapper panel collapsible untuk konten buka-tutup (Info Pernikahan, form inline, dropdown).
 */
export function AnimatedCollapse({
  isOpen,
  children,
  className = "",
}: AnimatedCollapseProps) {
  return (
    <AnimatePresence initial={false}>
      {isOpen && (
        <motion.div
          variants={collapseVariants}
          initial="initial"
          animate="animate"
          exit="exit"
          className={`overflow-hidden ${className}`.trim()}
        >
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

const PROGRESS_ANIMATION_DURATION = 0.75;

function clampPercentage(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(100, Math.round(value)));
}

type AnimatedPercentageProps = {
  value: number;
  suffix?: string;
};

/**
 * Angka persentase yang bergerak bertahap (counting) dari 0% saat mount
 * dan melanjutkan animasi halus dari nilai berjalan ketika data berubah.
 */
export function AnimatedPercentage({
  value,
  suffix = "%",
}: AnimatedPercentageProps) {
  const safeValue = clampPercentage(value);
  const prefersReducedMotion = useReducedMotion();
  const motionValue = useMotionValue(0);
  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    if (prefersReducedMotion) {
      motionValue.jump(safeValue);
      return;
    }

    const controls = animate(motionValue, safeValue, {
      duration: PROGRESS_ANIMATION_DURATION,
      ease: MOTION_EASINGS.appleOut,
      onUpdate: (latest) => {
        setDisplayValue(Math.round(latest));
      },
      onComplete: () => {
        setDisplayValue(safeValue);
      },
    });

    return () => controls.stop();
  }, [motionValue, prefersReducedMotion, safeValue]);

  const shownValue = prefersReducedMotion ? safeValue : displayValue;

  return (
    <>
      {shownValue}
      {suffix}
    </>
  );
}

type AnimatedProgressBarProps = {
  value: number;
  className?: string;
  barClassName?: string;
};

/**
 * Garis progress yang menganimasikan lebar dari 0% ke nilai aktual saat mount
 * serta bertransisi halus saat nilai progress berubah, sinkron dengan AnimatedPercentage.
 */
export function AnimatedProgressBar({
  value,
  className = "mt-4 h-2.5 overflow-hidden rounded-full bg-surface-muted",
  barClassName = "h-full rounded-full bg-primary",
}: AnimatedProgressBarProps) {
  const safeValue = clampPercentage(value);
  const prefersReducedMotion = useReducedMotion();
  const progressValue = useMotionValue(0);
  const width = useTransform(progressValue, (latest) => `${latest}%`);

  useEffect(() => {
    if (prefersReducedMotion) {
      progressValue.jump(safeValue);
      return;
    }

    const controls = animate(progressValue, safeValue, {
      duration: PROGRESS_ANIMATION_DURATION,
      ease: MOTION_EASINGS.appleOut,
    });

    return () => controls.stop();
  }, [prefersReducedMotion, progressValue, safeValue]);

  return (
    <div className={className}>
      <motion.div
        className={barClassName}
        style={{ width: prefersReducedMotion ? `${safeValue}%` : width }}
      />
    </div>
  );
}
