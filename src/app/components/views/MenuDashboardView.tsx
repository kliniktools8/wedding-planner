"use client";

import { useState } from "react";
import {
  CalendarDays,
  ChevronRight,
  Clock,
  Heart,
  ListChecks,
  Mail,
  MapPin,
  PiggyBank,
  Search,
  SlidersHorizontal,
  Store,
} from "lucide-react";
import { formatCompactRupiah } from "../../data/planner";
import { CalendarIcon, GiftIcon } from "../IosIcons";
import type { MenuKey } from "../Sidebar";
import { BackButton } from "../ui";
import { AnimatedCollapse, MOTION_TRANSITIONS, motion } from "../motion";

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
  initial: string;
  title: string;
  subtitle: string;
  badge?: string;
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
  onShowToast,
}: MenuDashboardViewProps) {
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
  const summarySubtitle = weddingDate
    ? `${shortDate} · ${daysRemaining} hari lagi`
    : "Tanggal belum diatur · Atur di Pengaturan";

  const coreModules = [
    {
      title: "Kalender",
      subtitle: `${schedulesCount} agenda terjadwal`,
      iconBg: "bg-status-ok-soft text-foreground",
      icon: <CalendarIcon className="h-[18px] w-[18px]" />,
      onClick: () => onSelectMenu("jadwal"),
    },
    {
      title: "Tabungan",
      subtitle: `${formatCompactRupiah(collectedFund)} · ${fundPct}%`,
      iconBg: "bg-accent-gold-soft text-[#5C4212] dark:text-[#F4E9D0]",
      icon: <PiggyBank className="h-[18px] w-[18px]" strokeWidth={1.8} />,
      onClick: () => onSelectMenu("anggaran", { anggaranTab: "dana" }),
    },
    {
      title: "Seserahan",
      subtitle: `${seserahanBoughtCount} dari ${seserahanTotalCount} item`,
      iconBg: "bg-accent-rose-soft text-[#5E2B20] dark:text-[#F3E1DB]",
      icon: <GiftIcon className="h-[18px] w-[18px]" />,
      onClick: () => onSelectMenu("seserahan"),
    },
    {
      title: "Survey vendor",
      subtitle: `${surveyVendorCount} dibandingkan`,
      iconBg: "bg-status-ok-soft text-foreground",
      icon: <Search className="h-[18px] w-[18px]" strokeWidth={1.8} />,
      onClick: () => onSelectMenu("vendor"),
    },
    {
      title: "Vendor",
      subtitle: `${bookedVendorCount} vendor dipesan`,
      iconBg: "bg-accent-gold-soft text-[#5C4212] dark:text-[#F4E9D0]",
      icon: <Store className="h-[18px] w-[18px]" strokeWidth={1.8} />,
      onClick: () => onSelectMenu("vendor"),
    },
    {
      title: "Tamu & RSVP",
      subtitle: `${attendingGuestsCount} tamu hadir`,
      iconBg: "bg-accent-rose-soft text-[#5E2B20] dark:text-[#F3E1DB]",
      icon: <Mail className="h-[18px] w-[18px]" strokeWidth={1.8} />,
      onClick: () => onSelectMenu("tamu"),
    },
    {
      title: "Hari-H",
      subtitle:
        akadTime || receptionTime ? "Akad & resepsi" : "Info & jadwal hari-H",
      iconBg: "bg-status-ok-soft text-foreground",
      icon: <Heart className="h-[18px] w-[18px]" strokeWidth={1.8} />,
      onClick: () => {
        setShowHariHDetail((prev) => {
          const next = !prev;
          if (next) onShowToast("Menampilkan info Hari-H");
          return next;
        });
      },
    },
    {
      title: "Checklist",
      subtitle: `${completedTasks} dari ${totalTasks} selesai`,
      iconBg: "bg-accent-gold-soft text-[#5C4212] dark:text-[#F4E9D0]",
      icon: <ListChecks className="h-[18px] w-[18px]" strokeWidth={1.8} />,
      onClick: () => onSelectMenu("aktivitas"),
    },
  ];

  const extraFeatures: ExtraFeatureItem[] = [
    {
      initial: "H",
      title: "Hari-H",
      subtitle:
        akadTime || receptionTime ? "Akad & resepsi" : "Info & jadwal hari-H",
      onClick: () => {
        setShowHariHDetail(true);
        window.scrollTo({ top: 0, behavior: "smooth" });
        onShowToast("Menampilkan info Hari-H");
      },
    },
    {
      initial: "M",
      title: "Mas Kawin & Mahar",
      subtitle: "Catat rincian dan rencana",
      onClick: () => onShowToast("Membuka Mas Kawin & Mahar (segera hadir)"),
    },
    {
      initial: "M",
      title: "Moodboard",
      subtitle: "Kumpulan inspirasi tema",
      badge: "Baru",
      onClick: () => onShowToast("Membuka Moodboard (segera hadir)"),
    },
    {
      initial: "C",
      title: "Catatan",
      subtitle: "Ide dan pesan penting",
      onClick: () => onShowToast("Membuka Catatan (segera hadir)"),
    },
    {
      initial: "D",
      title: "Dokumen",
      subtitle: "KTP, surat nikah, kontrak",
      onClick: () => onShowToast("Membuka Dokumen (segera hadir)"),
    },
    {
      initial: "S",
      title: "Susunan Keluarga",
      subtitle: "Daftar pendamping acara",
      onClick: () => onShowToast("Membuka Susunan Keluarga (segera hadir)"),
    },
    {
      initial: "B",
      title: "Bulan Madu",
      subtitle: "Tujuan, tiket, dan anggaran",
      badge: "Baru",
      onClick: () => onShowToast("Membuka Bulan Madu (segera hadir)"),
    },
    {
      initial: "P",
      title: "Pengaturan",
      subtitle: "Akun, pasangan, notifikasi",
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
          onClick={() => onSelectMenu("pengaturan")}
          aria-label="Pengaturan"
          whileTap={{ scale: 0.95 }}
          transition={MOTION_TRANSITIONS.micro}
          className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-border bg-surface text-foreground transition hover:border-accent-sage focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-sage"
        >
          <SlidersHorizontal className="h-[18px] w-[18px]" strokeWidth={1.8} />
        </motion.button>
      </header>

      {/* Couple Compact Summary */}
      <section
        aria-label="Ringkasan pasangan"
        className="flex w-full items-center gap-3 rounded-2xl border border-border bg-surface p-4"
      >
        <div className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-accent-gold bg-accent-gold-soft font-serif text-[15px] font-semibold italic leading-none text-[#5C4212] dark:text-[#F4E9D0]">
          {coupleInitials}
        </div>

        <div className="min-w-0 flex-1">
          <h2 className="truncate font-serif text-[19px] font-medium leading-[24px] text-foreground">
            {coupleName}
          </h2>
          <p className="truncate text-[13px] leading-[19px] text-secondary-foreground tabular-nums-wedding">
            {summarySubtitle}
          </p>
        </div>

        <span className="shrink-0 rounded-full bg-status-ok-soft px-2.5 py-1 text-[11.5px] font-semibold leading-[14px] tracking-[0.1px] text-status-ok tabular-nums-wedding">
          {readinessScore}/100
        </span>
      </section>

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
            8 modul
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
              className="flex min-w-0 flex-col gap-1 rounded-xl border border-border bg-surface p-3 text-left transition hover:border-accent-sage/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-sage"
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
              <button
                type="button"
                onClick={item.onClick}
                className="flex w-full items-center gap-3 py-3 text-left transition-colors hover:bg-surface-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-sage"
              >
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-accent-gold bg-accent-gold-soft font-serif text-[15px] font-semibold italic leading-none text-[#5C4212] dark:text-[#F4E9D0]">
                  {item.initial}
                </span>

                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[15px] font-semibold leading-[22px] text-foreground">
                    {item.title}
                  </span>
                  <span className="block truncate text-[13px] leading-[19px] text-secondary-foreground">
                    {item.subtitle}
                  </span>
                </span>

                {item.badge ? (
                  <span className="shrink-0 rounded-full bg-accent-gold-soft px-2 py-0.5 text-[11.5px] font-semibold leading-[14px] tracking-[0.1px] text-[#5C4212] dark:text-[#F4E9D0]">
                    {item.badge}
                  </span>
                ) : (
                  <ChevronRight
                    className="h-[18px] w-[18px] shrink-0 text-secondary-foreground"
                    strokeWidth={1.8}
                  />
                )}
              </button>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
