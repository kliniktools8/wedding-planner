"use client";

import { ArrowLeft } from "lucide-react";
import { MOTION_TRANSITIONS, motion } from "../motion";

type BackButtonProps = {
  onClick: () => void;
  label?: string;
  className?: string;
};

/**
 * Tombol navigasi kembali (←) terpusat di pojok kiri atas header halaman.
 * Menggunakan token warna Theme Mode aktif dan ukuran sentuh minimal 40x40px.
 */
export function BackButton({
  onClick,
  label = "Kembali",
  className = "",
}: BackButtonProps) {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      whileTap={{ scale: 0.94 }}
      transition={MOTION_TRANSITIONS.micro}
      className={`grid h-10 w-10 shrink-0 place-items-center rounded-full border border-border bg-surface text-foreground transition hover:border-accent-sage hover:bg-surface-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-sage ${className}`.trim()}
    >
      <ArrowLeft className="h-[18px] w-[18px]" strokeWidth={1.9} aria-hidden="true" />
    </motion.button>
  );
}
