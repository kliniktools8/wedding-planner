"use client";

import { Lightbulb, Trash2 } from "lucide-react";
import { useInView, useReducedMotion } from "motion/react";
import { useId, useMemo, useRef, useState } from "react";
import {
  SavingsDeposit,
  formatCompactRupiah,
  formatRupiah,
} from "../../data/planner";
import {
  AnimatedNumber,
  AnimatedPercentage,
  MOTION_EASINGS,
  MOTION_TRANSITIONS,
  motion,
} from "../motion";
import {
  CircularProgressRing,
  EmptyState,
  PageHeader,
  ProgressTrack,
  SectionPanel,
  StatusPill,
} from "../ui";

type TabunganSectionProps = {
  targetBudget: number;
  collectedFund: number;
  daysRemaining: number;
  hasWeddingDate: boolean;
  savingsDeposits: SavingsDeposit[];
  onDeleteDeposit: (id: string) => void;
  onBackToDashboard?: () => void;
};

const SHORT_MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "Mei",
  "Jun",
  "Jul",
  "Agu",
  "Sep",
  "Okt",
  "Nov",
  "Des",
];

function getCurrentMonthKey(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
}

function formatShortDateId(dateStr: string): string {
  const parsed = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return parsed.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

/**
 * Panel Tabungan (Dana Nikah) yang menampilkan progres menuju target,
 * grafik perkembangan berbasis data aktual, rekomendasi mingguan,
 * dan riwayat setoran (penambahan setoran dipusatkan di tombol `+` bawah).
 */
export default function TabunganSection({
  targetBudget,
  collectedFund,
  daysRemaining,
  hasWeddingDate,
  savingsDeposits,
  onDeleteDeposit,
  onBackToDashboard,
}: TabunganSectionProps) {
  const areaGradientId = useId();
  const chartRef = useRef<HTMLDivElement>(null);
  const chartInView = useInView(chartRef, { once: true, amount: "some" });
  const prefersReducedMotion = useReducedMotion();
  const [showAllHistory, setShowAllHistory] = useState(false);

  const shortageFund = Math.max(0, targetBudget - collectedFund);
  const fundPct =
    targetBudget > 0
      ? Math.min(100, Math.round((collectedFund / targetBudget) * 100))
      : 0;

  const currentMonthKey = getCurrentMonthKey();

  const depositedThisMonth = useMemo(
    () =>
      savingsDeposits
        .filter(
          (d) =>
            d.kind !== "adjustment" &&
            d.amount > 0 &&
            d.date.startsWith(currentMonthKey)
        )
        .reduce((sum, d) => sum + d.amount, 0),
    [savingsDeposits, currentMonthKey]
  );

  const weeklyNeeded = useMemo(() => {
    if (shortageFund <= 0 || !hasWeddingDate || daysRemaining <= 0) return 0;
    return Math.ceil(shortageFund / Math.max(1, daysRemaining / 7));
  }, [shortageFund, hasWeddingDate, daysRemaining]);

  // Hitung 6 bulan terakhir secara mundur dari saldo aktual collectedFund
  // agar data lama tanpa riwayat setoran tetap akurat tanpa angka palsu.
  const chartModel = useMemo(() => {
    const now = new Date();
    const buckets: { key: string; label: string; year: number }[] = [];

    for (let offset = 5; offset >= 0; offset -= 1) {
      const d = new Date(now.getFullYear(), now.getMonth() - offset, 1);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
      buckets.push({
        key,
        label: SHORT_MONTHS[d.getMonth()],
        year: d.getFullYear(),
      });
    }

    const netByMonth = new Map<string, number>();
    for (const entry of savingsDeposits) {
      const monthKey = entry.date.slice(0, 7);
      netByMonth.set(monthKey, (netByMonth.get(monthKey) ?? 0) + entry.amount);
    }

    const values: number[] = new Array(buckets.length).fill(collectedFund);
    let runningBalance = collectedFund;
    for (let idx = buckets.length - 1; idx >= 0; idx -= 1) {
      values[idx] = Math.max(0, runningBalance);
      const monthNet = netByMonth.get(buckets[idx].key) ?? 0;
      runningBalance = Math.max(0, runningBalance - monthNet);
    }

    const maxValue = Math.max(targetBudget, ...values, 1);
    const width = 320;
    const leftX = 20;
    const rightX = 300;
    const topY = 20;
    const bottomY = 98;
    const spanY = bottomY - topY;

    const toY = (val: number) =>
      Math.round((bottomY - (Math.max(0, val) / maxValue) * spanY) * 10) / 10;

    const points = buckets.map((bucket, idx) => {
      const x =
        leftX +
        Math.round(((rightX - leftX) / (buckets.length - 1)) * idx * 10) / 10;
      const y = toY(values[idx]);
      return { x, y, label: bucket.label, value: values[idx] };
    });

    const linePath = points
      .map((pt, idx) => `${idx === 0 ? "M" : "L"}${pt.x} ${pt.y}`)
      .join(" ");
    const areaPath = `${linePath} L${rightX} ${bottomY} L${leftX} ${bottomY}Z`;
    const targetLineY = toY(targetBudget);
    const periodLabel = `${buckets[0].label} – ${buckets[buckets.length - 1].label} ${buckets[buckets.length - 1].year}`;

    return {
      width,
      points,
      linePath,
      areaPath,
      targetLineY,
      periodLabel,
    };
  }, [collectedFund, targetBudget, savingsDeposits]);

  const visibleHistory = showAllHistory
    ? savingsDeposits
    : savingsDeposits.slice(0, 4);

  return (
    <div className="space-y-4">
      <PageHeader
        title="Tabungan"
        subtitle="Pantau dana terkumpul dan target anggaran pernikahan"
        backAction={
          onBackToDashboard
            ? { label: "Kembali ke beranda", onClick: onBackToDashboard }
            : undefined
        }
      />

      {/* Hero Total Tabungan + Circular Progress + Progress Bar + 3 Stats */}
      <SectionPanel variant="hero" ariaLabel="Total tabungan">
        <div className="flex items-center justify-between gap-3 sm:gap-4">
          <div className="min-w-0 flex-1">
            <p className="text-xs font-medium text-muted-foreground">
              Dana Terkumpul
            </p>
            <p className="mt-1 font-serif text-2xl font-normal leading-tight text-foreground tabular-nums-wedding sm:text-4xl">
              <AnimatedNumber
                value={collectedFund}
                formatter={formatCompactRupiah}
              />
            </p>
            <p className="mt-0.5 truncate text-xs text-muted-foreground tabular-nums-wedding">
              <AnimatedNumber value={collectedFund} formatter={formatRupiah} />
            </p>
            <p className="mt-1.5 text-xs text-secondary-foreground">
              {shortageFund === 0 ? (
                <span className="font-semibold text-status-ok">
                  Target {formatCompactRupiah(targetBudget)} telah tercapai!
                </span>
              ) : (
                <>
                  dari target {formatCompactRupiah(targetBudget)}, kurang{" "}
                  <b className="font-semibold text-accent-gold tabular-nums-wedding">
                    <AnimatedNumber
                      value={shortageFund}
                      formatter={formatCompactRupiah}
                    />
                  </b>
                </>
              )}
            </p>
          </div>

          <CircularProgressRing
            value={fundPct}
            size={94}
            strokeWidth={7}
            trackStrokeWidth={5}
            ariaLabel={`Progres tabungan ${fundPct}%`}
            centerContent={
              <span className="font-serif text-xl font-normal text-primary tabular-nums-wedding sm:text-2xl">
                <AnimatedPercentage value={fundPct} />
              </span>
            }
          />
        </div>

        {/* Progress Pencapaian Tabungan */}
        <div className="mt-3.5 space-y-1.5">
          <div className="flex items-center justify-between gap-2 text-[11px]">
            <span className="font-medium text-muted-foreground">
              Persentase pencapaian dana
            </span>
            <span className="font-semibold text-foreground tabular-nums-wedding">
              <AnimatedPercentage value={fundPct} />
            </span>
          </div>
          <ProgressTrack value={fundPct} size="md" variant="gradient" />
        </div>

        <div className="mt-3.5 grid grid-cols-3 divide-x divide-border border-t border-divider pt-3">
          <div className="min-w-0 pr-2">
            <p className="font-serif text-sm font-medium leading-tight text-foreground tabular-nums-wedding sm:text-lg">
              <AnimatedNumber
                value={targetBudget}
                formatter={formatCompactRupiah}
              />
            </p>
            <p className="mt-0.5 text-[11px] leading-tight text-muted-foreground">
              Target
            </p>
          </div>

          <div className="min-w-0 px-2">
            <p className="font-serif text-sm font-medium leading-tight text-status-ok tabular-nums-wedding sm:text-lg">
              <AnimatedNumber
                value={collectedFund}
                formatter={formatCompactRupiah}
              />
            </p>
            <p className="mt-0.5 text-[11px] leading-tight text-muted-foreground">
              Terkumpul
            </p>
          </div>

          <div className="min-w-0 pl-2">
            <p className="font-serif text-sm font-medium leading-tight text-accent-gold tabular-nums-wedding sm:text-lg">
              {shortageFund === 0 ? (
                "Lunas"
              ) : (
                <AnimatedNumber
                  value={shortageFund}
                  formatter={formatCompactRupiah}
                />
              )}
            </p>
            <p className="mt-0.5 text-[11px] leading-tight text-muted-foreground">
              Kurang
            </p>
          </div>
        </div>

        <div className="mt-3 grid grid-cols-3 items-center gap-1 border-t border-divider pt-2.5 text-[10px] text-muted-foreground sm:text-xs">
          <span className="min-w-0 whitespace-nowrap">
            Bulan ini:{" "}
            <strong className="font-semibold text-foreground tabular-nums-wedding">
              <AnimatedNumber
                value={depositedThisMonth}
                formatter={formatCompactRupiah}
              />
            </strong>
          </span>

          <span className="min-w-0 whitespace-nowrap text-center">
            Minggu:{" "}
            <strong className="font-semibold text-foreground tabular-nums-wedding">
              {shortageFund === 0 ? (
                "Tercapai"
              ) : weeklyNeeded > 0 ? (
                <AnimatedNumber
                  value={weeklyNeeded}
                  formatter={formatCompactRupiah}
                />
              ) : (
                "—"
              )}
            </strong>
          </span>

          <span className="min-w-0 whitespace-nowrap text-right">
            {hasWeddingDate ? (
              <>
                <strong className="font-semibold text-foreground tabular-nums-wedding">
                  <AnimatedNumber
                    value={daysRemaining}
                    formatter={(v) => String(Math.round(v))}
                  />
                </strong>{" "}
                hari lagi
              </>
            ) : (
              "Atur tanggal nikah"
            )}
          </span>
        </div>
      </SectionPanel>

      {/* Grafik Perkembangan Tabungan */}
      <section ref={chartRef} aria-label="Grafik perkembangan tabungan">
        <div className="mb-2 flex items-baseline justify-between gap-2">
          <h3 className="font-serif text-lg font-medium text-foreground">
            Perkembangan
          </h3>
          <span className="text-xs text-muted-foreground">
            {chartModel.periodLabel}
          </span>
        </div>

        <SectionPanel variant="warm" className="p-3 sm:p-4">
          <svg
            viewBox={`0 0 ${chartModel.width} 122`}
            className="h-auto w-full"
            role="img"
            aria-label={`Grafik perkembangan tabungan 6 bulan terakhir dengan saldo saat ini ${formatRupiah(collectedFund)}`}
          >
            <defs>
              <linearGradient id={areaGradientId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--accent-gold)" stopOpacity="0.35" />
                <stop offset="100%" stopColor="var(--accent-gold)" stopOpacity="0" />
              </linearGradient>
            </defs>

            <motion.line
              x1="12"
              y1={chartModel.targetLineY}
              x2="308"
              y2={chartModel.targetLineY}
              stroke="var(--accent-gold)"
              strokeDasharray="4 4"
              strokeWidth="1"
              initial={prefersReducedMotion ? false : { opacity: 0 }}
              animate={{ opacity: prefersReducedMotion || chartInView ? 1 : 0 }}
              transition={
                prefersReducedMotion
                  ? { duration: 0 }
                  : { duration: 0.45, ease: MOTION_EASINGS.appleOut }
              }
            />
            <motion.text
              x="12"
              y={Math.max(11, chartModel.targetLineY - 5)}
              fill="var(--muted-foreground)"
              fontSize="10"
              initial={prefersReducedMotion ? false : { opacity: 0 }}
              animate={{ opacity: prefersReducedMotion || chartInView ? 1 : 0 }}
              transition={
                prefersReducedMotion
                  ? { duration: 0 }
                  : { duration: 0.45, delay: 0.1, ease: MOTION_EASINGS.appleOut }
              }
            >
              Target {formatCompactRupiah(targetBudget)}
            </motion.text>

            <motion.path
              d={chartModel.areaPath}
              fill={`url(#${areaGradientId})`}
              initial={prefersReducedMotion ? false : { opacity: 0 }}
              animate={{
                opacity: prefersReducedMotion || chartInView ? 1 : 0,
              }}
              transition={
                prefersReducedMotion
                  ? { duration: 0 }
                  : { duration: 0.65, delay: 0.15, ease: MOTION_EASINGS.appleOut }
              }
            />
            <motion.path
              d={chartModel.linePath}
              fill="none"
              stroke="var(--accent-gold)"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              initial={
                prefersReducedMotion ? false : { pathLength: 0, opacity: 0 }
              }
              animate={
                prefersReducedMotion || chartInView
                  ? { pathLength: 1, opacity: 1 }
                  : { pathLength: 0, opacity: 0 }
              }
              transition={
                prefersReducedMotion
                  ? { duration: 0 }
                  : { duration: 0.85, ease: MOTION_EASINGS.appleOut }
              }
            />

            {chartModel.points.map((pt, idx) => (
              <g key={`${pt.label}-${idx}`}>
                <motion.circle
                  cx={pt.x}
                  cy={pt.y}
                  r={idx === chartModel.points.length - 1 ? 4.5 : 2.5}
                  fill="var(--accent-gold)"
                  initial={
                    prefersReducedMotion ? false : { scale: 0, opacity: 0 }
                  }
                  animate={
                    prefersReducedMotion || chartInView
                      ? { scale: 1, opacity: 1 }
                      : { scale: 0, opacity: 0 }
                  }
                  transition={
                    prefersReducedMotion
                      ? { duration: 0 }
                      : {
                        duration: 0.3,
                        delay: 0.18 + idx * 0.07,
                        ease: MOTION_EASINGS.appleOut,
                      }
                  }
                />
                <motion.text
                  x={pt.x}
                  y="114"
                  textAnchor="middle"
                  fill="var(--muted-foreground)"
                  fontSize="10.5"
                  initial={
                    prefersReducedMotion ? false : { opacity: 0, y: 4 }
                  }
                  animate={
                    prefersReducedMotion || chartInView
                      ? { opacity: 1, y: 0 }
                      : { opacity: 0, y: 4 }
                  }
                  transition={
                    prefersReducedMotion
                      ? { duration: 0 }
                      : {
                        duration: 0.25,
                        delay: 0.12 + idx * 0.06,
                        ease: MOTION_EASINGS.appleOut,
                      }
                  }
                >
                  {pt.label}
                </motion.text>
              </g>
            ))}
          </svg>

          {savingsDeposits.length === 0 && (
            <p className="mt-1 text-center text-[11px] text-muted-foreground">
              Menampilkan saldo dasar aktual ({formatCompactRupiah(collectedFund)}); grafik akan menanjak seiring setoran baru dicatat.
            </p>
          )}
        </SectionPanel>
      </section>

      {/* Rekomendasi Setoran */}
      <div className="flex items-center gap-3 rounded-2xl border border-accent-gold/30 bg-accent-gold-soft px-4 py-3 text-foreground">
        <Lightbulb className="h-5 w-5 shrink-0 text-accent-gold" aria-hidden="true" />
        <p className="text-xs leading-relaxed sm:text-sm">
          {shortageFund === 0 ? (
            "Target tercapai. Tabungan pernikahan sudah memenuhi target."
          ) : hasWeddingDate && weeklyNeeded > 0 ? (
            <>
              Setor sekitar{" "}
              <b className="font-semibold tabular-nums-wedding">
                {formatRupiah(weeklyNeeded)}
              </b>{" "}
              per minggu supaya target {formatCompactRupiah(targetBudget)} tercapai sebelum hari-H.
            </>
          ) : (
            "Atur tanggal pernikahan di menu Pengaturan untuk menghitung rekomendasi setoran mingguan otomatis."
          )}
        </p>
      </div>

      {/* Riwayat Setoran */}
      <section aria-label="Riwayat setoran">
        <div className="mb-2 flex items-baseline justify-between gap-2">
          <h3 className="font-serif text-lg font-medium text-foreground">
            Riwayat Setoran
          </h3>

          {savingsDeposits.length > 4 && (
            <button
              type="button"
              onClick={() => setShowAllHistory((prev) => !prev)}
              className="text-xs font-semibold text-primary transition hover:text-accent-sage"
            >
              {showAllHistory ? "Ringkas" : `Lihat semua (${savingsDeposits.length})`}
            </button>
          )}
        </div>

        {savingsDeposits.length === 0 ? (
          <EmptyState
            title="Belum ada riwayat setoran tercatat"
            description="Saldo awal Anda tetap aman tersimpan. Gunakan tombol tambah (+) di bawah untuk mencatat setoran tabungan."
          />
        ) : (
          <ul className="divide-y divide-divider border-y border-divider">
            {visibleHistory.map((entry) => {
              const isAdjustment = entry.kind === "adjustment";
              const isPositive = entry.amount >= 0;

              return (
                <li
                  key={entry.id}
                  className="flex items-center gap-3 py-3"
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-accent-gold bg-accent-gold-soft font-serif text-sm italic text-accent-gold">
                    {entry.actor.slice(0, 1)}
                  </span>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="truncate text-sm font-medium text-foreground">
                        {entry.note || `Setoran ${entry.actor}`}
                      </p>
                      {isAdjustment && (
                        <StatusPill tone="warning">Penyesuaian</StatusPill>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {formatShortDateId(entry.date)}
                    </p>
                  </div>

                  <span
                    className={`shrink-0 text-sm font-semibold tabular-nums-wedding ${isAdjustment
                      ? "text-accent-gold"
                      : isPositive
                        ? "text-status-ok"
                        : "text-accent-rose"
                      }`}
                  >
                    {isPositive ? "+" : ""}
                    {formatCompactRupiah(entry.amount)}
                  </span>

                  <motion.button
                    type="button"
                    onClick={() => onDeleteDeposit(entry.id)}
                    aria-label={`Hapus catatan ${entry.note || entry.actor}`}
                    whileTap={{ scale: 0.9 }}
                    transition={MOTION_TRANSITIONS.micro}
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition hover:bg-surface-muted hover:text-accent-rose"
                  >
                    <Trash2 className="h-4 w-4" />
                  </motion.button>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}