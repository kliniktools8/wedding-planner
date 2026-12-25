"use client";

import type { ReactNode } from "react";
import { useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  animate,
  motion,
  useInView,
  useMotionValue,
  useReducedMotion,
  useTransform,
  type Variants,
} from "motion/react";
import {
  MOTION_DURATIONS,
  MOTION_EASINGS,
  MOTION_TRANSITIONS,
  collapseVariants,
  modalBackdropVariants,
  modalPanelVariants,
  pageVariants,
} from "./motionTokens";

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

let activeModalLocks = 0;
let savedHtmlOverflow = "";
let savedBodyOverflow = "";
let savedHtmlOverscroll = "";

function lockDocumentScroll() {
  if (typeof document === "undefined") return;
  if (activeModalLocks === 0) {
    savedHtmlOverflow = document.documentElement.style.overflow;
    savedBodyOverflow = document.body.style.overflow;
    savedHtmlOverscroll = document.documentElement.style.overscrollBehavior;
    document.documentElement.style.overflow = "hidden";
    document.body.style.overflow = "hidden";
    document.documentElement.style.overscrollBehavior = "none";
  }
  activeModalLocks += 1;
}

function unlockDocumentScroll() {
  if (typeof document === "undefined" || activeModalLocks === 0) return;
  activeModalLocks -= 1;
  if (activeModalLocks === 0) {
    document.documentElement.style.overflow = savedHtmlOverflow;
    document.body.style.overflow = savedBodyOverflow;
    document.documentElement.style.overscrollBehavior = savedHtmlOverscroll;
  }
}

type PageTransitionProps = {
  viewKey: string;
  children: ReactNode;
  className?: string;
  initial?: boolean;
};

/**
 * Wrapper transisi antarhalaman yang langsung me-mount halaman baru dengan fade + slide-up
 * tanpa menahan exit halaman lama sehingga tidak berkedip atau tersendat saat pindah cepat di iOS.
 */
export function PageTransition({
  viewKey,
  children,
  className,
  initial = false,
}: PageTransitionProps) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <AnimatePresence initial={initial}>
      <motion.div
        key={viewKey}
        variants={pageVariants}
        initial={prefersReducedMotion ? false : "initial"}
        animate="animate"
        transition={
          prefersReducedMotion ? { duration: 0 } : MOTION_TRANSITIONS.page
        }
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
 * Wrapper modal & confirmation dialog dengan scroll-lock terpusat aman iOS Safari,
 * backdrop solid-transparan bebas flicker WebKit, focus trap, serta pemulihan fokus.
 */
export function AnimatedModal({
  isOpen,
  children,
  onBackdropClick,
  backdropClassName = "fixed inset-0 z-50 flex items-center justify-center overscroll-contain bg-black/48 p-4 dark:bg-black/68",
  panelClassName = "w-full max-w-lg overscroll-contain",
  panelVariants = modalPanelVariants,
  ariaLabel,
  ariaLabelledBy,
}: AnimatedModalProps) {
  const prefersReducedMotion = useReducedMotion();
  const panelRef = useRef<HTMLDivElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;

    lockDocumentScroll();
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
      unlockDocumentScroll();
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
          initial={prefersReducedMotion ? false : "initial"}
          animate="animate"
          exit="exit"
          className={`pointer-events-none ${backdropClassName}`.trim()}
        >
          <div
            aria-hidden="true"
            onClick={onBackdropClick}
            className="pointer-events-auto fixed inset-0 touch-none"
          />
          <motion.div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-label={ariaLabel}
            aria-labelledby={ariaLabelledBy}
            tabIndex={-1}
            variants={panelVariants}
            initial={prefersReducedMotion ? false : "initial"}
            animate="animate"
            exit="exit"
            onClick={(event) => event.stopPropagation()}
            className={`pointer-events-auto relative z-10 touch-auto ${panelClassName}`.trim()}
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

const COUNT_UP_DURATION = MOTION_DURATIONS.countUp;
const PROGRESS_ANIMATION_DURATION = MOTION_DURATIONS.progress;
const VALUE_UPDATE_DURATION = 0.45;

function clampPercentage(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(100, Math.round(value)));
}

function defaultNumberFormatter(value: number): string {
  return new Intl.NumberFormat("id-ID").format(Math.round(value));
}

type AnimatedNumberProps = {
  value: number;
  formatter?: (val: number) => string;
  prefix?: string;
  suffix?: string;
  className?: string;
  triggerInView?: boolean;
};

/**
 * Angka informatif dengan count-up dari 0 saat pertama kali terlihat di viewport,
 * tidak mengulang animasi saat re-render biasa, bebas hydration mismatch, dan akurat terhadap nilai akhir.
 */
export function AnimatedNumber({
  value,
  formatter = defaultNumberFormatter,
  prefix = "",
  suffix = "",
  className = "",
  triggerInView = true,
}: AnimatedNumberProps) {
  const safeValue = Number.isFinite(value) ? value : 0;
  const prefersReducedMotion = useReducedMotion();
  const ref = useRef<HTMLSpanElement>(null);
  const isInView = useInView(ref, { once: true, amount: "some" });
  const shouldTrigger = triggerInView ? isInView : true;

  const [displayValue, setDisplayValue] = useState<number>(0);

  const motionValue = useMotionValue(0);
  const hasAnimatedRef = useRef(false);
  const lastTargetRef = useRef<number | null>(null);

  useEffect(() => {
    if (prefersReducedMotion) {
      motionValue.jump(safeValue);
      hasAnimatedRef.current = true;
      lastTargetRef.current = safeValue;
      return;
    }

    if (!shouldTrigger) return;

    if (hasAnimatedRef.current && lastTargetRef.current === safeValue) {
      return;
    }

    const isInitialReveal = !hasAnimatedRef.current;
    if (isInitialReveal) {
      motionValue.jump(0);
    }

    hasAnimatedRef.current = true;
    lastTargetRef.current = safeValue;

    const controls = animate(motionValue, safeValue, {
      duration: isInitialReveal ? COUNT_UP_DURATION : VALUE_UPDATE_DURATION,
      ease: MOTION_EASINGS.appleOut,
      onUpdate: (latest) => {
        setDisplayValue(Math.round(latest));
      },
      onComplete: () => {
        setDisplayValue(safeValue);
      },
    });

    return () => controls.stop();
  }, [motionValue, prefersReducedMotion, safeValue, shouldTrigger]);

  const shownValue = prefersReducedMotion ? safeValue : displayValue;

  return (
    <span ref={ref} className={`tabular-nums-wedding ${className}`.trim()}>
      {prefix}
      {formatter(shownValue)}
      {suffix}
    </span>
  );
}

type AnimatedPercentageProps = {
  value: number;
  suffix?: string;
  className?: string;
  triggerInView?: boolean;
};

/**
 * Angka persentase count-up berbasis AnimatedNumber yang aman terhadap re-render.
 */
export function AnimatedPercentage({
  value,
  suffix = "%",
  className = "",
  triggerInView = true,
}: AnimatedPercentageProps) {
  const safeValue = clampPercentage(value);

  return (
    <AnimatedNumber
      value={safeValue}
      formatter={(v) => String(clampPercentage(v))}
      suffix={suffix}
      className={className}
      triggerInView={triggerInView}
    />
  );
}

type AnimatedProgressBarProps = {
  value: number;
  className?: string;
  barClassName?: string;
  triggerInView?: boolean;
};

/**
 * Garis progress yang menganimasikan scaleX dari 0 ke nilai aktual saat pertama kali masuk viewport,
 * menggunakan GPU transform agar bebas layout shift dan repaint berlebih di iPhone Safari.
 */
export function AnimatedProgressBar({
  value,
  className = "mt-4 h-2.5 overflow-hidden rounded-full bg-surface-muted",
  barClassName = "h-full rounded-full bg-primary",
  triggerInView = true,
}: AnimatedProgressBarProps) {
  const safeValue = clampPercentage(value);
  const prefersReducedMotion = useReducedMotion();
  const containerRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(containerRef, { once: true, amount: "some" });
  const shouldTrigger = triggerInView ? isInView : true;

  const progressValue = useMotionValue(0);
  const scaleX = useTransform(progressValue, (latest) =>
    Math.max(0, Math.min(1, latest))
  );
  const hasAnimatedRef = useRef(false);
  const lastTargetRef = useRef<number | null>(null);

  useEffect(() => {
    const targetRatio = safeValue / 100;

    if (prefersReducedMotion) {
      progressValue.jump(targetRatio);
      hasAnimatedRef.current = true;
      lastTargetRef.current = safeValue;
      return;
    }

    if (!shouldTrigger) return;

    if (hasAnimatedRef.current && lastTargetRef.current === safeValue) {
      return;
    }

    const isInitialReveal = !hasAnimatedRef.current;
    if (isInitialReveal) {
      progressValue.jump(0);
    }

    hasAnimatedRef.current = true;
    lastTargetRef.current = safeValue;

    const controls = animate(progressValue, targetRatio, {
      duration: isInitialReveal
        ? PROGRESS_ANIMATION_DURATION
        : VALUE_UPDATE_DURATION,
      ease: MOTION_EASINGS.appleOut,
    });

    return () => controls.stop();
  }, [prefersReducedMotion, progressValue, safeValue, shouldTrigger]);

  return (
    <div ref={containerRef} className={`isolate ${className}`.trim()}>
      <motion.div
        className={`w-full origin-left ${barClassName}`.trim()}
        style={{
          scaleX: prefersReducedMotion ? safeValue / 100 : scaleX,
          willChange: prefersReducedMotion ? undefined : "transform",
        }}
      />
    </div>
  );
}
