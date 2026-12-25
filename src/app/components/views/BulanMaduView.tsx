"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  AlertCircle,
  BedDouble,
  CalendarDays,
  Camera,
  Check,
  Clock,
  Eye,
  MapPin,
  Plane,
  Trash2 as LucideTrash,
  X,
} from "lucide-react";
import type { Variants } from "motion/react";
import {
  getHoneymoonActualCost,
  getHoneymoonEffectiveCost,
  getHoneymoonEstimatedCost,
  type HoneymoonPlan,
  type MediaModuleKey,
  type StorageOperationResult,
} from "../../data/extras";
import {
  formatCompactRupiah,
  formatRupiah,
  type PaymentMethod,
  type PaymentTransaction,
} from "../../data/planner";
import type { MediaAssetRecord } from "../../lib/storage/mediaDb";
import { EditIcon, TrashIcon } from "../IosIcons";
import {
  AnimatedModal,
  AnimatedNumber,
  AnimatePresence,
  MOTION_DURATIONS,
  MOTION_EASINGS,
  MOTION_SPRINGS,
  MOTION_TRANSITIONS,
  listItemVariants,
  motion,
} from "../motion";
import { ProgressTrack, SectionPanel, StatusPill } from "../ui";

const bottomSheetVariants: Variants = {
  initial: { opacity: 0, y: 40 },
  animate: {
    opacity: 1,
    y: 0,
    transition: MOTION_SPRINGS.modal,
  },
  exit: {
    opacity: 0,
    y: 32,
    transition: {
      duration: MOTION_DURATIONS.fast,
      ease: MOTION_EASINGS.appleInOut,
    },
  },
};

const INPUT_CLASS =
  "min-h-11 w-full min-w-0 max-w-full box-border rounded-xl border border-border bg-surface-subtle px-3.5 text-sm text-foreground placeholder:text-muted-foreground outline-none transition focus:border-primary";

const SELECT_CLASS =
  "min-h-11 w-full min-w-0 max-w-full box-border rounded-xl border border-border bg-surface-subtle px-3 text-sm text-foreground outline-none transition focus:border-primary";

const LABEL_CLASS = "mb-1.5 block text-xs font-medium text-foreground";

const PAYMENT_METHODS: PaymentMethod[] = [
  "Transfer Bank",
  "QRIS",
  "E-Wallet",
  "Cash",
  "Kartu Kredit",
];

function formatCurrencyDigits(rawDigits: string): string {
  const digits = rawDigits.replace(/\D/g, "");
  if (!digits) return "";
  return `Rp ${new Intl.NumberFormat("id-ID").format(Number(digits))}`;
}

function parseCurrencyDigits(value: string): number {
  const digits = value.replace(/\D/g, "");
  return digits ? Number(digits) : 0;
}

function formatDateId(dateStr?: string): string {
  if (!dateStr) return "—";
  const normalized =
    dateStr.length === 10 ? `${dateStr}T00:00:00` : dateStr;
  const parsed = new Date(normalized);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return parsed.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function getTodayDateString(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

type BulanMaduViewProps = {
  honeymoon: HoneymoonPlan;
  payments?: PaymentTransaction[];
  hydrated: boolean;
  storageError: string | null;
  onDismissStorageError?: () => void;
  isAddOpen?: boolean;
  onAddOpenChange?: (open: boolean) => void;
  onUpdateHoneymoon: (updater: (prev: HoneymoonPlan) => HoneymoonPlan) => void;
  onAddPayment?: (
    tx: Omit<PaymentTransaction, "id" | "createdAt" | "updatedAt">
  ) => void;
  onDeletePayment?: (id: string) => void;
  onGoToAnggaran?: (tab?: "budgeting" | "pembayaran") => void;
  onUploadMedia: (
    file: File,
    moduleKey: MediaModuleKey,
    overrideId?: string
  ) => Promise<StorageOperationResult<MediaAssetRecord>>;
  onReadMedia: (
    id: string
  ) => Promise<StorageOperationResult<MediaAssetRecord | null>>;
  onRemoveMedia: (id: string) => Promise<StorageOperationResult<void>>;
  onShowToast: (message: string) => void;
};

type DocPhotoThumbProps = {
  mediaId: string;
  alt: string;
  onReadMedia: BulanMaduViewProps["onReadMedia"];
  onPreview: (url: string, title: string) => void;
};

function DocPhotoThumb({
  mediaId,
  alt,
  onReadMedia,
  onPreview,
}: DocPhotoThumbProps) {
  const [url, setUrl] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    let objectUrl: string | null = null;
    onReadMedia(mediaId).then((res) => {
      if (!active) return;
      if (res.ok && res.data?.blob) {
        objectUrl = URL.createObjectURL(res.data.blob);
        setUrl(objectUrl);
      }
    });
    return () => {
      active = false;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [mediaId, onReadMedia]);

  if (!url) {
    return (
      <div className="aspect-[4/3] w-full animate-pulse rounded-xl bg-surface-muted" />
    );
  }

  return (
    <button
      type="button"
      onClick={() => onPreview(url, alt)}
      className="group relative block aspect-[4/3] w-full overflow-hidden rounded-xl border border-border bg-surface-muted"
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={url}
        alt={alt}
        className="h-full w-full object-cover transition group-hover:scale-105"
      />
      <span className="absolute inset-0 flex items-center justify-center bg-black/30 text-white opacity-0 transition group-hover:opacity-100">
        <Eye className="h-4 w-4" />
      </span>
    </button>
  );
}

export default function BulanMaduView({
  honeymoon,
  payments = [],
  hydrated,
  storageError,
  onDismissStorageError,
  isAddOpen = false,
  onAddOpenChange,
  onUpdateHoneymoon,
  onAddPayment,
  onDeletePayment,
  onGoToAnggaran,
  onUploadMedia,
  onReadMedia,
  onRemoveMedia,
  onShowToast,
}: BulanMaduViewProps) {
  const [tripEditOpen, setTripEditOpen] = useState(false);
  const [formSessionKey, setFormSessionKey] = useState(0);
  const [previewPhoto, setPreviewPhoto] = useState<{
    url: string;
    title: string;
  } | null>(null);

  const honeymoonPayments = useMemo(
    () => payments.filter((p) => p.sourceType === "honeymoon"),
    [payments]
  );

  const paidFromTransactions = useMemo(
    () => honeymoonPayments.reduce((sum, p) => sum + p.amount, 0),
    [honeymoonPayments]
  );

  const estimatedTotal = useMemo(
    () => getHoneymoonEstimatedCost(honeymoon),
    [honeymoon]
  );
  const manualActualCost = useMemo(
    () => getHoneymoonActualCost(honeymoon),
    [honeymoon]
  );
  const effectiveBudgetCost = useMemo(
    () => getHoneymoonEffectiveCost(honeymoon),
    [honeymoon]
  );

  const packedCount = useMemo(
    () => honeymoon.checklist.filter((c) => c.packed).length,
    [honeymoon.checklist]
  );

  const sortedItineraries = useMemo(
    () =>
      [...honeymoon.itineraries].sort((a, b) => {
        const dateCmp = (a.date || "").localeCompare(b.date || "");
        if (dateCmp !== 0) return dateCmp;
        return (a.time || "").localeCompare(b.time || "");
      }),
    [honeymoon.itineraries]
  );

  const checklistPct =
    honeymoon.checklist.length > 0
      ? Math.round((packedCount / honeymoon.checklist.length) * 100)
      : 0;

  const remainingToPay = Math.max(0, effectiveBudgetCost - paidFromTransactions);
  const paymentPct =
    effectiveBudgetCost > 0
      ? Math.min(
          100,
          Math.round((paidFromTransactions / effectiveBudgetCost) * 100)
        )
      : 0;

  const closeAddModal = () => {
    setFormSessionKey((prev) => prev + 1);
    onAddOpenChange?.(false);
  };

  useEffect(() => {
    if (!isAddOpen && !tripEditOpen && previewPhoto === null) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      if (previewPhoto !== null) {
        setPreviewPhoto(null);
        return;
      }
      if (tripEditOpen) {
        setTripEditOpen(false);
        return;
      }
      setFormSessionKey((prev) => prev + 1);
      onAddOpenChange?.(false);
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isAddOpen, onAddOpenChange, previewPhoto, tripEditOpen]);

  const handleToggleChecklist = (id: string) => {
    const now = new Date().toISOString();
    onUpdateHoneymoon((prev) => ({
      ...prev,
      checklist: prev.checklist.map((item) =>
        item.id === id ? { ...item, packed: !item.packed } : item
      ),
      updatedAt: now,
    }));
  };

  const handleDeleteChecklist = (id: string) => {
    const now = new Date().toISOString();
    onUpdateHoneymoon((prev) => ({
      ...prev,
      checklist: prev.checklist.filter((item) => item.id !== id),
      updatedAt: now,
    }));
    onShowToast("Barang bawaan dihapus");
  };

  const handleDeleteItinerary = (id: string) => {
    const now = new Date().toISOString();
    onUpdateHoneymoon((prev) => ({
      ...prev,
      itineraries: prev.itineraries.filter((item) => item.id !== id),
      updatedAt: now,
    }));
    onShowToast("Itinerary dihapus");
  };

  const handleDeleteTransport = (id: string) => {
    const now = new Date().toISOString();
    onUpdateHoneymoon((prev) => ({
      ...prev,
      transports: prev.transports.filter((item) => item.id !== id),
      updatedAt: now,
    }));
    onShowToast("Transportasi dihapus");
  };

  const handleDeleteAccommodation = (id: string) => {
    const now = new Date().toISOString();
    onUpdateHoneymoon((prev) => ({
      ...prev,
      accommodations: prev.accommodations.filter((item) => item.id !== id),
      updatedAt: now,
    }));
    onShowToast("Penginapan dihapus");
  };

  const handleDeleteDocEntry = async (id: string, mediaId?: string) => {
    if (mediaId) {
      await onRemoveMedia(mediaId);
    }
    const now = new Date().toISOString();
    onUpdateHoneymoon((prev) => ({
      ...prev,
      documentation: prev.documentation.filter((item) => item.id !== id),
      updatedAt: now,
    }));
    onShowToast("Dokumentasi perjalanan dihapus");
  };

  const dest = honeymoon.destination;

  return (
    <div className="space-y-4">
      {storageError && (
        <div
          role="alert"
          className="flex items-start justify-between gap-3 rounded-2xl border border-accent-rose/40 bg-accent-rose-soft px-4 py-3 text-xs text-accent-rose"
        >
          <div className="flex min-w-0 items-start gap-2">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span className="break-words">{storageError}</span>
          </div>
          {onDismissStorageError && (
            <button
              type="button"
              onClick={onDismissStorageError}
              aria-label="Tutup pesan kesalahan"
              className="shrink-0 rounded-lg p-1 hover:bg-black/5 dark:hover:bg-white/10"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      )}

      {/* 1. Informasi Perjalanan Utama */}
      <SectionPanel variant="warm" className="!p-4 sm:!p-5" ariaLabel="Informasi perjalanan bulan madu">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-1.5">
              <StatusPill tone={dest?.name ? "ok" : "muted"}>
                {dest?.name ? "Terjadwal" : "Belum Diatur"}
              </StatusPill>
              {effectiveBudgetCost > 0 && (
                <StatusPill tone="ok">Terhubung ke Budgeting</StatusPill>
              )}
            </div>
            <h2 className="mt-1.5 break-words font-serif text-xl font-medium text-foreground sm:text-2xl">
              {dest?.name || "Rencana Bulan Madu"}
            </h2>
            {(dest?.city || dest?.country) && (
              <p className="mt-0.5 flex items-center gap-1.5 text-xs text-secondary-foreground">
                <MapPin className="h-3.5 w-3.5 shrink-0 text-accent-sage" />
                <span>
                  {[dest?.city, dest?.country].filter(Boolean).join(", ")}
                </span>
              </p>
            )}
          </div>

          <motion.button
            type="button"
            onClick={() => setTripEditOpen(true)}
            whileTap={{ scale: 0.95 }}
            transition={MOTION_TRANSITIONS.micro}
            className="inline-flex min-h-9 shrink-0 items-center gap-1.5 rounded-full border border-border bg-surface px-3.5 text-xs font-semibold text-foreground transition hover:border-accent-sage hover:bg-surface-muted"
          >
            <EditIcon className="h-3.5 w-3.5" />
            <span>Edit Info</span>
          </motion.button>
        </div>

        <div className="mt-3.5 grid grid-cols-1 gap-2.5 border-t border-divider pt-3 text-xs sm:grid-cols-2">
          <div className="flex items-center gap-2 text-secondary-foreground">
            <CalendarDays className="h-4 w-4 shrink-0 text-accent-sage" />
            <span>
              Keberangkatan:{" "}
              <strong className="font-semibold text-foreground">
                {formatDateId(dest?.departureDate)}
              </strong>
            </span>
          </div>
          <div className="flex items-center gap-2 text-secondary-foreground">
            <CalendarDays className="h-4 w-4 shrink-0 text-accent-sage" />
            <span>
              Kepulangan:{" "}
              <strong className="font-semibold text-foreground">
                {formatDateId(dest?.returnDate)}
              </strong>
            </span>
          </div>
        </div>

        {dest?.notes && (
          <div className="mt-3 rounded-xl border border-border bg-surface/80 p-3 text-xs leading-relaxed text-secondary-foreground">
            <span className="font-semibold text-foreground">
              Catatan Perjalanan:{" "}
            </span>
            <span className="whitespace-pre-line break-words">
              {dest.notes}
            </span>
          </div>
        )}
      </SectionPanel>

      {/* 2. Ringkasan Biaya & Integrasi Budgeting */}
      <SectionPanel
        className="!p-4 sm:!p-5"
        ariaLabel="Anggaran dan pembayaran bulan madu"
      >
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="min-w-0">
            <h3 className="font-serif text-lg font-medium text-foreground">
              Biaya &amp; Integrasi Anggaran
            </h3>
            <p className="mt-0.5 text-xs text-secondary-foreground">
              {manualActualCost > 0
                ? "Menggunakan biaya aktual ke Budgeting (Plan A)"
                : "Menggunakan estimasi biaya ke Budgeting (Plan A)"}
            </p>
          </div>
          {onGoToAnggaran && (
            <button
              type="button"
              onClick={() => onGoToAnggaran("budgeting")}
              className="text-xs font-semibold text-primary underline hover:opacity-80"
            >
              Lihat di Anggaran →
            </button>
          )}
        </div>

        <div className="mt-3.5 grid grid-cols-3 divide-x divide-border rounded-2xl border border-border bg-surface-subtle p-3">
          <div className="min-w-0 pr-2">
            <p className="font-serif text-sm font-medium text-foreground tabular-nums-wedding sm:text-base">
              <AnimatedNumber
                value={estimatedTotal}
                formatter={formatCompactRupiah}
              />
            </p>
            <p className="mt-0.5 text-[11px] text-muted-foreground">
              Estimasi
            </p>
          </div>
          <div className="min-w-0 px-2">
            <p className="font-serif text-sm font-medium text-status-ok tabular-nums-wedding sm:text-base">
              <AnimatedNumber
                value={
                  manualActualCost > 0 ? manualActualCost : paidFromTransactions
                }
                formatter={formatCompactRupiah}
              />
            </p>
            <p className="mt-0.5 text-[11px] text-muted-foreground">
              {manualActualCost > 0 ? "Biaya Aktual" : "Terbayar"}
            </p>
          </div>
          <div className="min-w-0 pl-2">
            <p className="font-serif text-sm font-medium text-accent-gold tabular-nums-wedding sm:text-base">
              <AnimatedNumber
                value={remainingToPay}
                formatter={formatCompactRupiah}
              />
            </p>
            <p className="mt-0.5 text-[11px] text-muted-foreground">
              Sisa Bayar
            </p>
          </div>
        </div>

        {effectiveBudgetCost > 0 && (
          <div className="mt-3 space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="text-secondary-foreground">
                Realisasi pembayaran ({formatRupiah(paidFromTransactions)})
              </span>
              <span className="font-semibold text-foreground tabular-nums-wedding">
                {paymentPct}%
              </span>
            </div>
            <ProgressTrack value={paymentPct} size="sm" variant="solid" />
          </div>
        )}

        {honeymoonPayments.length > 0 && (
          <div className="mt-3.5 border-t border-divider pt-3">
            <p className="mb-2 text-xs font-semibold text-foreground">
              Riwayat Pembayaran Bulan Madu ({honeymoonPayments.length})
            </p>
            <ul className="divide-y divide-divider rounded-xl border border-border bg-background">
              {honeymoonPayments.map((tx) => (
                <li
                  key={tx.id}
                  className="flex items-center justify-between gap-3 px-3.5 py-2.5 text-xs"
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium text-foreground">
                      {tx.title}
                    </p>
                    <p className="truncate text-[11px] text-muted-foreground">
                      {tx.date} • {tx.method}
                      {tx.notes ? ` • ${tx.notes}` : ""}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <span className="font-semibold text-foreground tabular-nums-wedding">
                      {formatRupiah(tx.amount)}
                    </span>
                    {onDeletePayment && (
                      <button
                        type="button"
                        onClick={() => onDeletePayment(tx.id)}
                        aria-label={`Hapus transaksi ${tx.title}`}
                        className="flex h-7 w-7 items-center justify-center rounded-lg text-muted-foreground hover:bg-accent-rose-soft hover:text-accent-rose"
                      >
                        <TrashIcon className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </div>
        )}
      </SectionPanel>

      {/* 3. Hotel & Transportasi */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <SectionPanel className="!p-4" ariaLabel="Hotel atau penginapan">
          <div className="flex items-center justify-between gap-2">
            <h3 className="flex items-center gap-2 font-serif text-lg font-medium text-foreground">
              <BedDouble className="h-4 w-4 text-accent-sage" />
              <span>Hotel &amp; Penginapan</span>
            </h3>
            <span className="text-xs text-muted-foreground tabular-nums-wedding">
              {honeymoon.accommodations.length} item
            </span>
          </div>

          {honeymoon.accommodations.length === 0 ? (
            <p className="mt-3 text-xs text-secondary-foreground">
              Belum ada penginapan dicatat. Gunakan tombol (+) di bawah untuk
              menambahkan hotel/villa.
            </p>
          ) : (
            <ul className="mt-3 space-y-2">
              {honeymoon.accommodations.map((acc) => (
                <li
                  key={acc.id}
                  className="flex items-start justify-between gap-2 rounded-xl border border-border bg-surface-subtle p-3 text-xs"
                >
                  <div className="min-w-0 flex-1">
                    <p className="break-words font-semibold text-foreground">
                      {acc.hotelName}
                    </p>
                    {acc.address && (
                      <p className="mt-0.5 break-words text-[11px] text-secondary-foreground">
                        {acc.address}
                      </p>
                    )}
                    <p className="mt-1 text-[11px] text-muted-foreground">
                      {formatDateId(acc.checkInDate)} –{" "}
                      {formatDateId(acc.checkOutDate)}
                      {acc.reservationInfo ? ` · ${acc.reservationInfo}` : ""}
                    </p>
                    {acc.cost > 0 && (
                      <p className="mt-1 font-semibold text-foreground tabular-nums-wedding">
                        {formatRupiah(acc.cost)}
                      </p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeleteAccommodation(acc.id)}
                    aria-label={`Hapus ${acc.hotelName}`}
                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-muted-foreground hover:bg-accent-rose-soft hover:text-accent-rose"
                  >
                    <TrashIcon className="h-3.5 w-3.5" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </SectionPanel>

        <SectionPanel className="!p-4" ariaLabel="Transportasi perjalanan">
          <div className="flex items-center justify-between gap-2">
            <h3 className="flex items-center gap-2 font-serif text-lg font-medium text-foreground">
              <Plane className="h-4 w-4 text-accent-sage" />
              <span>Transportasi</span>
            </h3>
            <span className="text-xs text-muted-foreground tabular-nums-wedding">
              {honeymoon.transports.length} item
            </span>
          </div>

          {honeymoon.transports.length === 0 ? (
            <p className="mt-3 text-xs text-secondary-foreground">
              Belum ada transportasi dicatat. Gunakan tombol (+) di bawah untuk
              menambahkan tiket pesawat/kereta/sewa kendaraan.
            </p>
          ) : (
            <ul className="mt-3 space-y-2">
              {honeymoon.transports.map((tr) => (
                <li
                  key={tr.id}
                  className="flex items-start justify-between gap-2 rounded-xl border border-border bg-surface-subtle p-3 text-xs"
                >
                  <div className="min-w-0 flex-1">
                    <p className="break-words font-semibold text-foreground">
                      {tr.type}
                    </p>
                    {tr.ticketInfo && (
                      <p className="mt-0.5 break-words text-[11px] text-secondary-foreground">
                        {tr.ticketInfo}
                      </p>
                    )}
                    {tr.departureSchedule && (
                      <p className="mt-0.5 text-[11px] text-muted-foreground">
                        Jadwal: {tr.departureSchedule}
                      </p>
                    )}
                    {tr.cost > 0 && (
                      <p className="mt-1 font-semibold text-foreground tabular-nums-wedding">
                        {formatRupiah(tr.cost)}
                      </p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeleteTransport(tr.id)}
                    aria-label={`Hapus ${tr.type}`}
                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-muted-foreground hover:bg-accent-rose-soft hover:text-accent-rose"
                  >
                    <TrashIcon className="h-3.5 w-3.5" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </SectionPanel>
      </div>

      {/* 4. Itinerary Perjalanan */}
      <SectionPanel className="!p-4 sm:!p-5" ariaLabel="Itinerary perjalanan">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h3 className="font-serif text-lg font-medium text-foreground">
              Itinerary Perjalanan
            </h3>
            <p className="text-xs text-secondary-foreground">
              Urut berdasarkan tanggal dan jam kegiatan
            </p>
          </div>
          <StatusPill tone="muted">{sortedItineraries.length} agenda</StatusPill>
        </div>

        {!hydrated ? (
          <div className="mt-3 h-20 animate-pulse rounded-xl bg-surface-muted" />
        ) : sortedItineraries.length === 0 ? (
          <p className="mt-3 text-xs text-secondary-foreground">
            Belum ada itinerary. Tekan tombol (+) di bawah untuk menyusun jadwal
            perjalanan harian.
          </p>
        ) : (
          <ul className="mt-3 space-y-2">
            <AnimatePresence initial={false}>
              {sortedItineraries.map((item) => (
                <motion.li
                  key={item.id}
                  variants={listItemVariants}
                  initial="initial"
                  animate="animate"
                  exit="exit"
                  className="flex items-start justify-between gap-3 rounded-xl border border-border bg-surface-subtle p-3 text-xs"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2 text-[11px] font-medium text-primary">
                      <span className="inline-flex items-center gap-1">
                        <CalendarDays className="h-3.5 w-3.5" />
                        {formatDateId(item.date)}
                      </span>
                      {item.time && (
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5" />
                          {item.time}
                        </span>
                      )}
                    </div>
                    <p className="mt-1 break-words text-sm font-semibold text-foreground">
                      {item.activity}
                    </p>
                    <div className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[11px] text-secondary-foreground">
                      {item.location && <span>Lokasi: {item.location}</span>}
                      {item.estimatedCost > 0 && (
                        <span className="font-semibold text-foreground tabular-nums-wedding">
                          Estimasi: {formatRupiah(item.estimatedCost)}
                        </span>
                      )}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleDeleteItinerary(item.id)}
                    aria-label={`Hapus itinerary ${item.activity}`}
                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-muted-foreground hover:bg-accent-rose-soft hover:text-accent-rose"
                  >
                    <TrashIcon className="h-3.5 w-3.5" />
                  </button>
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
        )}
      </SectionPanel>

      {/* 5. Checklist Barang Bawaan */}
      <SectionPanel className="!p-4 sm:!p-5" ariaLabel="Checklist barang bawaan">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h3 className="font-serif text-lg font-medium text-foreground">
              Checklist Barang Bawaan
            </h3>
            <p className="text-xs text-secondary-foreground tabular-nums-wedding">
              {packedCount} dari {honeymoon.checklist.length} barang siap dibawa
            </p>
          </div>
          <StatusPill tone={checklistPct === 100 ? "ok" : "warning"}>
            {checklistPct}%
          </StatusPill>
        </div>

        {honeymoon.checklist.length > 0 && (
          <div className="mt-2.5">
            <ProgressTrack value={checklistPct} size="sm" variant="solid" />
          </div>
        )}

        {honeymoon.checklist.length === 0 ? (
          <p className="mt-3 text-xs text-secondary-foreground">
            Belum ada daftar barang bawaan. Gunakan tombol (+) di bawah untuk
            menambahkan item perlengkapan perjalanan.
          </p>
        ) : (
          <ul className="mt-3 divide-y divide-divider rounded-xl border border-border bg-surface-subtle">
            {honeymoon.checklist.map((item) => (
              <li
                key={item.id}
                className="flex items-center justify-between gap-2 px-3 py-2.5"
              >
                <button
                  type="button"
                  onClick={() => handleToggleChecklist(item.id)}
                  className="flex min-w-0 flex-1 items-center gap-2.5 text-left"
                >
                  <span
                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition ${
                      item.packed
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border bg-surface"
                    }`}
                  >
                    {item.packed && <Check className="h-3.5 w-3.5" />}
                  </span>
                  <span
                    className={`break-words text-xs font-medium sm:text-sm ${
                      item.packed
                        ? "text-muted-foreground line-through"
                        : "text-foreground"
                    }`}
                  >
                    {item.title}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => handleDeleteChecklist(item.id)}
                  aria-label={`Hapus ${item.title}`}
                  className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-muted-foreground hover:bg-accent-rose-soft hover:text-accent-rose"
                >
                  <TrashIcon className="h-3.5 w-3.5" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </SectionPanel>

      {/* 6. Dokumentasi Perjalanan */}
      <SectionPanel className="!p-4 sm:!p-5" ariaLabel="Dokumentasi perjalanan">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h3 className="font-serif text-lg font-medium text-foreground">
              Catatan &amp; Dokumentasi Perjalanan
            </h3>
            <p className="text-xs text-secondary-foreground">
              Simpan foto tiket, reservasi, atau kenangan perjalanan
            </p>
          </div>
          <span className="text-xs text-muted-foreground tabular-nums-wedding">
            {honeymoon.documentation.length} item
          </span>
        </div>

        {honeymoon.documentation.length === 0 ? (
          <p className="mt-3 text-xs text-secondary-foreground">
            Belum ada dokumentasi perjalanan. Gunakan tombol (+) di bawah untuk
            mengunggah foto atau catatan perjalanan.
          </p>
        ) : (
          <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {honeymoon.documentation.map((entry) => (
              <div
                key={entry.id}
                className="flex flex-col gap-2 rounded-2xl border border-border bg-surface-subtle p-3"
              >
                {entry.mediaId && (
                  <DocPhotoThumb
                    mediaId={entry.mediaId}
                    alt={entry.title}
                    onReadMedia={onReadMedia}
                    onPreview={(url, title) => setPreviewPhoto({ url, title })}
                  />
                )}
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <p className="break-words text-xs font-semibold text-foreground sm:text-sm">
                      {entry.title}
                    </p>
                    {entry.notes && (
                      <p className="mt-0.5 whitespace-pre-line break-words text-xs text-secondary-foreground">
                        {entry.notes}
                      </p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeleteDocEntry(entry.id, entry.mediaId)}
                    aria-label={`Hapus dokumentasi ${entry.title}`}
                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-muted-foreground hover:bg-accent-rose-soft hover:text-accent-rose"
                  >
                    <TrashIcon className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </SectionPanel>

      {/* Modal Edit Informasi Perjalanan & Estimasi/Aktual Biaya */}
      <AnimatedModal
        isOpen={tripEditOpen}
        onBackdropClick={() => setTripEditOpen(false)}
        ariaLabelledBy="hm-trip-edit-title"
        backdropClassName="fixed inset-0 z-50 flex items-end justify-center overscroll-contain bg-black/48 p-0 dark:bg-black/68 md:items-center md:p-4"
        panelClassName="flex max-h-[90dvh] w-full max-w-md flex-col overflow-hidden overscroll-contain rounded-t-[28px] border border-border bg-surface text-foreground shadow-2xl md:rounded-[28px]"
        panelVariants={bottomSheetVariants}
      >
        <HoneymoonTripEditSheet
          key={`edit-trip-${honeymoon.updatedAt}`}
          honeymoon={honeymoon}
          onClose={() => setTripEditOpen(false)}
          onSave={(updated) => {
            onUpdateHoneymoon(() => updated);
            setTripEditOpen(false);
            onShowToast("Informasi bulan madu diperbarui");
          }}
        />
      </AnimatedModal>

      {/* Bottom Sheet FAB (+) Tambah Rencana Bulan Madu */}
      <AnimatedModal
        isOpen={isAddOpen}
        onBackdropClick={closeAddModal}
        ariaLabelledBy="hm-add-sheet-title"
        backdropClassName="fixed inset-0 z-50 flex items-end justify-center overscroll-contain bg-black/48 p-0 dark:bg-black/68 md:items-center md:p-4"
        panelClassName="flex max-h-[90dvh] w-full max-w-md flex-col overflow-hidden overscroll-contain rounded-t-[28px] border border-border bg-surface text-foreground shadow-2xl md:rounded-[28px]"
        panelVariants={bottomSheetVariants}
      >
        <HoneymoonQuickAddSheet
          key={formSessionKey}
          remainingToPay={remainingToPay}
          canRecordPayment={Boolean(onAddPayment)}
          onClose={closeAddModal}
          onUploadMedia={onUploadMedia}
          onUpdateHoneymoon={onUpdateHoneymoon}
          onAddPayment={(tx) => {
            onAddPayment?.(tx);
          }}
          onShowToast={onShowToast}
        />
      </AnimatedModal>

      {/* Modal Preview Foto Dokumentasi */}
      <AnimatedModal
        isOpen={previewPhoto !== null}
        onBackdropClick={() => setPreviewPhoto(null)}
        ariaLabel={previewPhoto?.title ?? "Preview foto"}
        panelClassName="w-full max-w-lg overflow-hidden rounded-3xl border border-border bg-surface text-foreground shadow-2xl"
      >
        {previewPhoto && (
          <div>
            <div className="flex items-center justify-between gap-3 border-b border-divider px-4 py-3">
              <p className="min-w-0 truncate text-sm font-semibold text-foreground">
                {previewPhoto.title}
              </p>
              <button
                type="button"
                onClick={() => setPreviewPhoto(null)}
                aria-label="Tutup preview"
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-border bg-surface-subtle text-secondary-foreground"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="max-h-[75dvh] overflow-auto bg-black/5 p-3 dark:bg-black/30">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={previewPhoto.url}
                alt={previewPhoto.title}
                className="mx-auto max-h-[65dvh] w-auto rounded-2xl object-contain"
              />
            </div>
          </div>
        )}
      </AnimatedModal>
    </div>
  );
}

type HoneymoonTripEditSheetProps = {
  honeymoon: HoneymoonPlan;
  onClose: () => void;
  onSave: (updated: HoneymoonPlan) => void;
};

function HoneymoonTripEditSheet({
  honeymoon,
  onClose,
  onSave,
}: HoneymoonTripEditSheetProps) {
  const dest = honeymoon.destination;
  const [name, setName] = useState(dest?.name ?? "");
  const [city, setCity] = useState(dest?.city ?? "");
  const [country, setCountry] = useState(dest?.country ?? "");
  const [departureDate, setDepartureDate] = useState(
    dest?.departureDate ?? ""
  );
  const [returnDate, setReturnDate] = useState(dest?.returnDate ?? "");
  const [notes, setNotes] = useState(dest?.notes ?? "");
  const [estimatedInput, setEstimatedInput] = useState(
    honeymoon.budget.totalBudget > 0
      ? formatCurrencyDigits(String(honeymoon.budget.totalBudget))
      : ""
  );
  const [actualInput, setActualInput] = useState(
    honeymoon.budget.actualCost && honeymoon.budget.actualCost > 0
      ? formatCurrencyDigits(String(honeymoon.budget.actualCost))
      : ""
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const now = new Date().toISOString();
    const parsedEst = parseCurrencyDigits(estimatedInput);
    const parsedAct = parseCurrencyDigits(actualInput);

    onSave({
      ...honeymoon,
      destination: {
        id: dest?.id ?? "hm-dest-1",
        name: name.trim(),
        city: city.trim(),
        country: country.trim(),
        departureDate,
        returnDate,
        mediaId: dest?.mediaId,
        notes: notes.trim() || undefined,
      },
      budget: {
        ...honeymoon.budget,
        totalBudget: parsedEst,
        actualCost: parsedAct,
      },
      updatedAt: now,
    });
  };

  return (
    <>
      <div
        className="mx-auto mt-2.5 h-1 w-10 shrink-0 rounded-full bg-border md:hidden"
        aria-hidden="true"
      />

      <div className="flex shrink-0 items-center justify-between gap-3 border-b border-divider px-5 pb-3.5 pt-3 md:pt-5">
        <div className="min-w-0">
          <h2
            id="hm-trip-edit-title"
            className="font-serif text-[22px] font-normal leading-[26px] text-foreground"
          >
            Info Perjalanan &amp; Biaya
          </h2>
          <p className="mt-0.5 truncate text-xs text-secondary-foreground">
            Biaya otomatis terhubung ke Anggaran → Budgeting
          </p>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-border bg-surface-subtle text-secondary-foreground"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <form
        onSubmit={handleSubmit}
        className="flex-1 space-y-3.5 overflow-y-auto px-5 pt-4 pb-[calc(20px+env(safe-area-inset-bottom,0px))] md:pb-6"
      >
        <div>
          <label htmlFor="hm-dest-name" className={LABEL_CLASS}>
            Destinasi / Judul Perjalanan
          </label>
          <input
            id="hm-dest-name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Contoh: Ubud & Nusa Penida"
            className={INPUT_CLASS}
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="hm-dest-city" className={LABEL_CLASS}>
              Kota / Wilayah
            </label>
            <input
              id="hm-dest-city"
              type="text"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="Bali"
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label htmlFor="hm-dest-country" className={LABEL_CLASS}>
              Negara
            </label>
            <input
              id="hm-dest-country"
              type="text"
              value={country}
              onChange={(e) => setCountry(e.target.value)}
              placeholder="Indonesia"
              className={INPUT_CLASS}
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="hm-dep-date" className={LABEL_CLASS}>
              Keberangkatan
            </label>
            <input
              id="hm-dep-date"
              type="date"
              value={departureDate}
              onChange={(e) => setDepartureDate(e.target.value)}
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label htmlFor="hm-ret-date" className={LABEL_CLASS}>
              Kepulangan
            </label>
            <input
              id="hm-ret-date"
              type="date"
              value={returnDate}
              onChange={(e) => setReturnDate(e.target.value)}
              className={INPUT_CLASS}
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="hm-est-cost" className={LABEL_CLASS}>
              Estimasi biaya (Rp)
            </label>
            <input
              id="hm-est-cost"
              type="text"
              inputMode="numeric"
              value={estimatedInput}
              onChange={(e) =>
                setEstimatedInput(formatCurrencyDigits(e.target.value))
              }
              placeholder="Otomatis dari rincian"
              className={`${INPUT_CLASS} tabular-nums-wedding`}
            />
          </div>
          <div>
            <label htmlFor="hm-act-cost" className={LABEL_CLASS}>
              Biaya aktual (Rp)
            </label>
            <input
              id="hm-act-cost"
              type="text"
              inputMode="numeric"
              value={actualInput}
              onChange={(e) =>
                setActualInput(formatCurrencyDigits(e.target.value))
              }
              placeholder="Rp 0"
              className={`${INPUT_CLASS} tabular-nums-wedding`}
            />
          </div>
        </div>

        <div>
          <label htmlFor="hm-dest-notes" className={LABEL_CLASS}>
            Catatan perjalanan
          </label>
          <textarea
            id="hm-dest-notes"
            rows={3}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Catatan preferensi kamar, jadwal penerbangan, atau pengingat dokumen..."
            className="w-full min-w-0 resize-none rounded-xl border border-border bg-surface-subtle px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground outline-none transition focus:border-primary"
          />
        </div>

        <div className="pt-1">
          <button
            type="submit"
            className="min-h-11 w-full rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground shadow-sm transition hover:bg-primary-hover"
          >
            Simpan Informasi
          </button>
        </div>
      </form>
    </>
  );
}

type HoneymoonAddTab =
  | "itinerary"
  | "checklist"
  | "stay_transport"
  | "doc"
  | "payment";

type HoneymoonQuickAddSheetProps = {
  remainingToPay: number;
  canRecordPayment: boolean;
  onClose: () => void;
  onUploadMedia: BulanMaduViewProps["onUploadMedia"];
  onUpdateHoneymoon: BulanMaduViewProps["onUpdateHoneymoon"];
  onAddPayment: (
    tx: Omit<PaymentTransaction, "id" | "createdAt" | "updatedAt">
  ) => void;
  onShowToast: (message: string) => void;
};

function HoneymoonQuickAddSheet({
  remainingToPay,
  canRecordPayment,
  onClose,
  onUploadMedia,
  onUpdateHoneymoon,
  onAddPayment,
  onShowToast,
}: HoneymoonQuickAddSheetProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [tab, setTab] = useState<HoneymoonAddTab>("itinerary");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  // Itinerary
  const [itDate, setItDate] = useState(getTodayDateString);
  const [itTime, setItTime] = useState("09:00");
  const [itActivity, setItActivity] = useState("");
  const [itLocation, setItLocation] = useState("");
  const [itCost, setItCost] = useState("");

  // Checklist
  const [chkTitle, setChkTitle] = useState("");

  // Stay / Transport
  const [stKind, setStKind] = useState<"hotel" | "transport">("hotel");
  const [hotelName, setHotelName] = useState("");
  const [hotelAddress, setHotelAddress] = useState("");
  const [hotelIn, setHotelIn] = useState(getTodayDateString);
  const [hotelOut, setHotelOut] = useState("");
  const [hotelRes, setHotelRes] = useState("");
  const [hotelCost, setHotelCost] = useState("");

  const [trType, setTrType] = useState("");
  const [trInfo, setTrInfo] = useState("");
  const [trSchedule, setTrSchedule] = useState("");
  const [trCost, setTrCost] = useState("");

  // Dokumentasi
  const [docTitle, setDocTitle] = useState("");
  const [docNotes, setDocNotes] = useState("");
  const [docFile, setDocFile] = useState<File | null>(null);
  const [docPreviewUrl, setDocPreviewUrl] = useState<string | null>(null);

  // Pembayaran
  const [payTitle, setPayTitle] = useState("Pembayaran Bulan Madu");
  const [payAmount, setPayAmount] = useState(
    remainingToPay > 0 ? formatCurrencyDigits(String(remainingToPay)) : ""
  );
  const [payDate, setPayDate] = useState(getTodayDateString);
  const [payMethod, setPayMethod] = useState<PaymentMethod>("Transfer Bank");
  const [payNotes, setPayNotes] = useState("");

  useEffect(() => {
    return () => {
      if (docPreviewUrl) URL.revokeObjectURL(docPreviewUrl);
    };
  }, [docPreviewUrl]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const now = new Date().toISOString();

    if (tab === "itinerary") {
      if (!itActivity.trim() || !itDate) {
        setErrorMessage("Tanggal dan nama kegiatan wajib diisi.");
        return;
      }
      onUpdateHoneymoon((prev) => ({
        ...prev,
        itineraries: [
          ...prev.itineraries,
          {
            id: `hm-it-${Date.now()}`,
            date: itDate,
            time: itTime || "09:00",
            location: itLocation.trim(),
            activity: itActivity.trim(),
            estimatedCost: parseCurrencyDigits(itCost),
          },
        ],
        updatedAt: now,
      }));
      onShowToast("Itinerary bulan madu ditambahkan");
      onClose();
      return;
    }

    if (tab === "checklist") {
      if (!chkTitle.trim()) {
        setErrorMessage("Nama barang bawaan wajib diisi.");
        return;
      }
      onUpdateHoneymoon((prev) => ({
        ...prev,
        checklist: [
          ...prev.checklist,
          {
            id: `hm-chk-${Date.now()}`,
            title: chkTitle.trim(),
            packed: false,
            createdAt: now,
          },
        ],
        updatedAt: now,
      }));
      onShowToast("Barang bawaan ditambahkan");
      onClose();
      return;
    }

    if (tab === "stay_transport") {
      if (stKind === "hotel") {
        if (!hotelName.trim()) {
          setErrorMessage("Nama hotel atau penginapan wajib diisi.");
          return;
        }
        onUpdateHoneymoon((prev) => ({
          ...prev,
          accommodations: [
            ...prev.accommodations,
            {
              id: `hm-acc-${Date.now()}`,
              hotelName: hotelName.trim(),
              address: hotelAddress.trim(),
              checkInDate: hotelIn,
              checkOutDate: hotelOut,
              cost: parseCurrencyDigits(hotelCost),
              reservationInfo: hotelRes.trim(),
            },
          ],
          updatedAt: now,
        }));
        onShowToast("Penginapan ditambahkan");
      } else {
        if (!trType.trim()) {
          setErrorMessage("Jenis transportasi wajib diisi.");
          return;
        }
        onUpdateHoneymoon((prev) => ({
          ...prev,
          transports: [
            ...prev.transports,
            {
              id: `hm-tr-${Date.now()}`,
              type: trType.trim(),
              ticketInfo: trInfo.trim(),
              departureSchedule: trSchedule.trim(),
              cost: parseCurrencyDigits(trCost),
            },
          ],
          updatedAt: now,
        }));
        onShowToast("Transportasi ditambahkan");
      }
      onClose();
      return;
    }

    if (tab === "doc") {
      if (!docTitle.trim() && !docFile) {
        setErrorMessage("Isi judul atau pilih foto dokumentasi.");
        return;
      }
      setIsSaving(true);
      try {
        let mediaId: string | undefined;
        if (docFile) {
          const uploadRes = await onUploadMedia(docFile, "bulan-madu");
          if (!uploadRes.ok) {
            setErrorMessage(uploadRes.error);
            setIsSaving(false);
            return;
          }
          mediaId = uploadRes.data.id;
        }
        onUpdateHoneymoon((prev) => ({
          ...prev,
          documentation: [
            {
              id: `hm-doc-${Date.now()}`,
              title: docTitle.trim() || docFile?.name || "Dokumentasi Bulan Madu",
              notes: docNotes.trim() || undefined,
              mediaId,
              createdAt: now,
            },
            ...prev.documentation,
          ],
          updatedAt: now,
        }));
        onShowToast("Dokumentasi perjalanan ditambahkan");
        onClose();
      } finally {
        setIsSaving(false);
      }
      return;
    }

    if (tab === "payment") {
      const parsed = parseCurrencyDigits(payAmount);
      if (!payTitle.trim() || parsed <= 0) {
        setErrorMessage("Nama dan nominal pembayaran wajib diisi.");
        return;
      }
      onAddPayment({
        sourceType: "honeymoon",
        category: "Bulan Madu",
        title: payTitle.trim(),
        amount: parsed,
        date: payDate || getTodayDateString(),
        method: payMethod,
        notes: payNotes.trim() || undefined,
      });
      onShowToast(`Pembayaran ${formatRupiah(parsed)} dicatat ke Anggaran`);
      onClose();
    }
  };

  const tabs: { id: HoneymoonAddTab; label: string }[] = [
    { id: "itinerary", label: "Itinerary" },
    { id: "checklist", label: "Checklist" },
    { id: "stay_transport", label: "Hotel/Trans" },
    { id: "doc", label: "Dokumentasi" },
    ...(canRecordPayment
      ? [{ id: "payment" as const, label: "Pembayaran" }]
      : []),
  ];

  return (
    <>
      <div
        className="mx-auto mt-2.5 h-1 w-10 shrink-0 rounded-full bg-border md:hidden"
        aria-hidden="true"
      />

      <div className="flex shrink-0 items-center justify-between gap-3 border-b border-divider px-5 pb-3.5 pt-3 md:pt-5">
        <div className="min-w-0">
          <h2
            id="hm-add-sheet-title"
            className="font-serif text-[22px] font-normal leading-[26px] text-foreground"
          >
            Tambah Rencana
          </h2>
          <p className="mt-0.5 truncate text-xs text-secondary-foreground">
            Bulan Madu · Tersinkronisasi otomatis
          </p>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup form"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-border bg-surface-subtle text-secondary-foreground"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-5 pt-4 pb-[calc(20px+env(safe-area-inset-bottom,0px))] md:pb-6">
        <div
          role="tablist"
          aria-label="Jenis rencana bulan madu"
          className="mb-4 flex flex-nowrap gap-1 overflow-x-auto rounded-2xl border border-border bg-surface-subtle p-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {tabs.map((t) => {
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setTab(t.id);
                  setErrorMessage(null);
                }}
                className={`min-h-9 shrink-0 whitespace-nowrap rounded-xl px-3 text-xs font-semibold transition-colors ${
                  active
                    ? "bg-primary text-primary-foreground shadow-xs"
                    : "text-secondary-foreground hover:bg-surface-muted hover:text-foreground"
                }`}
              >
                {t.label}
              </button>
            );
          })}
        </div>

        {errorMessage && (
          <p className="mb-4 rounded-xl border border-accent-rose/30 bg-accent-rose-soft px-3.5 py-2.5 text-xs font-medium text-accent-rose">
            {errorMessage}
          </p>
        )}

        <form onSubmit={handleSubmit} className="space-y-3.5">
          {tab === "itinerary" && (
            <>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={LABEL_CLASS}>Tanggal *</label>
                  <input
                    type="date"
                    value={itDate}
                    onChange={(e) => setItDate(e.target.value)}
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>Waktu</label>
                  <input
                    type="time"
                    value={itTime}
                    onChange={(e) => setItTime(e.target.value)}
                    className={INPUT_CLASS}
                  />
                </div>
              </div>
              <div>
                <label className={LABEL_CLASS}>Kegiatan *</label>
                <input
                  type="text"
                  autoFocus
                  value={itActivity}
                  onChange={(e) => {
                    setItActivity(e.target.value);
                    setErrorMessage(null);
                  }}
                  placeholder="Contoh: Sunset dinner di Jimbaran"
                  className={INPUT_CLASS}
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={LABEL_CLASS}>Lokasi (opsional)</label>
                  <input
                    type="text"
                    value={itLocation}
                    onChange={(e) => setItLocation(e.target.value)}
                    placeholder="Pantai Jimbaran"
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>Estimasi biaya (Rp)</label>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={itCost}
                    onChange={(e) =>
                      setItCost(formatCurrencyDigits(e.target.value))
                    }
                    placeholder="Rp 0"
                    className={`${INPUT_CLASS} tabular-nums-wedding`}
                  />
                </div>
              </div>
            </>
          )}

          {tab === "checklist" && (
            <div>
              <label className={LABEL_CLASS}>Nama barang bawaan *</label>
              <input
                type="text"
                autoFocus
                value={chkTitle}
                onChange={(e) => {
                  setChkTitle(e.target.value);
                  setErrorMessage(null);
                }}
                placeholder="Contoh: KTP & paspor, adaptor universal"
                className={INPUT_CLASS}
              />
            </div>
          )}

          {tab === "stay_transport" && (
            <>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setStKind("hotel")}
                  className={`min-h-10 rounded-xl border text-xs font-semibold transition ${
                    stKind === "hotel"
                      ? "border-primary bg-surface-muted text-foreground"
                      : "border-border bg-surface-subtle text-secondary-foreground"
                  }`}
                >
                  Hotel / Penginapan
                </button>
                <button
                  type="button"
                  onClick={() => setStKind("transport")}
                  className={`min-h-10 rounded-xl border text-xs font-semibold transition ${
                    stKind === "transport"
                      ? "border-primary bg-surface-muted text-foreground"
                      : "border-border bg-surface-subtle text-secondary-foreground"
                  }`}
                >
                  Transportasi
                </button>
              </div>

              {stKind === "hotel" ? (
                <>
                  <div>
                    <label className={LABEL_CLASS}>Nama hotel / villa *</label>
                    <input
                      type="text"
                      value={hotelName}
                      onChange={(e) => {
                        setHotelName(e.target.value);
                        setErrorMessage(null);
                      }}
                      placeholder="Contoh: Villa Seminyak"
                      className={INPUT_CLASS}
                    />
                  </div>
                  <div>
                    <label className={LABEL_CLASS}>Alamat (opsional)</label>
                    <input
                      type="text"
                      value={hotelAddress}
                      onChange={(e) => setHotelAddress(e.target.value)}
                      placeholder="Jl. Kayu Aya, Seminyak"
                      className={INPUT_CLASS}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className={LABEL_CLASS}>Check-in</label>
                      <input
                        type="date"
                        value={hotelIn}
                        onChange={(e) => setHotelIn(e.target.value)}
                        className={INPUT_CLASS}
                      />
                    </div>
                    <div>
                      <label className={LABEL_CLASS}>Check-out</label>
                      <input
                        type="date"
                        value={hotelOut}
                        onChange={(e) => setHotelOut(e.target.value)}
                        className={INPUT_CLASS}
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className={LABEL_CLASS}>Kode booking</label>
                      <input
                        type="text"
                        value={hotelRes}
                        onChange={(e) => setHotelRes(e.target.value)}
                        placeholder="RES-12345"
                        className={INPUT_CLASS}
                      />
                    </div>
                    <div>
                      <label className={LABEL_CLASS}>Biaya (Rp)</label>
                      <input
                        type="text"
                        inputMode="numeric"
                        value={hotelCost}
                        onChange={(e) =>
                          setHotelCost(formatCurrencyDigits(e.target.value))
                        }
                        placeholder="Rp 0"
                        className={`${INPUT_CLASS} tabular-nums-wedding`}
                      />
                    </div>
                  </div>
                </>
              ) : (
                <>
                  <div>
                    <label className={LABEL_CLASS}>Jenis transportasi *</label>
                    <input
                      type="text"
                      value={trType}
                      onChange={(e) => {
                        setTrType(e.target.value);
                        setErrorMessage(null);
                      }}
                      placeholder="Contoh: Pesawat PP / Sewa Mobil"
                      className={INPUT_CLASS}
                    />
                  </div>
                  <div>
                    <label className={LABEL_CLASS}>Detail tiket / maskapai</label>
                    <input
                      type="text"
                      value={trInfo}
                      onChange={(e) => setTrInfo(e.target.value)}
                      placeholder="CGK → DPS · Kode PNR"
                      className={INPUT_CLASS}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className={LABEL_CLASS}>Jadwal berangkat</label>
                      <input
                        type="text"
                        value={trSchedule}
                        onChange={(e) => setTrSchedule(e.target.value)}
                        placeholder="10 Okt · 08:30 WIB"
                        className={INPUT_CLASS}
                      />
                    </div>
                    <div>
                      <label className={LABEL_CLASS}>Biaya (Rp)</label>
                      <input
                        type="text"
                        inputMode="numeric"
                        value={trCost}
                        onChange={(e) =>
                          setTrCost(formatCurrencyDigits(e.target.value))
                        }
                        placeholder="Rp 0"
                        className={`${INPUT_CLASS} tabular-nums-wedding`}
                      />
                    </div>
                  </div>
                </>
              )}
            </>
          )}

          {tab === "doc" && (
            <>
              <div>
                <label className={LABEL_CLASS}>Judul dokumentasi *</label>
                <input
                  type="text"
                  autoFocus
                  value={docTitle}
                  onChange={(e) => {
                    setDocTitle(e.target.value);
                    setErrorMessage(null);
                  }}
                  placeholder="Contoh: Voucher hotel / foto pantai"
                  className={INPUT_CLASS}
                />
              </div>
              <div>
                <label className={LABEL_CLASS}>
                  Foto (opsional · JPG/PNG/WEBP maks 5 MB)
                </label>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    if (docPreviewUrl) URL.revokeObjectURL(docPreviewUrl);
                    setDocFile(file);
                    setDocPreviewUrl(URL.createObjectURL(file));
                    setErrorMessage(null);
                  }}
                  className="hidden"
                />
                {docPreviewUrl ? (
                  <div className="flex items-center justify-between gap-3 rounded-2xl border border-border bg-surface-subtle p-2.5">
                    <div className="flex min-w-0 items-center gap-3">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={docPreviewUrl}
                        alt="Preview"
                        className="h-14 w-14 shrink-0 rounded-xl object-cover"
                      />
                      <p className="truncate text-xs font-medium text-foreground">
                        {docFile?.name}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        if (docPreviewUrl) URL.revokeObjectURL(docPreviewUrl);
                        setDocFile(null);
                        setDocPreviewUrl(null);
                        if (fileInputRef.current) fileInputRef.current.value = "";
                      }}
                      className="flex h-8 w-8 items-center justify-center rounded-lg text-secondary-foreground hover:bg-accent-rose-soft hover:text-accent-rose"
                    >
                      <LucideTrash className="h-4 w-4" />
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-dashed border-border bg-surface-subtle px-4 py-2.5 text-xs font-medium text-secondary-foreground hover:border-accent-sage"
                  >
                    <Camera className="h-4 w-4" />
                    <span>Pilih foto dokumentasi</span>
                  </button>
                )}
              </div>
              <div>
                <label className={LABEL_CLASS}>Catatan (opsional)</label>
                <textarea
                  rows={2}
                  value={docNotes}
                  onChange={(e) => setDocNotes(e.target.value)}
                  placeholder="Catatan tambahan..."
                  className="w-full min-w-0 resize-none rounded-xl border border-border bg-surface-subtle px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground outline-none transition focus:border-primary"
                />
              </div>
            </>
          )}

          {tab === "payment" && (
            <>
              <div>
                <label className={LABEL_CLASS}>Nama pembayaran *</label>
                <input
                  type="text"
                  value={payTitle}
                  onChange={(e) => setPayTitle(e.target.value)}
                  className={INPUT_CLASS}
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={LABEL_CLASS}>Nominal (Rp) *</label>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={payAmount}
                    onChange={(e) => {
                      setPayAmount(formatCurrencyDigits(e.target.value));
                      setErrorMessage(null);
                    }}
                    placeholder="Rp 0"
                    className={`${INPUT_CLASS} tabular-nums-wedding`}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>Tanggal</label>
                  <input
                    type="date"
                    value={payDate}
                    onChange={(e) => setPayDate(e.target.value)}
                    className={INPUT_CLASS}
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={LABEL_CLASS}>Metode</label>
                  <select
                    value={payMethod}
                    onChange={(e) =>
                      setPayMethod(e.target.value as PaymentMethod)
                    }
                    className={SELECT_CLASS}
                  >
                    {PAYMENT_METHODS.map((m) => (
                      <option key={m} value={m}>
                        {m}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className={LABEL_CLASS}>Catatan</label>
                  <input
                    type="text"
                    value={payNotes}
                    onChange={(e) => setPayNotes(e.target.value)}
                    placeholder="DP / pelunasan"
                    className={INPUT_CLASS}
                  />
                </div>
              </div>
            </>
          )}

          <div className="pt-1">
            <motion.button
              type="submit"
              disabled={isSaving}
              whileTap={isSaving ? undefined : { scale: 0.98 }}
              transition={MOTION_TRANSITIONS.micro}
              className="min-h-11 w-full rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground shadow-sm transition hover:bg-primary-hover disabled:opacity-60"
            >
              {isSaving ? "Menyimpan..." : "Simpan"}
            </motion.button>
          </div>
        </form>
      </div>
    </>
  );
}
