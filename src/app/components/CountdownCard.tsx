
"use client";

import {
  AnimatePresence,
  MOTION_TRANSITIONS,
  motion,
} from "./motion";

type CountdownCardProps = {
  totalDays: number;
};

export default function CountdownCard({ totalDays }: CountdownCardProps) {
  const safeDays = Math.max(0, totalDays);

  const months = Math.floor(safeDays / 30);
  const weeks = Math.floor(safeDays / 7);
  const days = safeDays % 7;

  const pad = (value: number) => String(value).padStart(2, "0");

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={MOTION_TRANSITIONS.page}
      className="relative h-[230px] min-h-0 w-full min-w-0 overflow-hidden rounded-3xl bg-gradient-to-br from-[#0F3D2E] via-[#1B513E] to-[#3B6B54] p-3 text-[#FAF9F6] shadow-sm md:h-[320px] md:p-5"
    >
      <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-[#D4AF37]/15 blur-2xl" />
      <div className="pointer-events-none absolute -bottom-12 -left-10 h-36 w-36 rounded-full bg-[#E8EFE6]/15 blur-2xl" />

      <div className="relative flex h-full flex-col items-center justify-center text-center">
        <AnimatePresence mode="wait" initial={false}>
          <motion.p
            key={safeDays}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={MOTION_TRANSITIONS.listItem}
            className="text-2xl font-bold tracking-tight md:text-4xl"
          >
            {safeDays} Hari
          </motion.p>
        </AnimatePresence>

        <p className="mt-0.5 text-xs text-[#E8EFE6]/90 md:mt-1 md:text-sm">
          menuju hari bahagia Anda.
        </p>

        <div className="mt-3 grid w-full max-w-md grid-cols-3 gap-2 sm:mt-5 sm:gap-3">
          {[
            { value: months, label: "BULAN" },
            { value: weeks, label: "MINGGU" },
            { value: days, label: "HARI" },
          ].map((item) => (
            <div
              key={item.label}
              className="rounded-2xl border border-[#E8EFE6]/20 bg-white/10 px-2 py-2 backdrop-blur-sm sm:py-3"
            >
              <AnimatePresence mode="wait" initial={false}>
                <motion.p
                  key={`${item.label}-${item.value}`}
                  initial={{ opacity: 0, y: 3 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -3 }}
                  transition={MOTION_TRANSITIONS.listItem}
                  className="text-xl font-bold tracking-wide md:text-2xl"
                >
                  {pad(item.value)}
                </motion.p>
              </AnimatePresence>
              <p className="mt-1 text-[10px] font-semibold tracking-[0.15em] text-[#D4AF37]">
                {item.label}
              </p>
            </div>
          ))}
        </div>
      </div>
    </motion.div>
  );
}
