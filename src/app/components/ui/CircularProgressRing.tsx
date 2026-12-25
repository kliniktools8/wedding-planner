"use client";

import { useInView, useReducedMotion } from "motion/react";
import { useId, useRef, type ReactNode } from "react";
import { MOTION_TRANSITIONS, motion } from "../motion";

type CircularProgressRingProps = {
  value: number;
  size?: number;
  strokeWidth?: number;
  trackStrokeWidth?: number;
  gradient?: boolean;
  centerContent?: ReactNode;
  ariaLabel?: string;
  className?: string;
};

function clampPercentage(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(100, Math.round(value)));
}

/**
 * Circular progress ring berbasis semantic tokens dengan dukungan reduced-motion dan ID gradasi unik.
 */
export function CircularProgressRing({
  value,
  size = 112,
  strokeWidth = 6,
  trackStrokeWidth,
  gradient = true,
  centerContent,
  ariaLabel,
  className = "",
}: CircularProgressRingProps) {
  const gradientId = useId();
  const containerRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(containerRef, { once: true, amount: "some" });
  const prefersReducedMotion = useReducedMotion();
  const safeValue = clampPercentage(value);

  const effectiveTrackWidth = trackStrokeWidth ?? Math.max(2, strokeWidth - 2);
  const center = size / 2;
  const radius = Math.max(4, center - Math.max(strokeWidth, effectiveTrackWidth) - 2);
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference * (1 - safeValue / 100);
  const activeOffset = prefersReducedMotion || isInView ? strokeDashoffset : circumference;

  return (
    <div
      ref={containerRef}
      className={`relative shrink-0 ${className}`.trim()}
      style={{ width: size, height: size }}
      role={ariaLabel ? "img" : undefined}
      aria-label={ariaLabel}
    >
      <svg
        className="h-full w-full -rotate-90"
        viewBox={`0 0 ${size} ${size}`}
        aria-hidden="true"
      >
        {gradient && (
          <defs>
            <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="var(--primary)" />
              <stop offset="100%" stopColor="var(--accent-gold)" />
            </linearGradient>
          </defs>
        )}
        <circle
          cx={center}
          cy={center}
          r={radius}
          fill="none"
          stroke="var(--border)"
          strokeWidth={effectiveTrackWidth}
        />
        <motion.circle
          cx={center}
          cy={center}
          r={radius}
          fill="none"
          stroke={gradient ? `url(#${gradientId})` : "var(--primary)"}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={prefersReducedMotion ? false : { strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: activeOffset }}
          transition={
            prefersReducedMotion ? { duration: 0 } : MOTION_TRANSITIONS.progress
          }
        />
      </svg>

      {centerContent && (
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          {centerContent}
        </div>
      )}
    </div>
  );
}
