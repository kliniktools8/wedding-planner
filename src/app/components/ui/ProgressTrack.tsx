"use client";

import { AnimatedProgressBar } from "../motion";

export type ProgressTrackVariant = "solid" | "gradient";
export type ProgressTrackSize = "sm" | "md";

type ProgressTrackProps = {
  value: number;
  variant?: ProgressTrackVariant;
  size?: ProgressTrackSize;
  className?: string;
  barClassName?: string;
  triggerInView?: boolean;
};

const SIZE_CLASSES: Record<ProgressTrackSize, string> = {
  sm: "h-1.5",
  md: "h-2.5",
};

const BAR_VARIANT_CLASSES: Record<ProgressTrackVariant, string> = {
  solid: "bg-primary",
  gradient: "progress-gradient",
};

/**
 * Linear progress bar berbasis semantic tokens dengan dukungan animasi dan prefers-reduced-motion.
 */
export function ProgressTrack({
  value,
  variant = "gradient",
  size = "sm",
  className = "",
  barClassName = "",
  triggerInView = true,
}: ProgressTrackProps) {
  return (
    <AnimatedProgressBar
      value={value}
      triggerInView={triggerInView}
      className={`overflow-hidden rounded-full bg-surface-muted ${SIZE_CLASSES[size]} ${className}`.trim()}
      barClassName={`h-full rounded-full ${BAR_VARIANT_CLASSES[variant]} ${barClassName}`.trim()}
    />
  );
}
