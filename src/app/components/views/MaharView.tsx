"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  AlertCircle,
  Camera,
  Eye,
  Gem,
  Plus,
  Trash2 as LucideTrash,
  X,
} from "lucide-react";
import type { Variants } from "motion/react";
import {
  MAHAR_CATEGORIES,
  MAHAR_STATUSES,
  type MaharCategory,
  type MaharItem,
  type MaharStatus,
  type MediaModuleKey,
  type StorageOperationResult,
} from "../../data/extras";
import { formatCompactRupiah, formatRupiah } from "../../data/planner";
import type { MediaAssetRecord } from "../../lib/storage/mediaDb";
import { EditIcon, TrashIcon } from "../IosIcons";
import {
  AnimatedModal,
  AnimatedPercentage,
  AnimatePresence,
  MOTION_DURATIONS,
  MOTION_EASINGS,
  MOTION_SPRINGS,
  MOTION_TRANSITIONS,
  listItemVariants,
  motion,
} from "../motion";
import {
  EmptyState,
  ProgressTrack,
  SectionPanel,
  StatusPill,
  type StatusPillTone,
} from "../ui";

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
  "min-h-11 w-full rounded-xl border border-border bg-surface-subtle px-3.5 text-sm text-foreground placeholder:text-muted-foreground outline-none transition focus:border-primary";

const SELECT_CLASS =
  "min-h-11 w-full rounded-xl border border-border bg-surface-subtle px-3 text-sm text-foreground outline-none transition focus:border-primary";

const LABEL_CLASS = "mb-1.5 block text-xs font-medium text-foreground";

const WEIGHT_RELEVANT_CATEGORIES = new Set<MaharCategory>([
  "Emas",
  "Perhiasan",
]);

function isWeightRelevant(category: MaharCategory): boolean {
  return WEIGHT_RELEVANT_CATEGORIES.has(category);
}

function getStatusTone(status: MaharStatus): StatusPillTone {
  switch (status) {
    case "Selesai":
      return "ok";
    case "Dalam Persiapan":
      return "warning";
    default:
      return "muted";
  }
}

function formatCurrencyDigits(rawDigits: string): string {
  const digits = rawDigits.replace(/\D/g, "");
  if (!digits) return "";
  return `Rp ${new Intl.NumberFormat("id-ID").format(Number(digits))}`;
}

function parseCurrencyDigits(value: string): number {
  const digits = value.replace(/\D/g, "");
  return digits ? Number(digits) : 0;
}

function formatTimestampId(iso: string): string {
  if (!iso) return "—";
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return iso;
  return parsed.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function buildAmountOrWeightSummary(params: {
  category: MaharCategory;
  numericValue?: number;
  quantity?: number;
  weightGrams?: number;
}): string {
  const parts: string[] = [];
  if (params.numericValue !== undefined && params.numericValue > 0) {
    parts.push(formatRupiah(params.numericValue));
  }
  if (
    isWeightRelevant(params.category) &&
    params.weightGrams !== undefined &&
    params.weightGrams > 0
  ) {
    parts.push(`${params.weightGrams} gram`);
  }
  if (params.quantity !== undefined && params.quantity > 0) {
    parts.push(`${params.quantity} ${params.category === "Uang Tunai" ? "paket" : "item"}`);
  }
  return parts.join(" · ") || "-";
}

type MaharDraftPayload = Omit<MaharItem, "id" | "createdAt" | "updatedAt">;

type MaharViewProps = {
  items: MaharItem[];
  hydrated: boolean;
  storageError: string | null;
  onDismissStorageError?: () => void;
  isAddOpen?: boolean;
  onAddOpenChange?: (open: boolean) => void;
  onAddItem: (item: MaharDraftPayload) => void;
  onUpdateItem: (id: string, item: MaharDraftPayload) => void;
  onDeleteItem: (id: string) => void;
  onChangeStatus: (id: string, status: MaharStatus) => void;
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

type MaharPhotoThumbProps = {
  mediaId: string;
  alt: string;
  onReadMedia: MaharViewProps["onReadMedia"];
  onPreview: (url: string, title: string) => void;
};

function MaharPhotoThumb({
  mediaId,
  alt,
  onReadMedia,
  onPreview,
}: MaharPhotoThumbProps) {
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [loadFailed, setLoadFailed] = useState(false);

  useEffect(() => {
    let active = true;
    let objectUrl: string | null = null;

    onReadMedia(mediaId).then((res) => {
      if (!active) return;
      if (res.ok && res.data?.blob) {
        objectUrl = URL.createObjectURL(res.data.blob);
        setImageUrl(objectUrl);
        setLoadFailed(false);
      } else {
        setLoadFailed(true);
      }
    });

    return () => {
      active = false;
      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
      }
    };
  }, [mediaId, onReadMedia]);

  if (loadFailed) {
    return (
      <div className="flex h-16 w-16 shrink-0 flex-col items-center justify-center rounded-xl border border-border bg-surface-muted text-muted-foreground">
        <Camera className="h-4 w-4" strokeWidth={1.7} />
        <span className="mt-0.5 text-[10px]">Foto hilang</span>
      </div>
    );
  }

  if (!imageUrl) {
    return (
      <div
        aria-label="Memuat foto mahar"
        className="h-16 w-16 shrink-0 animate-pulse rounded-xl border border-border bg-surface-muted"
      />
    );
  }

  return (
    <button
      type="button"
      onClick={() => onPreview(imageUrl, alt)}
      aria-label={`Lihat foto ${alt}`}
      className="group relative h-16 w-16 shrink-0 overflow-hidden rounded-xl border border-border bg-surface-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-sage"
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={imageUrl}
        alt={alt}
        className="h-full w-full object-cover transition duration-200 group-hover:scale-105"
      />
      <span className="absolute inset-0 flex items-center justify-center bg-black/35 text-white opacity-0 transition group-hover:opacity-100">
        <Eye className="h-4 w-4" />
      </span>
    </button>
  );
}

export default function MaharView({
  items,
  hydrated,
  storageError,
  onDismissStorageError,
  isAddOpen,
  onAddOpenChange,
  onAddItem,
  onUpdateItem,
  onDeleteItem,
  onChangeStatus,
  onUploadMedia,
  onReadMedia,
  onRemoveMedia,
  onShowToast,
}: MaharViewProps) {
  const [categoryFilter, setCategoryFilter] = useState<"Semua" | MaharCategory>(
    "Semua"
  );
  const [statusFilter, setStatusFilter] = useState<"Semua" | MaharStatus>(
    "Semua"
  );
  const [internalAddOpen, setInternalAddOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<MaharItem | null>(null);
  const [formSessionKey, setFormSessionKey] = useState(0);

  const [deleteTarget, setDeleteTarget] = useState<MaharItem | null>(null);
  const [previewPhoto, setPreviewPhoto] = useState<{
    url: string;
    title: string;
  } | null>(null);

  const modalOpen = (isAddOpen ?? internalAddOpen) || editingItem !== null;

  const openAddModal = () => {
    setEditingItem(null);
    setFormSessionKey((prev) => prev + 1);
    setInternalAddOpen(true);
    onAddOpenChange?.(true);
  };

  const openEditModal = (item: MaharItem) => {
    setEditingItem(item);
    setFormSessionKey((prev) => prev + 1);
    setInternalAddOpen(false);
    onAddOpenChange?.(false);
  };

  const closeFormModal = () => {
    setEditingItem(null);
    setInternalAddOpen(false);
    onAddOpenChange?.(false);
  };

  // Ringkasan aktual dari seluruh mahar
  const summary = useMemo(() => {
    const totalCount = items.length;
    const completedCount = items.filter((i) => i.status === "Selesai").length;
    const inProgressCount = items.filter(
      (i) => i.status === "Dalam Persiapan"
    ).length;
    const notStartedCount = items.filter(
      (i) => i.status === "Belum Disiapkan"
    ).length;

    const nominalItems = items.filter(
      (i) => typeof i.numericValue === "number" && i.numericValue > 0
    );
    const totalNominal = nominalItems.reduce(
      (sum, i) => sum + (i.numericValue ?? 0),
      0
    );
    const progressPct =
      totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

    return {
      totalCount,
      completedCount,
      inProgressCount,
      notStartedCount,
      nominalCount: nominalItems.length,
      totalNominal,
      progressPct,
    };
  }, [items]);

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      if (categoryFilter !== "Semua" && item.category !== categoryFilter) {
        return false;
      }
      if (statusFilter !== "Semua" && item.status !== statusFilter) {
        return false;
      }
      return true;
    });
  }, [categoryFilter, items, statusFilter]);

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    const target = deleteTarget;
    setDeleteTarget(null);

    if (target.mediaId) {
      const mediaResult = await onRemoveMedia(target.mediaId);
      if (!mediaResult.ok) {
        onShowToast(mediaResult.error);
      }
    }

    onDeleteItem(target.id);
    onShowToast(`Mahar "${target.name}" dihapus`);
  };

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

      {/* Ringkasan Mas Kawin & Mahar */}
      <SectionPanel variant="hero" ariaLabel="Ringkasan mahar pernikahan">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <p className="text-xs font-medium text-muted-foreground">
              Total Nilai Nominal Tercatat
            </p>
            <p className="mt-1 font-serif text-2xl font-normal leading-tight text-foreground tabular-nums-wedding sm:text-3xl">
              {summary.nominalCount > 0
                ? formatRupiah(summary.totalNominal)
                : "Belum ada nominal"}
            </p>
            <p className="mt-1 text-xs text-secondary-foreground">
              {summary.nominalCount > 0
                ? `Dihitung dari ${summary.nominalCount} item yang memiliki nilai nominal (${formatCompactRupiah(summary.totalNominal)})`
                : "Item tanpa nominal (mis. hafalan/seperangkat alat salat) tidak dijumlahkan."}
            </p>
          </div>

          <motion.button
            type="button"
            onClick={openAddModal}
            whileTap={{ scale: 0.96 }}
            transition={MOTION_TRANSITIONS.micro}
            className="inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-full bg-primary px-4 text-xs font-semibold text-primary-foreground shadow-sm transition hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-sage"
          >
            <Plus className="h-4 w-4" strokeWidth={2.2} />
            <span>Tambah Mahar</span>
          </motion.button>
        </div>

        {/* Progress Kesiapan Mahar */}
        <div className="mt-4 space-y-1.5">
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="font-medium text-secondary-foreground">
              Progres kesiapan ({summary.completedCount} dari {summary.totalCount}{" "}
              item selesai)
            </span>
            <span className="font-semibold text-primary tabular-nums-wedding">
              <AnimatedPercentage value={summary.progressPct} />
            </span>
          </div>
          <ProgressTrack
            value={summary.progressPct}
            size="md"
            variant="gradient"
          />
        </div>

        {/* 4 Statistik Status */}
        <div className="mt-4 grid grid-cols-2 gap-2 border-t border-divider pt-3.5 sm:grid-cols-4 sm:gap-3">
          <div className="min-w-0 rounded-xl border border-border/70 bg-surface/80 px-3 py-2.5">
            <p className="font-serif text-lg font-medium leading-tight text-foreground tabular-nums-wedding">
              {summary.totalCount}
            </p>
            <p className="mt-0.5 text-[11px] text-muted-foreground">
              Total Mahar
            </p>
          </div>

          <div className="min-w-0 rounded-xl border border-border/70 bg-surface/80 px-3 py-2.5">
            <p className="font-serif text-lg font-medium leading-tight text-status-ok tabular-nums-wedding">
              {summary.completedCount}
            </p>
            <p className="mt-0.5 text-[11px] text-muted-foreground">Selesai</p>
          </div>

          <div className="min-w-0 rounded-xl border border-border/70 bg-surface/80 px-3 py-2.5">
            <p className="font-serif text-lg font-medium leading-tight text-accent-gold tabular-nums-wedding">
              {summary.inProgressCount}
            </p>
            <p className="mt-0.5 text-[11px] text-muted-foreground">
              Dalam Persiapan
            </p>
          </div>

          <div className="min-w-0 rounded-xl border border-border/70 bg-surface/80 px-3 py-2.5">
            <p className="font-serif text-lg font-medium leading-tight text-secondary-foreground tabular-nums-wedding">
              {summary.notStartedCount}
            </p>
            <p className="mt-0.5 text-[11px] text-muted-foreground">
              Belum Disiapkan
            </p>
          </div>
        </div>
      </SectionPanel>

      {/* Filter Kategori & Status */}
      <SectionPanel className="space-y-3 !p-4" ariaLabel="Filter daftar mahar">
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-foreground">
              Kategori
            </span>
            {(categoryFilter !== "Semua" || statusFilter !== "Semua") && (
              <button
                type="button"
                onClick={() => {
                  setCategoryFilter("Semua");
                  setStatusFilter("Semua");
                }}
                className="text-xs font-medium text-primary underline hover:opacity-80"
              >
                Reset filter
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {(["Semua", ...MAHAR_CATEGORIES] as const).map((cat) => {
              const active = categoryFilter === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategoryFilter(cat)}
                  className={`min-h-8 shrink-0 whitespace-nowrap rounded-full border px-3 text-xs font-medium transition ${
                    active
                      ? "border-primary bg-primary font-semibold text-primary-foreground"
                      : "border-border bg-surface-subtle text-secondary-foreground hover:border-accent-sage hover:text-foreground"
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 border-t border-divider pt-2.5">
          <span className="mr-1 text-xs font-medium text-muted-foreground">
            Status:
          </span>
          {(["Semua", ...MAHAR_STATUSES] as const).map((st) => {
            const active = statusFilter === st;
            return (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`min-h-8 shrink-0 whitespace-nowrap rounded-full border px-3 text-xs font-medium transition ${
                  active
                    ? "border-primary bg-surface-muted font-semibold text-foreground"
                    : "border-border bg-surface text-secondary-foreground hover:border-accent-sage"
                }`}
              >
                {st}
              </button>
            );
          })}
        </div>
      </SectionPanel>

      {/* Daftar Mahar */}
      {!hydrated ? (
        <SectionPanel className="space-y-3 !p-4">
          <div className="h-5 w-40 animate-pulse rounded-lg bg-surface-muted" />
          <div className="h-20 w-full animate-pulse rounded-2xl bg-surface-muted" />
          <div className="h-20 w-full animate-pulse rounded-2xl bg-surface-muted" />
        </SectionPanel>
      ) : filteredItems.length === 0 ? (
        <EmptyState
          icon={<Gem className="h-6 w-6 text-accent-gold" strokeWidth={1.7} />}
          title={
            items.length === 0
              ? "Belum ada data mas kawin & mahar"
              : "Tidak ada mahar yang cocok dengan filter"
          }
          description={
            items.length === 0
              ? "Catat uang tunai, emas, perhiasan, seperangkat alat salat, dan perlengkapan mahar lainnya."
              : "Coba ubah pilihan kategori atau status untuk melihat item mahar lainnya."
          }
          action={
            items.length === 0 ? (
              <motion.button
                type="button"
                onClick={openAddModal}
                whileTap={{ scale: 0.96 }}
                transition={MOTION_TRANSITIONS.micro}
                className="inline-flex min-h-10 items-center gap-1.5 rounded-full bg-primary px-5 text-xs font-semibold text-primary-foreground transition hover:bg-primary-hover"
              >
                <Plus className="h-4 w-4" />
                Tambah Mahar Pertama
              </motion.button>
            ) : undefined
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          <AnimatePresence initial={false}>
            {filteredItems.map((item) => {
              const showWeight =
                isWeightRelevant(item.category) &&
                typeof item.weightGrams === "number" &&
                item.weightGrams > 0;

              return (
                <motion.article
                  key={item.id}
                  layout="position"
                  variants={listItemVariants}
                  initial="initial"
                  animate="animate"
                  exit="exit"
                  className="flex min-w-0 flex-col justify-between gap-3 rounded-2xl border border-border bg-surface p-4 transition-colors hover:border-accent-sage/70"
                >
                  <div className="flex min-w-0 items-start gap-3">
                    {item.mediaId && (
                      <MaharPhotoThumb
                        mediaId={item.mediaId}
                        alt={item.name}
                        onReadMedia={onReadMedia}
                        onPreview={(url, title) =>
                          setPreviewPhoto({ url, title })
                        }
                      />
                    )}

                    <div className="min-w-0 flex-1 space-y-1.5">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0 flex-1">
                          <h3 className="break-words text-sm font-semibold leading-snug text-foreground sm:text-[15px]">
                            {item.name}
                          </h3>
                          <div className="mt-1 flex flex-wrap items-center gap-1.5">
                            <StatusPill tone="muted">{item.category}</StatusPill>
                            <StatusPill tone={getStatusTone(item.status)}>
                              {item.status}
                            </StatusPill>
                          </div>
                        </div>

                        <div className="flex shrink-0 items-center gap-1">
                          <motion.button
                            type="button"
                            onClick={() => openEditModal(item)}
                            whileTap={{ scale: 0.92 }}
                            transition={MOTION_TRANSITIONS.micro}
                            aria-label={`Edit ${item.name}`}
                            title="Edit mahar"
                            className="flex h-8 w-8 items-center justify-center rounded-lg text-secondary-foreground transition hover:bg-surface-muted hover:text-foreground"
                          >
                            <EditIcon className="h-3.5 w-3.5" />
                          </motion.button>
                          <motion.button
                            type="button"
                            onClick={() => setDeleteTarget(item)}
                            whileTap={{ scale: 0.92 }}
                            transition={MOTION_TRANSITIONS.micro}
                            aria-label={`Hapus ${item.name}`}
                            title="Hapus mahar"
                            className="flex h-8 w-8 items-center justify-center rounded-lg text-secondary-foreground transition hover:bg-accent-rose-soft hover:text-accent-rose"
                          >
                            <TrashIcon className="h-3.5 w-3.5" />
                          </motion.button>
                        </div>
                      </div>

                      {/* Nilai, Jumlah, Berat */}
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs tabular-nums-wedding">
                        {typeof item.numericValue === "number" &&
                          item.numericValue > 0 && (
                            <span className="font-semibold text-foreground">
                              Nilai: {formatRupiah(item.numericValue)}
                            </span>
                          )}
                        {typeof item.quantity === "number" &&
                          item.quantity > 0 && (
                            <span className="text-secondary-foreground">
                              Jumlah: {item.quantity}{" "}
                              {item.category === "Uang Tunai" ? "paket" : "item"}
                            </span>
                          )}
                        {showWeight && (
                          <span className="text-secondary-foreground">
                            Berat: {item.weightGrams} gram
                          </span>
                        )}
                        {!item.numericValue &&
                          !item.quantity &&
                          !showWeight &&
                          item.amountOrWeight &&
                          item.amountOrWeight !== "-" && (
                            <span className="font-medium text-foreground">
                              {item.amountOrWeight}
                            </span>
                          )}
                      </div>

                      {item.notes && (
                        <p className="break-words text-xs leading-relaxed text-secondary-foreground">
                          {item.notes}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Aksi Status Cepat & Timestamp */}
                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-divider pt-2.5">
                    <div
                      className="flex flex-wrap items-center gap-1"
                      role="group"
                      aria-label={`Ubah status ${item.name}`}
                    >
                      {MAHAR_STATUSES.map((st) => {
                        const active = item.status === st;
                        return (
                          <button
                            key={st}
                            type="button"
                            onClick={() => onChangeStatus(item.id, st)}
                            aria-pressed={active}
                            className={`rounded-full px-2.5 py-1 text-[11px] font-medium whitespace-nowrap transition ${
                              active
                                ? st === "Selesai"
                                  ? "bg-status-ok-soft font-semibold text-status-ok"
                                  : st === "Dalam Persiapan"
                                    ? "bg-accent-gold-soft font-semibold text-[#5C4212] dark:text-[#F4E9D0]"
                                    : "bg-surface-muted font-semibold text-foreground"
                                : "border border-border bg-surface-subtle text-secondary-foreground hover:border-accent-sage"
                            }`}
                          >
                            {st}
                          </button>
                        );
                      })}
                    </div>

                    <p className="text-[11px] text-muted-foreground">
                      Dibuat {formatTimestampId(item.createdAt)} · Diperbarui{" "}
                      {formatTimestampId(item.updatedAt)}
                    </p>
                  </div>
                </motion.article>
              );
            })}
          </AnimatePresence>
        </div>
      )}

      {/* Bottom Sheet / Modal Tambah & Edit Mahar */}
      <AnimatedModal
        isOpen={modalOpen}
        onBackdropClick={closeFormModal}
        ariaLabelledBy="mahar-sheet-title"
        backdropClassName="fixed inset-0 z-50 flex items-end justify-center bg-black/45 p-0 backdrop-blur-sm dark:bg-black/65 md:items-center md:p-4"
        panelClassName="flex max-h-[90dvh] w-full max-w-md flex-col overflow-hidden rounded-t-[28px] border border-border bg-surface text-foreground shadow-2xl md:rounded-[28px]"
        panelVariants={bottomSheetVariants}
      >
        <MaharFormSheetBody
          key={`${formSessionKey}-${editingItem?.id ?? "new"}`}
          editingItem={editingItem}
          onClose={closeFormModal}
          onUploadMedia={onUploadMedia}
          onReadMedia={onReadMedia}
          onRemoveMedia={onRemoveMedia}
          onSave={(payload) => {
            if (editingItem) {
              onUpdateItem(editingItem.id, payload);
              onShowToast(`Mahar "${payload.name}" diperbarui`);
            } else {
              onAddItem(payload);
              onShowToast(`Mahar "${payload.name}" ditambahkan`);
            }
            closeFormModal();
          }}
        />
      </AnimatedModal>

      {/* Dialog Konfirmasi Hapus */}
      <AnimatedModal
        isOpen={deleteTarget !== null}
        onBackdropClick={() => setDeleteTarget(null)}
        ariaLabel="Konfirmasi hapus mahar"
        panelClassName="w-full max-w-sm rounded-3xl border border-border bg-surface p-5 text-foreground shadow-xl"
      >
        <h3 className="font-serif text-lg font-medium text-foreground">
          Hapus Data Mahar?
        </h3>
        <p className="mt-1.5 text-xs leading-relaxed text-secondary-foreground">
          Item{" "}
          <strong className="font-semibold text-foreground">
            {deleteTarget?.name}
          </strong>{" "}
          beserta foto lampirannya akan dihapus permanen dari daftar mahar.
        </p>
        <div className="mt-4 flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={() => setDeleteTarget(null)}
            className="min-h-10 rounded-full border border-border bg-surface-subtle px-4 text-xs font-semibold text-secondary-foreground transition hover:bg-surface-muted"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={handleConfirmDelete}
            className="min-h-10 rounded-full bg-accent-rose px-4 text-xs font-semibold text-white transition hover:opacity-90"
          >
            Ya, Hapus
          </button>
        </div>
      </AnimatedModal>

      {/* Modal Preview Foto */}
      <AnimatedModal
        isOpen={previewPhoto !== null}
        onBackdropClick={() => setPreviewPhoto(null)}
        ariaLabel={previewPhoto ? `Preview foto ${previewPhoto.title}` : "Preview foto"}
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
                aria-label="Tutup preview foto"
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-border bg-surface-subtle text-secondary-foreground hover:bg-surface-muted"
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

type MaharFormSheetBodyProps = {
  editingItem: MaharItem | null;
  onClose: () => void;
  onSave: (payload: MaharDraftPayload) => void;
  onUploadMedia: MaharViewProps["onUploadMedia"];
  onReadMedia: MaharViewProps["onReadMedia"];
  onRemoveMedia: MaharViewProps["onRemoveMedia"];
};

function MaharFormSheetBody({
  editingItem,
  onClose,
  onSave,
  onUploadMedia,
  onReadMedia,
  onRemoveMedia,
}: MaharFormSheetBodyProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [name, setName] = useState(editingItem?.name ?? "");
  const [category, setCategory] = useState<MaharCategory>(
    editingItem?.category ?? "Uang Tunai"
  );
  const [nominalInput, setNominalInput] = useState(
    editingItem?.numericValue
      ? formatCurrencyDigits(String(editingItem.numericValue))
      : ""
  );
  const [quantityInput, setQuantityInput] = useState(
    editingItem?.quantity ? String(editingItem.quantity) : "1"
  );
  const [weightInput, setWeightInput] = useState(
    editingItem?.weightGrams ? String(editingItem.weightGrams) : ""
  );
  const [status, setStatus] = useState<MaharStatus>(
    editingItem?.status ?? "Belum Disiapkan"
  );
  const [notes, setNotes] = useState(editingItem?.notes ?? "");

  const [existingMediaId, setExistingMediaId] = useState<string | undefined>(
    editingItem?.mediaId
  );
  const [existingPreviewUrl, setExistingPreviewUrl] = useState<string | null>(
    null
  );
  const [pendingFile, setPendingFile] = useState<File | null>(null);
  const [pendingPreviewUrl, setPendingPreviewUrl] = useState<string | null>(
    null
  );
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!existingMediaId || pendingFile) return;

    let active = true;
    let objectUrl: string | null = null;

    onReadMedia(existingMediaId).then((res) => {
      if (!active) return;
      if (res.ok && res.data?.blob) {
        objectUrl = URL.createObjectURL(res.data.blob);
        setExistingPreviewUrl(objectUrl);
      }
    });

    return () => {
      active = false;
      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
      }
    };
  }, [existingMediaId, onReadMedia, pendingFile]);

  useEffect(() => {
    return () => {
      if (pendingPreviewUrl) {
        URL.revokeObjectURL(pendingPreviewUrl);
      }
    };
  }, [pendingPreviewUrl]);

  const showWeightField = isWeightRelevant(category);
  const activePreviewUrl = pendingPreviewUrl ?? existingPreviewUrl;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (pendingPreviewUrl) {
      URL.revokeObjectURL(pendingPreviewUrl);
    }

    setPendingFile(file);
    setPendingPreviewUrl(URL.createObjectURL(file));
    setErrorMessage(null);
  };

  const handleClearPhoto = () => {
    if (pendingPreviewUrl) {
      URL.revokeObjectURL(pendingPreviewUrl);
    }
    setPendingFile(null);
    setPendingPreviewUrl(null);
    setExistingMediaId(undefined);
    setExistingPreviewUrl(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    if (!trimmedName) {
      setErrorMessage("Nama mahar wajib diisi.");
      return;
    }

    const parsedNominal = parseCurrencyDigits(nominalInput);
    if (category === "Uang Tunai" && parsedNominal <= 0) {
      setErrorMessage("Nominal uang tunai harus lebih dari Rp 0.");
      return;
    }

    const parsedQuantity = Math.max(1, Math.floor(Number(quantityInput) || 1));
    let parsedWeight: number | undefined;
    if (showWeightField && weightInput.trim()) {
      const normalizedWeight = Number(weightInput.replace(",", "."));
      if (!Number.isFinite(normalizedWeight) || normalizedWeight <= 0) {
        setErrorMessage("Berat mahar harus berupa angka lebih dari 0 gram.");
        return;
      }
      parsedWeight = Math.round(normalizedWeight * 100) / 100;
    }

    setIsSaving(true);
    setErrorMessage(null);

    try {
      let resolvedMediaId = existingMediaId;

      if (pendingFile) {
        const uploadResult = await onUploadMedia(pendingFile, "mahar");
        if (!uploadResult.ok) {
          setErrorMessage(uploadResult.error);
          setIsSaving(false);
          return;
        }
        resolvedMediaId = uploadResult.data.id;

        if (editingItem?.mediaId && editingItem.mediaId !== resolvedMediaId) {
          await onRemoveMedia(editingItem.mediaId);
        }
      } else if (editingItem?.mediaId && !existingMediaId) {
        await onRemoveMedia(editingItem.mediaId);
      }

      const numericValue = parsedNominal > 0 ? parsedNominal : undefined;
      const quantity =
        category === "Uang Tunai" && !quantityInput.trim()
          ? undefined
          : parsedQuantity;

      onSave({
        name: trimmedName,
        category,
        amountOrWeight: buildAmountOrWeightSummary({
          category,
          numericValue,
          quantity,
          weightGrams: parsedWeight,
        }),
        numericValue,
        quantity,
        weightGrams: parsedWeight,
        mediaId: resolvedMediaId,
        notes: notes.trim() || undefined,
        status,
      });
    } finally {
      setIsSaving(false);
    }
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
            id="mahar-sheet-title"
            className="font-serif text-[22px] font-normal leading-[26px] text-foreground"
          >
            {editingItem ? "Edit Mahar" : "Tambah Mahar"}
          </h2>
          <p className="mt-0.5 truncate text-xs text-secondary-foreground">
            Mas Kawin &amp; Mahar · Tersimpan lokal + foto di IndexedDB
          </p>
        </div>

        <motion.button
          type="button"
          onClick={onClose}
          aria-label="Tutup form mahar"
          whileTap={{ scale: 0.92 }}
          transition={MOTION_TRANSITIONS.micro}
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-border bg-surface-subtle text-secondary-foreground transition hover:bg-surface-muted hover:text-foreground"
        >
          <X className="h-4 w-4" />
        </motion.button>
      </div>

      <form
        onSubmit={handleSubmit}
        className="flex-1 space-y-4 overflow-y-auto px-5 pt-4 pb-[calc(20px+env(safe-area-inset-bottom,0px))] md:pb-6"
      >
        {errorMessage && (
          <p className="rounded-xl border border-accent-rose/30 bg-accent-rose-soft px-3.5 py-2.5 text-xs font-medium text-accent-rose">
            {errorMessage}
          </p>
        )}

        <div>
          <label htmlFor="mahar-name-input" className={LABEL_CLASS}>
            Nama mahar <span className="text-accent-gold">*</span>
          </label>
          <input
            id="mahar-name-input"
            type="text"
            autoFocus
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (errorMessage) setErrorMessage(null);
            }}
            placeholder={
              category === "Uang Tunai"
                ? "Contoh: Uang Tunai Mahar Akad"
                : category === "Emas"
                  ? "Contoh: Logam Mulia Antam"
                  : "Contoh: Seperangkat Alat Salat"
            }
            className={INPUT_CLASS}
          />
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label htmlFor="mahar-category-select" className={LABEL_CLASS}>
              Kategori
            </label>
            <select
              id="mahar-category-select"
              value={category}
              onChange={(e) => {
                setCategory(e.target.value as MaharCategory);
                if (errorMessage) setErrorMessage(null);
              }}
              className={SELECT_CLASS}
            >
              {MAHAR_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="mahar-status-select" className={LABEL_CLASS}>
              Status persiapan
            </label>
            <select
              id="mahar-status-select"
              value={status}
              onChange={(e) => setStatus(e.target.value as MaharStatus)}
              className={SELECT_CLASS}
            >
              {MAHAR_STATUSES.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div
          className={`grid gap-3 ${
            showWeightField ? "grid-cols-1 sm:grid-cols-3" : "grid-cols-2"
          }`}
        >
          <div className={showWeightField ? "sm:col-span-1" : ""}>
            <label htmlFor="mahar-nominal-input" className={LABEL_CLASS}>
              Nominal / Nilai (Rp){" "}
              {category === "Uang Tunai" ? (
                <span className="text-accent-gold">*</span>
              ) : (
                <span className="font-normal text-muted-foreground">
                  (opsional)
                </span>
              )}
            </label>
            <input
              id="mahar-nominal-input"
              type="text"
              inputMode="numeric"
              value={nominalInput}
              onChange={(e) => {
                setNominalInput(formatCurrencyDigits(e.target.value));
                if (errorMessage) setErrorMessage(null);
              }}
              placeholder="Rp 0"
              className={`${INPUT_CLASS} tabular-nums-wedding`}
            />
          </div>

          <div>
            <label htmlFor="mahar-qty-input" className={LABEL_CLASS}>
              Jumlah
            </label>
            <input
              id="mahar-qty-input"
              type="number"
              min={1}
              value={quantityInput}
              onChange={(e) => setQuantityInput(e.target.value)}
              placeholder="1"
              className={`${INPUT_CLASS} tabular-nums-wedding`}
            />
          </div>

          {showWeightField && (
            <div>
              <label htmlFor="mahar-weight-input" className={LABEL_CLASS}>
                Berat (gram)
              </label>
              <input
                id="mahar-weight-input"
                type="text"
                inputMode="decimal"
                value={weightInput}
                onChange={(e) => {
                  setWeightInput(e.target.value);
                  if (errorMessage) setErrorMessage(null);
                }}
                placeholder="Contoh: 10"
                className={`${INPUT_CLASS} tabular-nums-wedding`}
              />
            </div>
          )}
        </div>

        {/* Upload Foto Opsional */}
        <div>
          <label className={LABEL_CLASS}>
            Foto mahar{" "}
            <span className="font-normal text-muted-foreground">
              (opsional · JPG/PNG/WEBP maks 5 MB)
            </span>
          </label>
          <input
            ref={fileInputRef}
            type="file"
            accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
            onChange={handleFileChange}
            className="hidden"
          />

          {activePreviewUrl ? (
            <div className="flex items-center justify-between gap-3 rounded-2xl border border-border bg-surface-subtle p-2.5">
              <div className="flex min-w-0 items-center gap-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={activePreviewUrl}
                  alt="Preview foto mahar"
                  className="h-14 w-14 shrink-0 rounded-xl object-cover"
                />
                <div className="min-w-0">
                  <p className="truncate text-xs font-medium text-foreground">
                    {pendingFile ? pendingFile.name : "Foto tersimpan"}
                  </p>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="mt-0.5 text-xs font-semibold text-primary underline"
                  >
                    Ganti foto
                  </button>
                </div>
              </div>
              <button
                type="button"
                onClick={handleClearPhoto}
                aria-label="Hapus foto mahar"
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-secondary-foreground hover:bg-accent-rose-soft hover:text-accent-rose"
              >
                <LucideTrash className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-dashed border-border bg-surface-subtle px-4 py-2.5 text-xs font-medium text-secondary-foreground transition hover:border-accent-sage hover:text-foreground"
            >
              <Camera className="h-4 w-4" />
              <span>Pilih foto mahar dari perangkat</span>
            </button>
          )}
        </div>

        <div>
          <label htmlFor="mahar-notes-input" className={LABEL_CLASS}>
            Catatan{" "}
            <span className="font-normal text-muted-foreground">(opsional)</span>
          </label>
          <textarea
            id="mahar-notes-input"
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Catatan desain box, kadar emas, atau keterangan tambahan..."
            className="w-full resize-none rounded-xl border border-border bg-surface-subtle px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground outline-none transition focus:border-primary"
          />
        </div>

        <div className="pt-1">
          <motion.button
            type="submit"
            disabled={isSaving}
            whileTap={isSaving ? undefined : { scale: 0.98 }}
            transition={MOTION_TRANSITIONS.micro}
            className="min-h-11 w-full rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground shadow-sm transition hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSaving
              ? "Menyimpan..."
              : editingItem
                ? "Simpan Perubahan"
                : "Simpan Mahar"}
          </motion.button>
        </div>
      </form>
    </>
  );
}
