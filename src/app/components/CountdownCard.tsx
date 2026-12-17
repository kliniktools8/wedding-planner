
"use client";

import {
  AnimatePresence,
  MOTION_TRANSITIONS,
  motion,
} from "./motion";
import { CircularProgressRing } from "./ui";

type CountdownCardProps = {
  totalDays: number;
  coupleName?: string;
  weddingDate?: string;
  venueLabel?: string;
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
}: CountdownCardProps) {
  const safeDays = Math.max(0, totalDays);
  // Progres visual cincin countdown: penuh saat mendekati hari-H jika tanggal sudah diatur
  const ringPercentage = weddingDate
    ? Math.max(6, Math.min(100, Math.round((1 - Math.min(safeDays, 365) / 365) * 100)))
    : 0;

  const dateText = formatWeddingDateLabel(weddingDate);
  const metaLine = venueLabel ? `${dateText} \u00A0|\u00A0 ${venueLabel}` : dateText;

  return (
    <motion.section
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={MOTION_TRANSITIONS.page}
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
        <span className="h-px flex-1 bg-border" />
        <span className="h-2 w-2 rotate-45 border border-accent-gold" />
        <span className="h-px flex-1 bg-border" />
      </div>

      <div className="mt-1 flex items-center justify-center">
        <CircularProgressRing
          value={ringPercentage}
          size={112}
          strokeWidth={6}
          trackStrokeWidth={3.5}
          ariaLabel={`${safeDays} hari lagi menuju hari pernikahan`}
          centerContent={
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={safeDays}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={MOTION_TRANSITIONS.listItem}
                className="flex flex-col items-center"
              >
                <span className="font-serif text-[30px] font-normal leading-[34px] tracking-[-0.3px] text-primary tabular-nums-wedding">
                  {safeDays}
                </span>
                <span className="text-[11.5px] font-semibold leading-[14px] tracking-[0.1px] text-secondary-foreground">
                  hari lagi
                </span>
              </motion.div>
            </AnimatePresence>
          }
        />
      </div>
    </motion.section>
  );
}
