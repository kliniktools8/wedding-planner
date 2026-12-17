"use client";

import type { ReactNode } from "react";
import { MOTION_TRANSITIONS, motion } from "../motion";

type PageHeaderProps = {
  title: string;
  subtitle?: string;
  action?: ReactNode;
  backAction?: {
    label: string;
    onClick: () => void;
  };
  className?: string;
};

/**
 * Header halaman standar dengan judul serif, subjudul sekunder, tombol kembali opsional, dan slot aksi.
 */
export function PageHeader({
  title,
  subtitle,
  action,
  backAction,
  className = "",
}: PageHeaderProps) {
  return (
    <div className={`flex flex-wrap items-end justify-between gap-3 ${className}`.trim()}>
      <div className="flex min-w-0 flex-1 items-center gap-3">
        {backAction && (
          <motion.button
            type="button"
            onClick={backAction.onClick}
            aria-label={backAction.label}
            whileTap={{ scale: 0.94 }}
            transition={MOTION_TRANSITIONS.micro}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-border bg-surface text-foreground transition hover:bg-surface-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-sage"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-5 w-5"
              aria-hidden="true"
            >
              <path d="M15 5l-7 7 7 7" />
            </svg>
          </motion.button>
        )}

        <div className="min-w-0 flex-1">
          <h2 className="max-w-full break-words font-serif text-2xl font-normal leading-tight tracking-tight text-foreground sm:text-3xl [overflow-wrap:anywhere]">
            {title}
          </h2>
          {subtitle && (
            <p className="mt-1 max-w-full break-words text-xs text-secondary-foreground sm:text-sm [overflow-wrap:anywhere]">
              {subtitle}
            </p>
          )}
        </div>
      </div>

      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
