"use client";

import { useState, type ReactNode } from "react";
import { useReducedMotion } from "motion/react";
import {
  CalendarDays,
  ChevronRight,
  Clock,
  FileText,
  Image as ImageIcon,
  ListChecks,
  Mail,
  MapPin,
  Moon,
  PiggyBank,
  Plane,
  Settings,
  StickyNote,
  Store,
  Sun,
} from "lucide-react";
import { formatCompactRupiah } from "../../data/planner";
import { CalendarIcon, GiftIcon } from "../IosIcons";
import type { MenuKey } from "../Sidebar";
import { useTheme } from "../ThemeProvider";
import { BackButton } from "../ui";
import {
  AnimatedCollapse,
  AnimatedNumber,
  AnimatedPercentage,
  MOTION_TRANSITIONS,
  motion,
} from "../motion";

type MenuDashboardViewProps = {
  coupleName: string;
  coupleInitials: string;
  weddingDate: string;
  akadTime: string;
  receptionTime: string;
  venueLabel: string;
  daysRemaining: number;
  readinessScore: number;
  schedulesCount: number;
  collectedFund: number;
  fundPct: number;
  seserahanBoughtCount: number;
  seserahanTotalCount: number;
  surveyVendorCount: number;
  bookedVendorCount: number;
  attendingGuestsCount: number;
  completedTasks: number;
  totalTasks: number;
  hariHOpen?: boolean;
  onHariHOpenChange?: (open: boolean) => void;
  backLabel?: string;
  onBack?: () => void;
  onBackToBeranda: () => void;
  onSelectMenu: (
    menu: MenuKey,
    options?: { anggaranTab?: "budgeting" | "dana" | "pembayaran" }
  ) => void;
  onShowToast: (message: string) => void;
};

function formatShortWeddingDate(weddingDate: string): string {
  if (!weddingDate) return "Tanggal belum diatur";
  const parsed = new Date(`${weddingDate}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return "Tanggal belum diatur";
  return parsed.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

type ExtraFeatureItem = {
  icon: ReactNode;
  iconBg: string;
  title: string;
  subtitle: string;
  onClick: () => void;
};

/**
 * Halaman Menu Dashboard (Menu utama) sesuai desain Stitch dengan data aplikasi aktual.
 */
export default function MenuDashboardView({
  coupleName,
  coupleInitials,
  weddingDate,
  akadTime,
  receptionTime,
  venueLabel,
  daysRemaining,
  readinessScore,
  schedulesCount,
  collectedFund,
  fundPct,
  seserahanBoughtCount,
  seserahanTotalCount,
  surveyVendorCount,
  bookedVendorCount,
  attendingGuestsCount,
  completedTasks,
  totalTasks,
  hariHOpen,
  onHariHOpenChange,
  backLabel = "Kembali ke Beranda",
  onBack,
  onBackToBeranda,
  onSelectMenu,
}: MenuDashboardViewProps) {
  const { theme, setTheme } = useTheme();
  const prefersReducedMotion = useReducedMotion();

  const [internalHariHDetail, setInternalHariHDetail] = useState(false);
  const showHariHDetail = hariHOpen ?? internalHariHDetail;
  const setShowHariHDetail = (
    nextOrUpdater: boolean | ((prev: boolean) => boolean)
  ) => {
    const resolved =
      typeof nextOrUpdater === "function"
        ? nextOrUpdater(showHariHDetail)
        : nextOrUpdater;
    setInternalHariHDetail(resolved);
    onHariHOpenChange?.(resolved);
  };

  const shortDate = formatShortWeddingDate(weddingDate);

  const coreModules: {
    title: string;
    subtitle: ReactNode;
    iconBg: string;
    icon: ReactNode;
    onClick: () => void;
  }[] = [
    {
      title: "Kalender",
      subtitle: (
        <>
          <AnimatedNumber
            value={schedulesCount}
            formatter={(v) => String(Math.round(v))}
          />{" "}
          agenda terjadwal
        </>
      ),
      iconBg: "bg-status-ok-soft text-foreground",
      icon: <CalendarIcon className="h-[18px] w-[18px]" />,
      onClick: () => onSelectMenu("jadwal"),
    },
    {
      title: "Tabungan",
      subtitle: (
        <>
          <AnimatedNumber
            value={collectedFund}
            formatter={formatCompactRupiah}
          />{" "}
          · <AnimatedPercentage value={fundPct} />
        </>
      ),
      iconBg: "bg-accent-gold-soft text-[#5C4212] dark:text-[#F4E9D0]",
      icon: <PiggyBank className="h-[18px] w-[18px]" strokeWidth={1.8} />,
      onClick: () => onSelectMenu("anggaran", { anggaranTab: "dana" }),
    },
    {
      title: "Seserahan",
      subtitle: (
        <>
          <AnimatedNumber
            value={seserahanBoughtCount}
            formatter={(v) => String(Math.round(v))}
          />{" "}
          dari{" "}
          <AnimatedNumber
            value={seserahanTotalCount}
            formatter={(v) => String(Math.round(v))}
          />{" "}
          item
        </>
      ),
      iconBg: "bg-accent-rose-soft text-[#5E2B20] dark:text-[#F3E1DB]",
      icon: <GiftIcon className="h-[18px] w-[18px]" />,
      onClick: () => onSelectMenu("seserahan"),
    },
    {
      title: "Vendor",
      subtitle: (
        <>
          <AnimatedNumber
            value={bookedVendorCount}
            formatter={(v) => String(Math.round(v))}
          />{" "}
          vendor dipesan
        </>
      ),
      iconBg: "bg-accent-gold-soft text-[#5C4212] dark:text-[#F4E9D0]",
      icon: <Store className="h-[18px] w-[18px]" strokeWidth={1.8} />,
      onClick: () => onSelectMenu("vendor"),
    },
    {
      title: "Tamu & RSVP",
      subtitle: (
        <>
          <AnimatedNumber
            value={attendingGuestsCount}
            formatter={(v) => String(Math.round(v))}
          />{" "}
          tamu hadir
        </>
      ),
      iconBg: "bg-accent-rose-soft text-[#5E2B20] dark:text-[#F3E1DB]",
      icon: <Mail className="h-[18px] w-[18px]" strokeWidth={1.8} />,
      onClick: () => onSelectMenu("tamu"),
    },
    {
      title: "Checklist",
      subtitle: (
        <>
          <AnimatedNumber
            value={completedTasks}
            formatter={(v) => String(Math.round(v))}
          />{" "}
          dari{" "}
          <AnimatedNumber
            value={totalTasks}
            formatter={(v) => String(Math.round(v))}
          />{" "}
          selesai
        </>
      ),
      iconBg: "bg-accent-gold-soft text-[#5C4212] dark:text-[#F4E9D0]",
      icon: <ListChecks className="h-[18px] w-[18px]" strokeWidth={1.8} />,
      onClick: () => onSelectMenu("aktivitas"),
    },
  ];

  const extraFeatures: ExtraFeatureItem[] = [
    {
      icon: <ImageIcon className="h-[18px] w-[18px]" strokeWidth={1.8} />,
      iconBg:
        "border-accent-rose/30 bg-accent-rose-soft text-[#5E2B20] dark:text-[#F3E1DB]",
      title: "Moodboard",
      subtitle: "Simpan inspirasi foto & konsep acara",
      onClick: () => onSelectMenu("moodboard"),
    },
    {
      icon: <StickyNote className="h-[18px] w-[18px]" strokeWidth={1.8} />,
      iconBg:
        "border-accent-sage/35 bg-status-ok-soft text-status-ok",
      title: "Catatan",
      subtitle: "Catatan penting, ide, dan arsip diskusi",
      onClick: () => onSelectMenu("catatan"),
    },
    {
      icon: <FileText className="h-[18px] w-[18px]" strokeWidth={1.8} />,
      iconBg:
        "border-accent-gold/40 bg-accent-gold-soft text-[#5C4212] dark:text-[#F4E9D0]",
      title: "Dokumen",
      subtitle: "Simpan PDF & foto KUA, KTP/KK, kontrak",
      onClick: () => onSelectMenu("dokumen"),
    },
    {
      icon: <Plane className="h-[18px] w-[18px]" strokeWidth={1.8} />,
      iconBg:
        "border-accent-sage/35 bg-status-ok-soft text-status-ok",
      title: "Bulan Madu",
      subtitle: "Destinasi, itinerary, checklist & anggaran",
      onClick: () => onSelectMenu("bulan-madu"),
    },
    {
      icon: <Settings className="h-[18px] w-[18px]" strokeWidth={1.8} />,
      iconBg:
        "border-border bg-surface-subtle text-secondary-foreground",
      title: "Pengaturan",
      subtitle: "Profil pasangan, tampilan & backup data",
      onClick: () => onSelectMenu("pengaturan"),
    },
  ];

  return (
    <div className="flex flex-col gap-[18px]">
      {/* Top Bar */}
      <header className="flex items-center justify-between gap-3">
        <BackButton
          onClick={onBack ?? onBackToBeranda}
          label={backLabel}
        />

        <h1 className="font-serif text-[22px] font-normal leading-[26px] tracking-[-0.1px] text-foreground">
          Menu utama
        </h1>

        <motion.button
          type="button"
          onClick={() => setTheme(theme === "light" ? "dark" : "light")}
          aria-label={theme === "light" ? "Aktifkan Dark Mode" : "Aktifkan Light Mode"}
          title={theme === "light" ? "Dark Mode" : "Light Mode"}
          whileTap={{ scale: 0.9, rotate: 15 }}
          transition={MOTION_TRANSITIONS.micro}
          className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-border bg-surface text-foreground transition hover:border-accent-sage focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-sage"
        >
          {theme === "light" ? (
            <Moon className="h-[18px] w-[18px]" strokeWidth={1.8} />
          ) : (
            <Sun className="h-[18px] w-[18px]" strokeWidth={1.8} />
          )}
        </motion.button>
      </header>

      {/* Couple Compact Summary */}
      <motion.section
        initial={prefersReducedMotion ? false : { opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={
          prefersReducedMotion ? { duration: 0 } : MOTION_TRANSITIONS.page
        }
        aria-label="Ringkasan pasangan"
        className="flex w-full items-center gap-3 rounded-2xl border border-border bg-surface p-4 transition-colors hover:border-accent-sage/50"
      >
        <div className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-accent-gold bg-accent-gold-soft font-serif text-[15px] font-semibold italic leading-none text-[#5C4212] dark:text-[#F4E9D0]">
          {coupleInitials}
        </div>

        <div className="min-w-0 flex-1">
          <h2 className="truncate font-serif text-[19px] font-medium leading-[24px] text-foreground">
            {coupleName}
          </h2>
          <p className="truncate text-[13px] leading-[19px] text-secondary-foreground tabular-nums-wedding">
            {weddingDate ? (
              <>
                {shortDate} ·{" "}
                <AnimatedNumber
                  value={daysRemaining}
                  formatter={(v) => String(Math.round(v))}
                />{" "}
                hari lagi
              </>
            ) : (
              "Tanggal belum diatur · Atur di Pengaturan"
            )}
          </p>
        </div>

        <span className="shrink-0 rounded-full bg-status-ok-soft px-2.5 py-1 text-[11.5px] font-semibold leading-[14px] tracking-[0.1px] text-status-ok tabular-nums-wedding">
          <AnimatedNumber
            value={readinessScore}
            formatter={(v) => String(Math.round(v))}
          />
          /100
        </span>
      </motion.section>

      {/* Detail Hari-H (Collapse saat kartu Hari-H ditekan) */}
      <AnimatedCollapse isOpen={showHariHDetail}>
        <section
          aria-label="Informasi Hari-H"
          className="rounded-2xl border border-border bg-surface p-4"
        >
          <div className="mb-2 flex items-center justify-between gap-2">
            <h3 className="text-sm font-semibold text-foreground">
              Informasi Hari-H
            </h3>
            <button
              type="button"
              onClick={() => onSelectMenu("jadwal")}
              className="text-xs font-medium text-primary transition hover:opacity-80"
            >
              Lihat jadwal →
            </button>
          </div>
          <div className="space-y-1.5 text-xs text-secondary-foreground">
            <p className="flex items-center gap-2">
              <CalendarDays className="h-4 w-4 shrink-0 text-accent-sage" />
              <span>Tanggal: {shortDate}</span>
            </p>
            <p className="flex items-center gap-2">
              <Clock className="h-4 w-4 shrink-0 text-accent-sage" />
              <span>
                Akad &amp; Resepsi:{" "}
                {akadTime || receptionTime
                  ? [
                    akadTime ? `Akad ${akadTime} WIB` : null,
                    receptionTime ? `Resepsi ${receptionTime} WIB` : null,
                  ]
                    .filter(Boolean)
                    .join(" • ")
                  : "Belum diatur"}
              </span>
            </p>
            <p className="flex items-center gap-2">
              <MapPin className="h-4 w-4 shrink-0 text-accent-sage" />
              <span>Lokasi: {venueLabel || "Belum diatur"}</span>
            </p>
          </div>
        </section>
      </AnimatedCollapse>

      {/* Core Menu Grid */}
      <section className="flex flex-col gap-3" aria-label="Menu persiapan utama">
        <div className="flex items-baseline justify-between gap-2">
          <h2 className="font-serif text-[19px] font-medium leading-[24px] text-foreground">
            Persiapan utama
          </h2>
          <span className="text-[13px] leading-[19px] text-secondary-foreground">
            6 modul
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2.5 md:grid-cols-4">
          {coreModules.map((mod) => (
            <motion.button
              key={mod.title}
              type="button"
              onClick={mod.onClick}
              whileTap={{ scale: 0.96 }}
              transition={MOTION_TRANSITIONS.micro}
              className="flex min-w-0 flex-col gap-1 rounded-xl border border-border bg-surface p-3 text-left transition duration-150 md:hover:-translate-y-0.5 hover:border-accent-sage/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-sage"
            >
              <span
                className={`grid h-9 w-9 place-items-center rounded-full ${mod.iconBg}`}
              >
                {mod.icon}
              </span>
              <span className="mt-0.5 truncate text-[15px] font-semibold leading-[22px] text-foreground">
                {mod.title}
              </span>
              <span className="truncate text-[13px] leading-[19px] text-secondary-foreground tabular-nums-wedding">
                {mod.subtitle}
              </span>
            </motion.button>
          ))}
        </div>
      </section>

      {/* Fitur Lainnya List */}
      <section className="flex flex-col gap-2" aria-label="Fitur lainnya">
        <div className="flex items-baseline justify-between gap-2">
          <h2 className="font-serif text-[19px] font-medium leading-[24px] text-foreground">
            Fitur lainnya
          </h2>
          <span className="text-[13px] leading-[19px] text-secondary-foreground">
            Alat tambahan
          </span>
        </div>

        <ul className="divide-y divide-border border-y border-border">
          {extraFeatures.map((item) => (
            <li key={item.title}>
              <motion.button
                type="button"
                onClick={item.onClick}
                whileTap={{ scale: 0.985 }}
                transition={MOTION_TRANSITIONS.micro}
                className="flex w-full items-center gap-3 px-1 py-3.5 text-left transition-colors hover:bg-surface-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-sage"
              >
                <span
                  className={`grid h-10 w-10 shrink-0 place-items-center rounded-full border ${item.iconBg}`}
                >
                  {item.icon}
                </span>

                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[15px] font-semibold leading-[22px] text-foreground">
                    {item.title}
                  </span>
                  <span className="block truncate text-[13px] leading-[19px] text-secondary-foreground">
                    {item.subtitle}
                  </span>
                </span>

                <ChevronRight
                  className="h-[18px] w-[18px] shrink-0 text-secondary-foreground"
                  strokeWidth={1.8}
                />
              </motion.button>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
