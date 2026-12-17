import type { ReactNode } from "react";

export type StatusPillTone = "ok" | "warning" | "rose" | "primary" | "muted";

type StatusPillProps = {
  children: ReactNode;
  tone?: StatusPillTone;
  className?: string;
};

const TONE_CLASSES: Record<StatusPillTone, string> = {
  ok: "bg-status-ok-soft text-status-ok",
  warning: "bg-accent-gold-soft text-accent-gold",
  rose: "bg-accent-rose-soft text-accent-rose",
  primary: "bg-primary text-primary-foreground",
  muted: "bg-surface-muted text-secondary-foreground",
};

/**
 * Badge status semantic yang konsisten di Light Mode dan Dark Mode.
 */
export function StatusPill({
  children,
  tone = "muted",
  className = "",
}: StatusPillProps) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11.5px] font-semibold whitespace-nowrap ${TONE_CLASSES[tone]} ${className}`.trim()}
    >
      {children}
    </span>
  );
}
