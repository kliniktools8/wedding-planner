
"use client";

import { useReducedMotion } from "motion/react";
import {
  AnimatedNumber,
  MOTION_TRANSITIONS,
  motion,
} from "./motion";
import { CircularProgressRing } from "./ui";

type CountdownCardProps = {
  totalDays: number;
  coupleName?: string;
  weddingDate?: string;
  venueLabel?: string;
  hydrated?: boolean;
};

function formatWeddingDateLabel(weddingDate?: string): string {
  if (!weddingDate) return "Tanggal pernikahan belum diatur";
  const parsed = new Date(`${weddingDate}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return "Tanggal pernikahan belum diatur";
  return parsed.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function renderCoupleTitle(coupleName: string) {
  const parts = coupleName.split(/\s*&\s*/);
  if (parts.length !== 2) {
    return coupleName;
  }

  return (
    <>
      {parts[0]}{" "}
      <em className="font-normal not-italic text-accent-gold">&amp;</em>{" "}
      {parts[1]}
    </>
  );
}

/**
 * Hero pasangan & hitung mundur pernikahan bergaya editorial tanpa bingkai kartu berat.
 */
export default function CountdownCard({
  totalDays,
  coupleName = "Adam & Hawa",
  weddingDate,
  venueLabel,
  hydrated = true,
}: CountdownCardProps) {
  const prefersReducedMotion = useReducedMotion();
  const safeDays = Math.max(0, totalDays);
  // Progres visual cincin countdown: penuh saat mendekati hari-H jika tanggal sudah diatur
  const ringPercentage = weddingDate
    ? Math.max(6, Math.min(100, Math.round((1 - Math.min(safeDays, 365) / 365) * 100)))
    : 0;

  const dateText = formatWeddingDateLabel(weddingDate);
  const metaLine = venueLabel ? `${dateText} \u00A0|\u00A0 ${venueLabel}` : dateText;

  return (
    <motion.section
      initial={prefersReducedMotion ? false : { opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={prefersReducedMotion ? { duration: 0 } : MOTION_TRANSITIONS.page}
      aria-label="Hitung mundur pernikahan"
      className="flex flex-col items-center gap-1.5 py-1 text-center"
    >
      <h1 className="max-w-full break-words font-serif text-[32px] font-normal leading-[36px] tracking-[-0.4px] text-foreground text-balance sm:text-[38px] sm:leading-[42px] [overflow-wrap:anywhere]">
        {renderCoupleTitle(coupleName)}
      </h1>

      <p className="max-w-full break-words text-[13px] leading-[19px] text-secondary-foreground [overflow-wrap:anywhere]">
        {metaLine}
      </p>

      {/* Ornamen pemisah berlian emas */}
      <div
        className="my-1 flex w-48 items-center justify-center gap-3"
        aria-hidden="true"
      >
        <motion.span
          initial={prefersReducedMotion ? false : { scaleX: 0, opacity: 0 }}
          animate={{ scaleX: 1, opacity: 1 }}
          transition={
            prefersReducedMotion ? { duration: 0 } : MOTION_TRANSITIONS.progress
          }
          style={{ transformOrigin: "right center" }}
          className="h-px flex-1 bg-border"
        />
        <motion.span
          initial={prefersReducedMotion ? false : { scale: 0.6, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={
            prefersReducedMotion ? { duration: 0 } : MOTION_TRANSITIONS.listItem
          }
          className="h-2 w-2 rotate-45 border border-accent-gold"
        />
        <motion.span
          initial={prefersReducedMotion ? false : { scaleX: 0, opacity: 0 }}
          animate={{ scaleX: 1, opacity: 1 }}
          transition={
            prefersReducedMotion ? { duration: 0 } : MOTION_TRANSITIONS.progress
          }
          style={{ transformOrigin: "left center" }}
          className="h-px flex-1 bg-border"
        />
      </div>

      <div className="mt-1 flex items-center justify-center">
        {hydrated ? (
          <CircularProgressRing
            value={ringPercentage}
            size={112}
            strokeWidth={6}
            trackStrokeWidth={3.5}
            ariaLabel={`${safeDays} hari lagi menuju hari pernikahan`}
            centerContent={
              <div className="flex flex-col items-center">
                <span className="font-serif text-[30px] font-normal leading-[34px] tracking-[-0.3px] text-primary tabular-nums-wedding">
                  <AnimatedNumber
                    value={safeDays}
                    formatter={(v) => String(Math.round(v))}
                  />
                </span>
                <span className="text-[11.5px] font-semibold leading-[14px] tracking-[0.1px] text-secondary-foreground">
                  hari lagi
                </span>
              </div>
            }
          />
        ) : (
          <div
            style={{ width: 112, height: 112 }}
            className="flex flex-col items-center justify-center rounded-full border-[3.5px] border-border"
            aria-hidden="true"
          >
            <span className="font-serif text-[30px] font-normal leading-[34px] tracking-[-0.3px] text-primary tabular-nums-wedding">
              0
            </span>
            <span className="text-[11.5px] font-semibold leading-[14px] tracking-[0.1px] text-secondary-foreground">
              hari lagi
            </span>
          </div>
        )}
      </div>
    </motion.section>
  );
}
