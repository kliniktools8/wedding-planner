"use client";

import { Lightbulb, SlidersHorizontal, Trash2 } from "lucide-react";
import { useReducedMotion } from "motion/react";
import { useId, useMemo, useState } from "react";
import {
  Assignee,
  SavingsDeposit,
  formatCompactRupiah,
  formatRupiah,
} from "../../data/planner";
import {
  AnimatedCollapse,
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
  onQuickDeposit: (amount: number, actor: Assignee, note?: string) => void;
  onSetCollectedFund: (amount: number) => void;
  onUpdateTargetBudget: (amount: number) => void;
  onDeleteDeposit: (id: string) => void;
  onBackToDashboard?: () => void;
};

const QUICK_AMOUNTS = [
  { amount: 500_000, label: "+ Rp 500 rb", featured: false },
  { amount: 1_000_000, label: "+ Rp 1 jt", featured: false },
  { amount: 2_000_000, label: "+ Rp 2 jt", featured: true },
] as const;

const ACTOR_OPTIONS: Assignee[] = ["Bersama", "Adam", "Hawa"];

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
 * setor cepat, edit target/saldo manual, grafik perkembangan berbasis data aktual,
 * rekomendasi mingguan, dan riwayat setoran backward-compatible.
 */
export default function TabunganSection({
  targetBudget,
  collectedFund,
  daysRemaining,
  hasWeddingDate,
  savingsDeposits,
  onQuickDeposit,
  onSetCollectedFund,
  onUpdateTargetBudget,
  onDeleteDeposit,
  onBackToDashboard,
}: TabunganSectionProps) {
  const areaGradientId = useId();
  const prefersReducedMotion = useReducedMotion();
  const [selectedActor, setSelectedActor] = useState<Assignee>("Bersama");
  const [manualFundDraft, setManualFundDraft] = useState<string | null>(null);
  const [showTargetEditor, setShowTargetEditor] = useState(false);
  const [targetDraft, setTargetDraft] = useState<string | null>(null);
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

  const displayedFundInput =
    manualFundDraft !== null ? manualFundDraft : String(collectedFund);
  const displayedTargetInput =
    targetDraft !== null ? targetDraft : String(targetBudget);

  const visibleHistory = showAllHistory
    ? savingsDeposits
    : savingsDeposits.slice(0, 4);

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numeric = Math.max(0, Number(displayedFundInput) || 0);
    onSetCollectedFund(numeric);
    setManualFundDraft(null);
  };

  const handleTargetSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numeric = Math.max(0, Number(displayedTargetInput) || 0);
    onUpdateTargetBudget(numeric);
    setTargetDraft(null);
    setShowTargetEditor(false);
  };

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
        action={
          <motion.button
            type="button"
            onClick={() => {
              setTargetDraft(String(targetBudget));
              setShowTargetEditor((prev) => !prev);
            }}
            aria-expanded={showTargetEditor}
            whileTap={{ scale: 0.96 }}
            transition={MOTION_TRANSITIONS.micro}
            className="inline-flex min-h-10 items-center gap-2 rounded-full border border-border bg-surface px-3.5 text-xs font-semibold text-primary transition hover:border-accent-sage hover:bg-surface-muted"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            Atur Target
          </motion.button>
        }
      />

      {/* Inline Editor Target Anggaran */}
      <AnimatedCollapse isOpen={showTargetEditor}>
        <SectionPanel className="bg-surface-subtle">
          <form
            onSubmit={handleTargetSubmit}
            className="flex flex-col gap-3 sm:flex-row sm:items-end"
          >
            <div className="min-w-0 flex-1">
              <label
                htmlFor="tabungan-target-input"
                className="mb-1.5 block text-xs font-semibold text-foreground"
              >
                Target Dana / Anggaran Pernikahan (Rp)
              </label>
              <input
                id="tabungan-target-input"
                type="text"
                inputMode="numeric"
                value={
                  displayedTargetInput
                    ? `Rp ${Number(displayedTargetInput).toLocaleString("id-ID")}`
                    : ""
                }
                onChange={(e) =>
                  setTargetDraft(e.target.value.replace(/\D/g, ""))
                }
                placeholder="Rp 0"
                className="min-h-11 w-full rounded-xl border border-border bg-surface px-4 text-sm font-medium text-foreground outline-none transition focus:border-primary"
              />
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setTargetDraft(null);
                  setShowTargetEditor(false);
                }}
                className="min-h-11 rounded-xl border border-border px-4 text-xs font-semibold text-secondary-foreground transition hover:bg-surface-muted hover:text-foreground"
              >
                Batal
              </button>
              <motion.button
                type="submit"
                whileTap={{ scale: 0.97 }}
                transition={MOTION_TRANSITIONS.micro}
                className="min-h-11 rounded-xl bg-primary px-5 text-xs font-semibold text-primary-foreground transition hover:bg-primary-hover"
              >
                Simpan Target
              </motion.button>
            </div>
          </form>
        </SectionPanel>
      </AnimatedCollapse>

      {/* Hero Total Tabungan + Circular Progress + Progress Bar + 3 Stats */}
      <SectionPanel variant="hero" ariaLabel="Total tabungan">
        <div className="flex items-center justify-between gap-3 sm:gap-4">
          <div className="min-w-0 flex-1">
            <p className="text-xs font-medium text-muted-foreground">
              Dana Terkumpul
            </p>
            <p className="mt-1 font-serif text-2xl font-normal leading-tight text-foreground tabular-nums-wedding sm:text-4xl">
              {formatCompactRupiah(collectedFund)}
            </p>
            <p className="mt-0.5 truncate text-xs text-muted-foreground tabular-nums-wedding">
              {formatRupiah(collectedFund)}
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
                    {formatCompactRupiah(shortageFund)}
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
              {formatCompactRupiah(targetBudget)}
            </p>
            <p className="mt-0.5 text-[11px] leading-tight text-muted-foreground">
              Target
            </p>
          </div>

          <div className="min-w-0 px-2">
            <p className="font-serif text-sm font-medium leading-tight text-status-ok tabular-nums-wedding sm:text-lg">
              {formatCompactRupiah(collectedFund)}
            </p>
            <p className="mt-0.5 text-[11px] leading-tight text-muted-foreground">
              Terkumpul
            </p>
          </div>

          <div className="min-w-0 pl-2">
            <p className="font-serif text-sm font-medium leading-tight text-accent-gold tabular-nums-wedding sm:text-lg">
              {shortageFund === 0 ? "Lunas" : formatCompactRupiah(shortageFund)}
            </p>
            <p className="mt-0.5 text-[11px] leading-tight text-muted-foreground">
              Kurang
            </p>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 border-t border-divider pt-2.5 text-[11px] text-muted-foreground">
          <span>
            Bulan ini:{" "}
            <strong className="font-semibold text-foreground tabular-nums-wedding">
              {formatCompactRupiah(depositedThisMonth)}
            </strong>
          </span>
          <span>
            Target/minggu:{" "}
            <strong className="font-semibold text-foreground tabular-nums-wedding">
              {shortageFund === 0
                ? "Tercapai"
                : weeklyNeeded > 0
                  ? formatCompactRupiah(weeklyNeeded)
                  : "—"}
            </strong>
          </span>
          <span>
            {hasWeddingDate ? (
              <>
                <strong className="font-semibold text-foreground tabular-nums-wedding">
                  {daysRemaining}
                </strong>{" "}
                hari lagi
              </>
            ) : (
              "Atur tanggal nikah"
            )}
          </span>
        </div>
      </SectionPanel>

      {/* Setor Cepat */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-medium text-secondary-foreground">
            Penyetor:
          </p>
          <div className="flex items-center gap-1.5">
            {ACTOR_OPTIONS.map((actor) => {
              const active = selectedActor === actor;
              return (
                <button
                  key={actor}
                  type="button"
                  onClick={() => setSelectedActor(actor)}
                  aria-pressed={active}
                  className={`min-h-8 rounded-full border px-3 text-xs font-medium transition ${
                    active
                      ? "border-primary bg-surface-muted font-semibold text-foreground"
                      : "border-border bg-surface text-secondary-foreground hover:border-accent-sage"
                  }`}
                >
                  {actor}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2 sm:gap-3">
          {QUICK_AMOUNTS.map((item) => (
            <motion.button
              key={item.amount}
              type="button"
              onClick={() => {
                setManualFundDraft(null);
                onQuickDeposit(item.amount, selectedActor);
              }}
              whileTap={{ scale: 0.96 }}
              transition={MOTION_TRANSITIONS.micro}
              className={`min-h-11 rounded-full border px-2 text-xs font-semibold transition sm:text-sm ${
                item.featured
                  ? "border-transparent bg-primary text-primary-foreground hover:bg-primary-hover"
                  : "border-border bg-surface text-primary hover:border-accent-sage hover:bg-surface-muted"
              }`}
            >
              {item.label}
            </motion.button>
          ))}
        </div>

        <p className="text-center text-xs text-muted-foreground">
          Ketuk untuk setor cepat sebagai{" "}
          <span className="font-semibold text-foreground">{selectedActor}</span>
        </p>
      </div>

      {/* Grafik Perkembangan Tabungan */}
      <section aria-label="Grafik perkembangan tabungan">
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

            <line
              x1="12"
              y1={chartModel.targetLineY}
              x2="308"
              y2={chartModel.targetLineY}
              stroke="var(--accent-gold)"
              strokeDasharray="4 4"
              strokeWidth="1"
            />
            <text
              x="12"
              y={Math.max(11, chartModel.targetLineY - 5)}
              fill="var(--muted-foreground)"
              fontSize="10"
            >
              Target {formatCompactRupiah(targetBudget)}
            </text>

            <motion.path
              d={chartModel.areaPath}
              fill={`url(#${areaGradientId})`}
              initial={prefersReducedMotion ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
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
              animate={{ pathLength: 1, opacity: 1 }}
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
                  animate={{ scale: 1, opacity: 1 }}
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
                  animate={{ opacity: 1, y: 0 }}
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

      {/* Perbarui Dana Manual (kompatibel & sinkron dengan total dana) */}
      <SectionPanel>
        <h3 className="text-sm font-bold text-foreground">
          Perbarui Total Dana Manual
        </h3>
        <p className="mt-0.5 text-xs text-secondary-foreground">
          Ubah nominal saldo total secara langsung jika terjadi koreksi dari luar catatan setoran.
        </p>

        <form
          onSubmit={handleManualSubmit}
          className="mt-3 grid grid-cols-1 items-center gap-3 sm:grid-cols-[minmax(0,385px)_auto]"
        >
          <input
            type="text"
            inputMode="numeric"
            value={
              displayedFundInput
                ? `Rp ${Number(displayedFundInput).toLocaleString("id-ID")}`
                : ""
            }
            onChange={(e) => {
              const value = e.target.value.replace(/\D/g, "");
              setManualFundDraft(value);
            }}
            placeholder="Rp 0"
            className="min-h-11 w-full rounded-xl border border-border bg-surface-subtle px-4 text-sm font-medium text-foreground outline-none transition focus:border-primary"
          />

          <motion.button
            type="submit"
            whileTap={{ scale: 0.98 }}
            transition={MOTION_TRANSITIONS.micro}
            className="min-h-11 w-fit rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground transition hover:bg-primary-hover"
          >
            Simpan Dana
          </motion.button>
        </form>
      </SectionPanel>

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
            description="Saldo awal Anda tetap aman tersimpan. Gunakan tombol Setor Cepat di atas untuk mulai mencatat riwayat setoran."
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
                    className={`shrink-0 text-sm font-semibold tabular-nums-wedding ${
                      isAdjustment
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
