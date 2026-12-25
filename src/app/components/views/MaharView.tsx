"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  AlertCircle,
  Camera,
  ChevronRight,
  Eye,
  Gem,
  ReceiptText,
  Trash2 as LucideTrash,
  X,
} from "lucide-react";
import type { Variants } from "motion/react";
import {
  MAHAR_STATUSES,
  getMaharActualCost,
  getMaharEffectiveCost,
  getMaharEstimatedCost,
  type MaharItem,
  type MaharStatus,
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
  AnimatedPercentage,
  AnimatePresence,
  MOTION_DURATIONS,
  MOTION_EASINGS,
  MOTION_SPRINGS,
  MOTION_TRANSITIONS,
  listItemVariants,
  motion,
  pageVariants,
} from "../motion";
import {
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

function isWeightRelevant(category: string): boolean {
  const lower = category.toLowerCase();
  return (
    lower.includes("emas") ||
    lower.includes("logam") ||
    lower.includes("perhiasan") ||
    lower.includes("custom")
  );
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

function getMaharStatusLabel(status: MaharStatus): string {
  if (status === "Dalam Persiapan") return "Dalam Proses";
  if (status === "Selesai") return "Siap";
  return status;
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

function getTodayDateString(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function formatDisplayDate(dateStr?: string): string {
  if (!dateStr) return "—";
  const parsed = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return parsed.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function buildAmountOrWeightSummary(params: {
  category: string;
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
    const unit = params.category.toLowerCase().includes("uang")
      ? "paket"
      : "item";
    parts.push(`${params.quantity} ${unit}`);
  }
  return parts.join(" · ") || "-";
}

type MaharDraftPayload = Omit<MaharItem, "id" | "createdAt" | "updatedAt">;

type MaharViewProps = {
  categories: string[];
  items: MaharItem[];
  payments?: PaymentTransaction[];
  hydrated: boolean;
  storageError: string | null;
  onDismissStorageError?: () => void;
  selectedCategory?: string | null;
  onSelectCategory?: (category: string | null) => void;
  selectedItemId?: string | null;
  onSelectItem?: (id: string | null) => void;
  isAddOpen?: boolean;
  onAddOpenChange?: (open: boolean) => void;
  onGoToAnggaran?: (tab?: "budgeting" | "pembayaran") => void;
  onAddCategory: (name: string) => void;
  onRenameCategory: (oldName: string, newName: string) => void;
  onDeleteCategory: (name: string) => void;
  onAddPayment?: (
    tx: Omit<PaymentTransaction, "id" | "createdAt" | "updatedAt">
  ) => void;
  onDeletePayment?: (id: string) => void;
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
  sizeClass?: string;
  onReadMedia: MaharViewProps["onReadMedia"];
  onPreview: (url: string, title: string) => void;
};

function MaharPhotoThumb({
  mediaId,
  alt,
  sizeClass = "h-20 w-20",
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
      <div
        className={`flex shrink-0 flex-col items-center justify-center rounded-xl border border-border bg-surface-muted text-muted-foreground ${sizeClass}`}
      >
        <Camera className="h-4 w-4" strokeWidth={1.7} />
        <span className="mt-0.5 text-[10px]">Foto hilang</span>
      </div>
    );
  }

  if (!imageUrl) {
    return (
      <div
        aria-label="Memuat foto mahar"
        className={`shrink-0 animate-pulse rounded-xl border border-border bg-surface-muted ${sizeClass}`}
      />
    );
  }

  return (
    <button
      type="button"
      onClick={() => onPreview(imageUrl, alt)}
      aria-label={`Lihat foto ${alt}`}
      className={`group relative shrink-0 overflow-hidden rounded-xl border border-border bg-surface-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-sage ${sizeClass}`}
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
  categories,
  items,
  payments = [],
  hydrated,
  storageError,
  onDismissStorageError,
  selectedCategory: controlledCategory,
  onSelectCategory,
  selectedItemId: controlledSelectedId,
  onSelectItem,
  isAddOpen: controlledAddOpen,
  onAddOpenChange,
  onGoToAnggaran,
  onAddCategory,
  onRenameCategory,
  onDeleteCategory,
  onAddPayment,
  onDeletePayment,
  onAddItem,
  onUpdateItem,
  onDeleteItem,
  onChangeStatus,
  onUploadMedia,
  onReadMedia,
  onRemoveMedia,
  onShowToast,
}: MaharViewProps) {
  // Category CRUD states (edit/hapus inline; tambah lewat FAB)
  const [editingCategory, setEditingCategory] = useState<string | null>(null);
  const [editingCategoryInput, setEditingCategoryInput] = useState("");
  const [deleteCategoryTarget, setDeleteCategoryTarget] = useState<
    string | null
  >(null);

  // 3-Level navigation & scroll preservation (Main -> Category Detail -> Item Detail)
  const [internalSelectedCategory, setInternalSelectedCategory] = useState<
    string | null
  >(null);
  const activeCategoryRaw =
    controlledCategory !== undefined
      ? controlledCategory
      : internalSelectedCategory;
  const activeCategory =
    activeCategoryRaw && categories.includes(activeCategoryRaw)
      ? activeCategoryRaw
      : null;

  const [internalSelectedId, setInternalSelectedId] = useState<string | null>(
    null
  );
  const activeSelectedId =
    controlledSelectedId !== undefined
      ? controlledSelectedId
      : internalSelectedId;

  const level1ScrollRef = useRef<number>(0);
  const level2ScrollRef = useRef<number>(0);

  // Add/Edit/Delete/Preview states
  const [internalAddOpen, setInternalAddOpen] = useState(false);
  const isAddOpen =
    controlledAddOpen !== undefined ? controlledAddOpen : internalAddOpen;
  const [editingItem, setEditingItem] = useState<MaharItem | null>(null);
  const [formSessionKey, setFormSessionKey] = useState(0);
  const [deleteTarget, setDeleteTarget] = useState<MaharItem | null>(null);
  const [previewPhoto, setPreviewPhoto] = useState<{
    url: string;
    title: string;
  } | null>(null);

  const modalOpen = isAddOpen || editingItem !== null;

  const setSelectedCategory = (nextCategory: string | null) => {
    setInternalSelectedCategory(nextCategory);
    onSelectCategory?.(nextCategory);
  };

  const setSelectedId = (nextId: string | null) => {
    setInternalSelectedId(nextId);
    onSelectItem?.(nextId);
  };

  const setAddModalOpen = (open: boolean) => {
    setInternalAddOpen(open);
    onAddOpenChange?.(open);
  };

  const openCategoryView = (cat: string) => {
    if (typeof window !== "undefined") {
      level1ScrollRef.current = window.scrollY;
      window.scrollTo({ top: 0, behavior: "auto" });
    }
    setEditingCategory(null);
    setEditingCategoryInput("");
    setSelectedId(null);
    setSelectedCategory(cat);
  };

  const openDetailView = (itemId: string) => {
    if (typeof window !== "undefined") {
      level2ScrollRef.current = window.scrollY;
      window.scrollTo({ top: 0, behavior: "auto" });
    }
    setSelectedId(itemId);
  };

  useEffect(() => {
    if (activeSelectedId !== null) return;
    if (activeCategory !== null && level2ScrollRef.current > 0) {
      const savedY = level2ScrollRef.current;
      level2ScrollRef.current = 0;
      const frameId = window.requestAnimationFrame(() => {
        window.scrollTo({ top: savedY, behavior: "auto" });
      });
      return () => window.cancelAnimationFrame(frameId);
    }
    if (activeCategory === null && level1ScrollRef.current > 0) {
      const savedY = level1ScrollRef.current;
      level1ScrollRef.current = 0;
      const frameId = window.requestAnimationFrame(() => {
        window.scrollTo({ top: savedY, behavior: "auto" });
      });
      return () => window.cancelAnimationFrame(frameId);
    }
  }, [activeCategory, activeSelectedId]);

  const openEditModal = (item: MaharItem) => {
    setEditingItem(item);
    setFormSessionKey((prev) => prev + 1);
    setAddModalOpen(false);
  };

  const closeFormModal = () => {
    setEditingItem(null);
    setFormSessionKey((prev) => prev + 1);
    setAddModalOpen(false);
  };

  useEffect(() => {
    if (
      !modalOpen &&
      deleteTarget === null &&
      deleteCategoryTarget === null &&
      previewPhoto === null
    ) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      if (previewPhoto !== null) {
        setPreviewPhoto(null);
        return;
      }
      if (deleteTarget !== null) {
        setDeleteTarget(null);
        return;
      }
      if (deleteCategoryTarget !== null) {
        setDeleteCategoryTarget(null);
        return;
      }
      setEditingItem(null);
      setFormSessionKey((prev) => prev + 1);
      setInternalAddOpen(false);
      onAddOpenChange?.(false);
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [
    deleteCategoryTarget,
    deleteTarget,
    modalOpen,
    onAddOpenChange,
    previewPhoto,
  ]);

  // Ringkasan aktual dari seluruh mahar
  const summary = useMemo(() => {
    const totalCount = items.length;
    const completedCount = items.filter((i) => i.status === "Selesai").length;
    const pendingCount = totalCount - completedCount;

    const totalEstimate = items.reduce((sum, item) => {
      const est = getMaharEstimatedCost(item);
      return sum + (est > 0 ? est : getMaharEffectiveCost(item));
    }, 0);
    const totalEffective = items.reduce(
      (sum, item) => sum + getMaharEffectiveCost(item),
      0
    );
    const progressPct =
      totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

    return {
      totalCount,
      completedCount,
      pendingCount,
      totalEstimate,
      totalEffective,
      progressPct,
    };
  }, [items]);

  const categoryItems = useMemo(() => {
    if (!activeCategory) return [];
    return items.filter((item) => item.category === activeCategory);
  }, [activeCategory, items]);

  const categorySummary = useMemo(() => {
    const readyCount = categoryItems.filter(
      (item) => item.status === "Selesai"
    ).length;
    const totalNominal = categoryItems.reduce(
      (sum, item) => sum + getMaharEffectiveCost(item),
      0
    );
    return { readyCount, totalNominal };
  }, [categoryItems]);

  const selectedItem = useMemo(
    () =>
      activeSelectedId
        ? (items.find((item) => item.id === activeSelectedId) ?? null)
        : null,
    [activeSelectedId, items]
  );

  const selectedItemPayments = useMemo(
    () =>
      selectedItem
        ? payments.filter((p) => p.maharItemId === selectedItem.id)
        : [],
    [payments, selectedItem]
  );

  const deleteCategoryItemCount = useMemo(
    () =>
      deleteCategoryTarget
        ? items.filter((i) => i.category === deleteCategoryTarget).length
        : 0,
    [deleteCategoryTarget, items]
  );

  const handleRenameCategorySubmit = (e: React.FormEvent, oldName: string) => {
    e.preventDefault();
    const trimmed = editingCategoryInput.trim();
    if (!trimmed) {
      setEditingCategory(null);
      setEditingCategoryInput("");
      return;
    }
    if (
      trimmed.toLowerCase() !== oldName.toLowerCase() &&
      categories.some((c) => c.toLowerCase() === trimmed.toLowerCase())
    ) {
      onShowToast(`Kategori "${trimmed}" sudah ada`);
      return;
    }
    if (trimmed !== oldName) {
      onRenameCategory(oldName, trimmed);
      onShowToast(`Kategori diperbarui menjadi "${trimmed}"`);
    }
    setEditingCategory(null);
    setEditingCategoryInput("");
  };

  const requestDeleteCategory = (cat: string) => {
    if (categories.length <= 1) {
      onShowToast("Minimal harus tersedia 1 kategori mahar");
      return;
    }
    setDeleteCategoryTarget(cat);
  };

  const handleConfirmDeleteCategory = () => {
    if (!deleteCategoryTarget) return;
    const cat = deleteCategoryTarget;
    setDeleteCategoryTarget(null);
    onDeleteCategory(cat);
    onShowToast(`Kategori "${cat}" dihapus`);
  };

  const handleConfirmDeleteItem = async () => {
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
    if (activeSelectedId === target.id) {
      setSelectedId(null);
    }
    onShowToast(`Mahar "${target.name}" dihapus`);
  };

  const renderStorageBanner = () =>
    storageError ? (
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
    ) : null;

  return (
    <div className="space-y-4">
      {renderStorageBanner()}

      <AnimatePresence mode="wait" initial={false}>
        {selectedItem ? (
          <motion.div
            key={`mahar-detail-${selectedItem.id}`}
            variants={pageVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            className="space-y-4"
          >
            {/* Header Detail Item */}
            <div className="rounded-2xl border border-border bg-surface p-3.5 sm:p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0 flex-1 space-y-1.5">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <StatusPill tone="muted">{selectedItem.category}</StatusPill>
                    <StatusPill tone={getStatusTone(selectedItem.status)}>
                      {getMaharStatusLabel(selectedItem.status)}
                    </StatusPill>
                  </div>
                  <h2 className="break-words font-serif text-xl font-medium leading-snug text-foreground sm:text-2xl">
                    {selectedItem.name}
                  </h2>
                  {selectedItem.description && (
                    <p className="break-words text-xs leading-relaxed text-secondary-foreground sm:text-sm">
                      {selectedItem.description}
                    </p>
                  )}
                </div>

                <div className="flex shrink-0 items-center gap-1.5">
                  <motion.button
                    type="button"
                    onClick={() => openEditModal(selectedItem)}
                    whileTap={{ scale: 0.94 }}
                    transition={MOTION_TRANSITIONS.micro}
                    className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-border bg-surface-subtle px-3.5 text-xs font-semibold text-foreground transition hover:border-accent-sage hover:bg-surface-muted"
                  >
                    <EditIcon className="h-3.5 w-3.5" />
                    <span>Edit</span>
                  </motion.button>
                  <motion.button
                    type="button"
                    onClick={() => setDeleteTarget(selectedItem)}
                    whileTap={{ scale: 0.94 }}
                    transition={MOTION_TRANSITIONS.micro}
                    className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-border bg-surface-subtle px-3.5 text-xs font-semibold text-accent-rose transition hover:border-accent-rose/40 hover:bg-accent-rose-soft"
                  >
                    <TrashIcon className="h-3.5 w-3.5" />
                    <span>Hapus</span>
                  </motion.button>
                </div>
              </div>

              {/* Pengubah Status Persiapan Cepat */}
              <div
                className="mt-3.5 flex flex-wrap items-center gap-1.5 border-t border-divider pt-3"
                role="group"
                aria-label={`Ubah status ${selectedItem.name}`}
              >
                <span className="mr-1 text-xs font-medium text-secondary-foreground">
                  Status persiapan:
                </span>
                {MAHAR_STATUSES.map((st) => {
                  const active = selectedItem.status === st;
                  return (
                    <button
                      key={st}
                      type="button"
                      onClick={() => onChangeStatus(selectedItem.id, st)}
                      aria-pressed={active}
                      className={`whitespace-nowrap rounded-full px-3 py-1 text-xs font-medium transition ${active
                          ? st === "Selesai"
                            ? "bg-status-ok-soft font-semibold text-status-ok"
                            : st === "Dalam Persiapan"
                              ? "bg-accent-gold-soft font-semibold text-[#5C4212] dark:text-[#F4E9D0]"
                              : "bg-surface-muted font-semibold text-foreground"
                          : "border border-border bg-background text-secondary-foreground hover:border-accent-sage"
                        }`}
                    >
                      {getMaharStatusLabel(st)}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Informasi Mahar Lengkap */}
            <SectionPanel className="!p-4 sm:!p-5" ariaLabel="Informasi mahar">
              <h3 className="font-serif text-lg font-medium text-foreground">
                Informasi Mahar
              </h3>

              <div className="mt-3.5 flex flex-col gap-4 sm:flex-row sm:items-start">
                {selectedItem.mediaId ? (
                  <MaharPhotoThumb
                    mediaId={selectedItem.mediaId}
                    alt={selectedItem.name}
                    sizeClass="h-28 w-28 sm:h-32 sm:w-32"
                    onReadMedia={onReadMedia}
                    onPreview={(url, title) => setPreviewPhoto({ url, title })}
                  />
                ) : (
                  <div className="flex h-24 w-24 shrink-0 flex-col items-center justify-center rounded-xl border border-dashed border-border bg-surface-subtle text-center text-muted-foreground sm:h-28 sm:w-28">
                    <Camera className="h-5 w-5" strokeWidth={1.6} />
                    <span className="mt-1 px-2 text-[10px] leading-tight">
                      Belum ada foto
                    </span>
                  </div>
                )}

                <dl className="grid min-w-0 flex-1 grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <dt className="text-[11px] font-medium text-muted-foreground">
                      Nama Item
                    </dt>
                    <dd className="mt-0.5 break-words text-sm font-semibold text-foreground">
                      {selectedItem.name}
                    </dd>
                  </div>

                  <div>
                    <dt className="text-[11px] font-medium text-muted-foreground">
                      Kategori
                    </dt>
                    <dd className="mt-0.5 text-sm font-semibold text-foreground">
                      {selectedItem.category}
                    </dd>
                  </div>

                  <div className="sm:col-span-2">
                    <dt className="text-[11px] font-medium text-muted-foreground">
                      Deskripsi
                    </dt>
                    <dd className="mt-0.5 break-words text-sm text-secondary-foreground">
                      {selectedItem.description || "—"}
                    </dd>
                  </div>

                  <div>
                    <dt className="text-[11px] font-medium text-muted-foreground">
                      Harga Estimasi
                    </dt>
                    <dd className="mt-0.5 text-sm font-semibold text-foreground tabular-nums-wedding">
                      {getMaharEstimatedCost(selectedItem) > 0
                        ? formatRupiah(getMaharEstimatedCost(selectedItem))
                        : "—"}
                    </dd>
                  </div>

                  <div>
                    <dt className="text-[11px] font-medium text-muted-foreground">
                      Harga Aktual
                    </dt>
                    <dd className="mt-0.5 text-sm font-semibold text-foreground tabular-nums-wedding">
                      {getMaharActualCost(selectedItem) > 0
                        ? formatRupiah(getMaharActualCost(selectedItem))
                        : "—"}
                    </dd>
                  </div>

                  <div>
                    <dt className="text-[11px] font-medium text-muted-foreground">
                      Jumlah
                    </dt>
                    <dd className="mt-0.5 text-sm font-medium text-foreground tabular-nums-wedding">
                      {typeof selectedItem.quantity === "number" &&
                        selectedItem.quantity > 0
                        ? `${selectedItem.quantity} ${selectedItem.category.toLowerCase().includes("uang")
                          ? "paket"
                          : "item"
                        }`
                        : "—"}
                    </dd>
                  </div>

                  {(isWeightRelevant(selectedItem.category) ||
                    (typeof selectedItem.weightGrams === "number" &&
                      selectedItem.weightGrams > 0)) && (
                      <div>
                        <dt className="text-[11px] font-medium text-muted-foreground">
                          Berat
                        </dt>
                        <dd className="mt-0.5 text-sm font-medium text-foreground tabular-nums-wedding">
                          {typeof selectedItem.weightGrams === "number" &&
                            selectedItem.weightGrams > 0
                            ? `${selectedItem.weightGrams} gram`
                            : "—"}
                        </dd>
                      </div>
                    )}

                  <div>
                    <dt className="text-[11px] font-medium text-muted-foreground">
                      Tanggal Pembelian
                    </dt>
                    <dd className="mt-0.5 text-sm font-medium text-foreground">
                      {formatDisplayDate(selectedItem.purchaseDate)}
                    </dd>
                  </div>

                  <div>
                    <dt className="text-[11px] font-medium text-muted-foreground">
                      Target Selesai
                    </dt>
                    <dd className="mt-0.5 text-sm font-medium text-foreground">
                      {formatDisplayDate(selectedItem.targetDate)}
                    </dd>
                  </div>

                  <div>
                    <dt className="text-[11px] font-medium text-muted-foreground">
                      Tempat Pembelian
                    </dt>
                    <dd className="mt-0.5 break-words text-sm font-medium text-foreground">
                      {selectedItem.purchaseLocation || "—"}
                    </dd>
                  </div>

                  <div>
                    <dt className="text-[11px] font-medium text-muted-foreground">
                      Status Persiapan
                    </dt>
                    <dd className="mt-1">
                      <StatusPill tone={getStatusTone(selectedItem.status)}>
                        {getMaharStatusLabel(selectedItem.status)}
                      </StatusPill>
                    </dd>
                  </div>

                  <div className="sm:col-span-2">
                    <dt className="text-[11px] font-medium text-muted-foreground">
                      Catatan
                    </dt>
                    <dd className="mt-0.5 break-words text-sm leading-relaxed text-secondary-foreground">
                      {selectedItem.notes || "Tidak ada catatan tambahan."}
                    </dd>
                  </div>
                </dl>
              </div>
            </SectionPanel>

            {/* Informasi Anggaran & Pembayaran */}
            {(() => {
              const totalCost = getMaharEffectiveCost(selectedItem);
              const actualCost = getMaharActualCost(selectedItem);
              const paidTotal = selectedItemPayments.reduce(
                (sum, p) => sum + p.amount,
                0
              );
              const remaining = Math.max(0, totalCost - paidTotal);
              const payPct =
                totalCost > 0
                  ? Math.min(100, Math.round((paidTotal / totalCost) * 100))
                  : 0;
              const paymentStatusLabel =
                totalCost > 0 && paidTotal >= totalCost
                  ? "Lunas"
                  : paidTotal > 0
                    ? "Sebagian"
                    : "Belum Dibayar";
              const paymentStatusTone: StatusPillTone =
                paymentStatusLabel === "Lunas"
                  ? "ok"
                  : paymentStatusLabel === "Sebagian"
                    ? "warning"
                    : "muted";

              return (
                <SectionPanel
                  className="!p-4 sm:!p-5"
                  ariaLabel="Informasi anggaran dan pembayaran mahar"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-serif text-lg font-medium text-foreground">
                          Anggaran &amp; Pembayaran
                        </h3>
                        <StatusPill tone={totalCost > 0 ? "ok" : "muted"}>
                          {totalCost > 0
                            ? "Terhubung ke Anggaran"
                            : "Belum Masuk Anggaran"}
                        </StatusPill>
                        {totalCost > 0 && (
                          <StatusPill tone={paymentStatusTone}>
                            {paymentStatusLabel}
                          </StatusPill>
                        )}
                      </div>
                      <p className="mt-0.5 text-xs text-secondary-foreground">
                        {totalCost <= 0
                          ? "Isi harga estimasi atau aktual untuk menghubungkan otomatis ke Budgeting (Plan A)"
                          : actualCost > 0
                            ? "Menggunakan harga aktual ke Budgeting (Plan A)"
                            : "Menggunakan harga estimasi ke Budgeting (Plan A)"}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {onGoToAnggaran && (
                        <button
                          type="button"
                          onClick={() => onGoToAnggaran("pembayaran")}
                          className="text-xs font-semibold text-primary underline hover:opacity-80"
                        >
                          Kelola di Anggaran →
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="mt-3.5 grid grid-cols-3 divide-x divide-border rounded-2xl border border-border bg-surface-subtle p-3">
                    <div className="min-w-0 pr-2">
                      <p className="font-serif text-sm font-medium text-foreground tabular-nums-wedding sm:text-base">
                        {formatCompactRupiah(totalCost)}
                      </p>
                      <p className="mt-0.5 text-[11px] text-muted-foreground">
                        Total Biaya
                      </p>
                    </div>
                    <div className="min-w-0 px-2">
                      <p className="font-serif text-sm font-medium text-status-ok tabular-nums-wedding sm:text-base">
                        {formatCompactRupiah(paidTotal)}
                      </p>
                      <p className="mt-0.5 text-[11px] text-muted-foreground">
                        Total Pembayaran
                      </p>
                    </div>
                    <div className="min-w-0 pl-2">
                      <p className="font-serif text-sm font-medium text-accent-gold tabular-nums-wedding sm:text-base">
                        {formatCompactRupiah(remaining)}
                      </p>
                      <p className="mt-0.5 text-[11px] text-muted-foreground">
                        Sisa Pembayaran
                      </p>
                    </div>
                  </div>

                  {totalCost > 0 && (
                    <div className="mt-3 space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-secondary-foreground">
                          Progres pelunasan item
                        </span>
                        <span className="font-semibold text-foreground tabular-nums-wedding">
                          {payPct}%
                        </span>
                      </div>
                      <ProgressTrack value={payPct} size="sm" variant="solid" />
                    </div>
                  )}

                  <div className="mt-4 border-t border-divider pt-3.5">
                    <div className="mb-2 flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-foreground">
                        Riwayat Transaksi ({selectedItemPayments.length})
                      </span>
                    </div>

                    {selectedItemPayments.length > 0 ? (
                      <ul className="divide-y divide-divider rounded-xl border border-border bg-background">
                        {selectedItemPayments.map((tx) => (
                          <li
                            key={tx.id}
                            className="flex items-center justify-between gap-3 px-3.5 py-2.5 text-xs"
                          >
                            <div className="min-w-0 flex-1">
                              <p className="truncate font-medium text-foreground">
                                {tx.title}
                              </p>
                              <p className="mt-0.5 truncate text-[11px] text-muted-foreground">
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
                                  title="Hapus transaksi"
                                  className="flex h-7 w-7 items-center justify-center rounded-lg text-muted-foreground transition hover:bg-accent-rose-soft hover:text-accent-rose"
                                >
                                  <TrashIcon className="h-3.5 w-3.5" />
                                </button>
                              )}
                            </div>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <div className="flex items-center gap-2.5 rounded-xl border border-border bg-surface-subtle/60 px-3.5 py-3 text-xs text-secondary-foreground">
                        <ReceiptText className="h-4 w-4 shrink-0 text-muted-foreground" />
                        <span>
                          Belum ada transaksi pembayaran tercatat untuk mahar
                          ini. Gunakan tombol (+) di bawah untuk mencatat
                          pembayaran.
                        </span>
                      </div>
                    )}
                  </div>
                </SectionPanel>
              );
            })()}
          </motion.div>
        ) : activeCategory ? (
          <motion.div
            key={`mahar-cat-${activeCategory}`}
            variants={pageVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            className="space-y-4"
          >
            {/* Header Detail Kategori */}
            <SectionPanel
              className="!p-4 sm:!p-5"
              ariaLabel={`Detail kategori ${activeCategory}`}
            >
              <div className="min-w-0">
                <h2 className="break-words font-serif text-xl font-medium leading-snug text-foreground sm:text-2xl">
                  {activeCategory}
                </h2>
                <p className="mt-1 text-xs text-secondary-foreground tabular-nums-wedding">
                  {categoryItems.length} item dalam kategori
                  {categoryItems.length > 0 && (
                    <>
                      {" "}
                      • {categorySummary.readyCount} siap • Total{" "}
                      <span className="font-semibold text-foreground">
                        {formatRupiah(categorySummary.totalNominal)}
                      </span>
                    </>
                  )}
                </p>
              </div>
            </SectionPanel>

            {/* Daftar Item dalam Kategori */}
            <SectionPanel
              className="!p-3.5 sm:!p-5"
              ariaLabel={`Daftar item kategori ${activeCategory}`}
            >
              {!hydrated ? (
                <div className="space-y-2.5">
                  <div className="h-16 w-full animate-pulse rounded-2xl bg-surface-muted" />
                  <div className="h-16 w-full animate-pulse rounded-2xl bg-surface-muted" />
                </div>
              ) : categoryItems.length === 0 ? (
                <div className="flex flex-col items-center gap-2.5 py-8 text-center">
                  <Gem className="h-8 w-8 text-accent-gold" strokeWidth={1.6} />
                  <p className="text-[15px] font-semibold text-foreground">
                    Belum ada item di kategori {activeCategory}
                  </p>
                  <p className="max-w-sm text-xs leading-relaxed text-secondary-foreground">
                    Gunakan tombol (+) di bawah untuk menambahkan item mahar ke
                    kategori ini agar otomatis memperbarui progres dan Budgeting.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-2.5">
                  <AnimatePresence initial={false}>
                    {categoryItems.map((item) => {
                      const isDone = item.status === "Selesai";
                      const effectiveCost = getMaharEffectiveCost(item);
                      const hasActual = getMaharActualCost(item) > 0;
                      const unit = item.category
                        .toLowerCase()
                        .includes("uang")
                        ? "paket"
                        : "item";

                      return (
                        <motion.button
                          key={item.id}
                          type="button"
                          variants={listItemVariants}
                          initial="initial"
                          animate="animate"
                          exit="exit"
                          whileHover={{
                            y: -1,
                            transition: MOTION_TRANSITIONS.micro,
                          }}
                          whileTap={{ scale: 0.99 }}
                          onClick={() => openDetailView(item.id)}
                          aria-label={`Lihat detail ${item.name}`}
                          className={`group flex w-full min-w-0 cursor-pointer items-center justify-between gap-3 rounded-2xl border p-3.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-sage sm:p-4 ${isDone
                              ? "border-border bg-status-ok-soft/30 hover:border-accent-sage"
                              : "border-border bg-surface-subtle hover:border-accent-sage hover:bg-surface-muted/60"
                            }`}
                        >
                          <div className="min-w-0 flex-1">
                            <p className="break-words text-sm font-semibold leading-snug text-foreground sm:text-[15px]">
                              {item.name}
                            </p>
                            <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-secondary-foreground tabular-nums-wedding">
                              {effectiveCost > 0 ? (
                                <span className="font-semibold text-foreground">
                                  {formatRupiah(effectiveCost)}
                                  <span className="ml-1 text-[11px] font-normal text-secondary-foreground">
                                    {hasActual ? "(Aktual)" : "(Estimasi)"}
                                  </span>
                                </span>
                              ) : (
                                <span className="text-muted-foreground">
                                  Nominal belum diisi
                                </span>
                              )}

                              {typeof item.quantity === "number" &&
                                item.quantity > 0 && (
                                  <span className="text-muted-foreground">
                                    • {item.quantity} {unit}
                                  </span>
                                )}

                              {isWeightRelevant(item.category) &&
                                typeof item.weightGrams === "number" &&
                                item.weightGrams > 0 && (
                                  <span className="text-muted-foreground">
                                    • {item.weightGrams} gram
                                  </span>
                                )}
                            </div>
                          </div>

                          <div className="flex shrink-0 items-center gap-2">
                            <StatusPill tone={getStatusTone(item.status)}>
                              {getMaharStatusLabel(item.status)}
                            </StatusPill>
                            <ChevronRight
                              className="h-4 w-4 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-foreground"
                              aria-hidden="true"
                            />
                          </div>
                        </motion.button>
                      );
                    })}
                  </AnimatePresence>
                </div>
              )}
            </SectionPanel>
          </motion.div>
        ) : (
          <motion.div
            key="mahar-main-view"
            variants={pageVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            className="space-y-4"
          >
            {/* 1. Ringkasan Mas Kawin & Mahar */}
            <div
              aria-label="Ringkasan mahar pernikahan"
              className="flex flex-col gap-3 rounded-2xl border border-border bg-surface p-3.5 sm:p-5"
            >
              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <p className="text-[15px] font-semibold leading-[22px] text-foreground">
                    Progress Mas Kawin &amp; Mahar
                  </p>
                  <p className="text-[13px] leading-[19px] text-secondary-foreground tabular-nums-wedding">
                    Total estimasi{" "}
                    <span className="font-semibold text-foreground">
                      <AnimatedNumber
                        value={summary.totalEstimate}
                        formatter={formatRupiah}
                      />
                    </span>
                  </p>
                </div>
                <span className="shrink-0 font-serif text-[22px] font-normal leading-[26px] text-primary tabular-nums-wedding">
                  <AnimatedPercentage value={summary.progressPct} />
                </span>
              </div>

              <ProgressTrack
                value={summary.progressPct}
                variant="solid"
                size="sm"
                className="!bg-border"
              />

              <div className="grid grid-cols-3 divide-x divide-border border-t border-divider pt-2.5">
                <div className="min-w-0 pr-2">
                  <p className="font-serif text-base font-medium leading-tight text-foreground tabular-nums-wedding sm:text-lg">
                    <AnimatedNumber
                      value={summary.totalCount}
                      formatter={(v) => String(Math.round(v))}
                    />
                  </p>
                  <p className="mt-0.5 text-[11px] text-muted-foreground">
                    Total item
                  </p>
                </div>
                <div className="min-w-0 px-2">
                  <p className="font-serif text-base font-medium leading-tight text-status-ok tabular-nums-wedding sm:text-lg">
                    <AnimatedNumber
                      value={summary.completedCount}
                      formatter={(v) => String(Math.round(v))}
                    />
                  </p>
                  <p className="mt-0.5 text-[11px] text-muted-foreground">
                    Sudah disiapkan
                  </p>
                </div>
                <div className="min-w-0 pl-2">
                  <p className="font-serif text-base font-medium leading-tight text-accent-gold tabular-nums-wedding sm:text-lg">
                    <AnimatedNumber
                      value={summary.pendingCount}
                      formatter={(v) => String(Math.round(v))}
                    />
                  </p>
                  <p className="mt-0.5 text-[11px] text-muted-foreground">
                    Belum disiapkan
                  </p>
                </div>
              </div>
            </div>

            {/* 2. Kategori Mahar (Daftar vertikal satu kolom sebagai pusat pengelolaan) */}
            <SectionPanel className="!p-3.5 sm:!p-5" ariaLabel="Kategori mahar">
              <div className="min-w-0">
                <h2 className="font-serif text-[19px] font-medium leading-[24px] text-foreground">
                  Kategori Mahar
                </h2>
                <p className="mt-0.5 text-xs text-secondary-foreground">
                  {categories.length} kategori · Klik kategori untuk lihat &amp; kelola item
                </p>
              </div>

              <div className="mt-3.5 grid w-full min-w-0 grid-cols-1 gap-2.5">
                <AnimatePresence initial={false}>
                  {categories.map((cat) => {
                    const catItems = items.filter((i) => i.category === cat);
                    const catReadyCount = catItems.filter(
                      (i) => i.status === "Selesai"
                    ).length;
                    const catNominalTotal = catItems.reduce(
                      (sum, i) => sum + getMaharEffectiveCost(i),
                      0
                    );
                    const isAllReady =
                      catItems.length > 0 && catReadyCount === catItems.length;
                    const isEditing = editingCategory === cat;

                    return (
                      <motion.div
                        key={cat}
                        variants={listItemVariants}
                        initial="initial"
                        animate="animate"
                        exit="exit"
                      >
                        {isEditing ? (
                          <form
                            onSubmit={(e) => handleRenameCategorySubmit(e, cat)}
                            className="flex items-center gap-2 rounded-2xl border border-primary bg-surface-subtle p-3.5"
                          >
                            <input
                              type="text"
                              autoFocus
                              value={editingCategoryInput}
                              onChange={(e) =>
                                setEditingCategoryInput(e.target.value)
                              }
                              className="min-w-0 flex-1 rounded-xl border border-border bg-surface px-3 py-1.5 text-xs font-semibold text-foreground outline-none focus:border-primary"
                            />
                            <motion.button
                              type="submit"
                              whileTap={{ scale: 0.94 }}
                              transition={MOTION_TRANSITIONS.micro}
                              className="rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground hover:bg-primary-hover"
                            >
                              ✓
                            </motion.button>
                            <motion.button
                              type="button"
                              onClick={() => {
                                setEditingCategory(null);
                                setEditingCategoryInput("");
                              }}
                              whileTap={{ scale: 0.94 }}
                              transition={MOTION_TRANSITIONS.micro}
                              className="rounded-lg border border-border bg-surface px-3 py-1.5 text-xs font-semibold text-secondary-foreground"
                            >
                              ✕
                            </motion.button>
                          </form>
                        ) : (
                          <motion.div
                            role="button"
                            tabIndex={0}
                            onClick={() => openCategoryView(cat)}
                            onKeyDown={(e) => {
                              if (e.key === "Enter" || e.key === " ") {
                                e.preventDefault();
                                openCategoryView(cat);
                              }
                            }}
                            whileHover={{
                              y: -1,
                              transition: MOTION_TRANSITIONS.micro,
                            }}
                            whileTap={{ scale: 0.99 }}
                            className={`flex w-full min-w-0 cursor-pointer flex-wrap items-center justify-between gap-2.5 rounded-2xl border p-3 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-sage sm:p-3.5 ${isAllReady
                                ? "border-border bg-status-ok-soft/35 hover:border-accent-sage"
                                : "border-border bg-surface-subtle hover:border-accent-sage hover:bg-surface-muted/50"
                              }`}
                          >
                            <div className="min-w-0 flex-1">
                              <h3
                                className={`break-words text-xs font-bold tracking-wide uppercase ${isAllReady
                                    ? "text-muted-foreground line-through"
                                    : "text-foreground"
                                  }`}
                              >
                                {cat}
                              </h3>
                              <p className="mt-0.5 text-[11px] text-secondary-foreground tabular-nums-wedding">
                                {catItems.length === 0
                                  ? "Belum ada item · Klik untuk lihat detail"
                                  : catNominalTotal > 0
                                    ? `${catReadyCount}/${catItems.length} siap · ${formatRupiah(catNominalTotal)}`
                                    : isAllReady
                                      ? "Semua item kategori ini siap"
                                      : `${catReadyCount}/${catItems.length} siap · Klik untuk lihat detail`}
                              </p>
                            </div>

                            <div className="flex shrink-0 items-center gap-1.5">
                              <StatusPill
                                tone={
                                  isAllReady
                                    ? "ok"
                                    : catItems.length > 0
                                      ? "warning"
                                      : "muted"
                                }
                              >
                                {isAllReady
                                  ? `✓ ${catItems.length} item`
                                  : `${catItems.length} item`}
                              </StatusPill>

                              <motion.button
                                type="button"
                                whileTap={{ scale: 0.92 }}
                                transition={MOTION_TRANSITIONS.micro}
                                onPointerDown={(e) => e.stopPropagation()}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setEditingCategory(cat);
                                  setEditingCategoryInput(cat);
                                }}
                                aria-label={`Edit kategori ${cat}`}
                                title="Edit nama kategori"
                                className="flex h-7 w-7 items-center justify-center rounded-lg text-secondary-foreground transition-colors hover:bg-surface-muted hover:text-foreground"
                              >
                                <EditIcon className="h-3.5 w-3.5" />
                              </motion.button>

                              <motion.button
                                type="button"
                                whileTap={{ scale: 0.92 }}
                                transition={MOTION_TRANSITIONS.micro}
                                onPointerDown={(e) => e.stopPropagation()}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  requestDeleteCategory(cat);
                                }}
                                aria-label={`Hapus kategori ${cat}`}
                                title="Hapus kategori"
                                className="flex h-7 w-7 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-accent-rose-soft hover:text-accent-rose"
                              >
                                <TrashIcon className="h-3.5 w-3.5" />
                              </motion.button>

                              <ChevronRight
                                className="h-3.5 w-3.5 text-secondary-foreground"
                                aria-hidden="true"
                              />
                            </div>
                          </motion.div>
                        )}
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
              </div>
            </SectionPanel>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bottom Sheet / Modal Tambah & Edit Mahar */}
      <AnimatedModal
        isOpen={modalOpen}
        onBackdropClick={closeFormModal}
        ariaLabelledBy="mahar-sheet-title"
        backdropClassName="fixed inset-0 z-50 flex items-end justify-center overscroll-contain bg-black/48 p-0 dark:bg-black/68 md:items-center md:p-4"
        panelClassName="flex max-h-[90dvh] w-full max-w-md flex-col overflow-hidden overscroll-contain rounded-t-[28px] border border-border bg-surface text-foreground shadow-2xl md:rounded-[28px]"
        panelVariants={bottomSheetVariants}
      >
        <MaharFormSheetBody
          key={`${formSessionKey}-${editingItem?.id ?? "new"}-${activeCategory ?? "root"}-${selectedItem?.id ?? "list"}`}
          categories={categories}
          defaultCategory={
            selectedItem?.category ??
            activeCategory ??
            categories[0] ??
            "Uang Tunai"
          }
          editingItem={editingItem}
          activeCategory={activeCategory}
          selectedItem={selectedItem}
          selectedItemRemaining={
            selectedItem
              ? Math.max(
                0,
                getMaharEffectiveCost(selectedItem) -
                selectedItemPayments.reduce((sum, p) => sum + p.amount, 0)
              )
              : 0
          }
          canRecordPayment={Boolean(onAddPayment)}
          computedRealisasi={
            editingItem
              ? payments
                .filter((p) => p.maharItemId === editingItem.id)
                .reduce((sum, p) => sum + p.amount, 0)
              : 0
          }
          onClose={closeFormModal}
          onUploadMedia={onUploadMedia}
          onReadMedia={onReadMedia}
          onRemoveMedia={onRemoveMedia}
          onCreateCategory={(newCategoryName) => {
            onAddCategory(newCategoryName);
            onShowToast(`Kategori "${newCategoryName}" ditambahkan`);
            closeFormModal();
          }}
          onRecordPayment={(item, tx) => {
            if (!onAddPayment) return;
            onAddPayment({
              sourceType: "mahar",
              category: "Mas Kawin & Mahar",
              maharItemId: item.id,
              title: item.name,
              ...tx,
            });
            onShowToast(`Pembayaran ${formatRupiah(tx.amount)} dicatat`);
            closeFormModal();
          }}
          onSave={(payload) => {
            if (editingItem) {
              onUpdateItem(editingItem.id, payload);
              if (activeCategory !== null && payload.category !== activeCategory) {
                setSelectedCategory(payload.category);
              }
              onShowToast(`Mahar "${payload.name}" diperbarui`);
            } else {
              if (
                !categories.some(
                  (c) => c.toLowerCase() === payload.category.toLowerCase()
                )
              ) {
                onAddCategory(payload.category);
              }
              onAddItem(payload);
              setSelectedId(null);
              if (activeCategory !== null) {
                setSelectedCategory(payload.category);
              }
              onShowToast(`Mahar "${payload.name}" ditambahkan`);
            }
            closeFormModal();
          }}
        />
      </AnimatedModal>

      {/* Dialog Konfirmasi Hapus Item */}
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
          beserta foto dan riwayat pembayarannya akan dihapus permanen.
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
            onClick={handleConfirmDeleteItem}
            className="min-h-10 rounded-full bg-accent-rose px-4 text-xs font-semibold text-white transition hover:opacity-90"
          >
            Ya, Hapus
          </button>
        </div>
      </AnimatedModal>

      {/* Dialog Konfirmasi Hapus Kategori */}
      <AnimatedModal
        isOpen={deleteCategoryTarget !== null}
        onBackdropClick={() => setDeleteCategoryTarget(null)}
        ariaLabel="Konfirmasi hapus kategori mahar"
        panelClassName="w-full max-w-sm rounded-3xl border border-border bg-surface p-5 text-foreground shadow-xl"
      >
        <h3 className="font-serif text-lg font-medium text-foreground">
          Hapus Kategori Mahar?
        </h3>
        <p className="mt-1.5 text-xs leading-relaxed text-secondary-foreground">
          {deleteCategoryItemCount > 0 ? (
            <>
              Kategori{" "}
              <strong className="font-semibold text-foreground">
                {deleteCategoryTarget}
              </strong>{" "}
              masih memiliki {deleteCategoryItemCount} item terdaftar. Item di
              dalamnya akan dipindahkan otomatis ke kategori pengganti agar data
              tetap aman.
            </>
          ) : (
            <>
              Apakah Anda yakin ingin menghapus kategori{" "}
              <strong className="font-semibold text-foreground">
                {deleteCategoryTarget}
              </strong>
              ?
            </>
          )}
        </p>
        <div className="mt-4 flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={() => setDeleteCategoryTarget(null)}
            className="min-h-10 rounded-full border border-border bg-surface-subtle px-4 text-xs font-semibold text-secondary-foreground transition hover:bg-surface-muted"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={handleConfirmDeleteCategory}
            className="min-h-10 rounded-full bg-accent-rose px-4 text-xs font-semibold text-white transition hover:opacity-90"
          >
            Hapus Kategori
          </button>
        </div>
      </AnimatedModal>

      {/* Modal Preview Foto */}
      <AnimatedModal
        isOpen={previewPhoto !== null}
        onBackdropClick={() => setPreviewPhoto(null)}
        ariaLabel={
          previewPhoto ? `Preview foto ${previewPhoto.title}` : "Preview foto"
        }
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

const CREATE_NEW_MAHAR_CAT = "__create_new_mahar_cat__";

type MaharSheetAddMode = "item" | "category" | "payment";

type MaharFormSheetBodyProps = {
  categories: string[];
  defaultCategory: string;
  editingItem: MaharItem | null;
  activeCategory: string | null;
  selectedItem: MaharItem | null;
  selectedItemRemaining: number;
  canRecordPayment: boolean;
  computedRealisasi?: number;
  onClose: () => void;
  onCreateCategory: (name: string) => void;
  onRecordPayment: (
    item: MaharItem,
    tx: {
      amount: number;
      date: string;
      method: PaymentMethod;
      notes?: string;
    }
  ) => void;
  onSave: (payload: MaharDraftPayload) => void;
  onUploadMedia: MaharViewProps["onUploadMedia"];
  onReadMedia: MaharViewProps["onReadMedia"];
  onRemoveMedia: MaharViewProps["onRemoveMedia"];
};

function MaharFormSheetBody({
  categories,
  defaultCategory,
  editingItem,
  activeCategory,
  selectedItem,
  selectedItemRemaining,
  canRecordPayment,
  computedRealisasi = 0,
  onClose,
  onCreateCategory,
  onRecordPayment,
  onSave,
  onUploadMedia,
  onReadMedia,
  onRemoveMedia,
}: MaharFormSheetBodyProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [addMode, setAddMode] = useState<MaharSheetAddMode>(() =>
    !editingItem && selectedItem && canRecordPayment ? "payment" : "item"
  );

  // Category creation state
  const [newCategoryName, setNewCategoryName] = useState("");

  // Payment creation state (when adding payment from Detail Item via FAB)
  const [payAmountInput, setPayAmountInput] = useState(() =>
    selectedItemRemaining > 0
      ? formatCurrencyDigits(String(selectedItemRemaining))
      : ""
  );
  const [payDate, setPayDate] = useState(getTodayDateString);
  const [payMethod, setPayMethod] = useState<PaymentMethod>("Transfer Bank");
  const [payNotes, setPayNotes] = useState("");

  const initialEstimated = editingItem
    ? getMaharEstimatedCost(editingItem)
    : 0;
  const initialActual = editingItem ? getMaharActualCost(editingItem) : 0;

  const [name, setName] = useState(editingItem?.name ?? "");
  const [categorySelect, setCategorySelect] = useState(
    editingItem?.category ?? defaultCategory
  );
  const [customCategoryInput, setCustomCategoryInput] = useState("");
  const [description, setDescription] = useState(
    editingItem?.description ?? ""
  );
  const [estimatedInput, setEstimatedInput] = useState(
    initialEstimated > 0 ? formatCurrencyDigits(String(initialEstimated)) : ""
  );
  const [actualInput, setActualInput] = useState(
    initialActual > 0 ? formatCurrencyDigits(String(initialActual)) : ""
  );
  const [quantityInput, setQuantityInput] = useState(
    editingItem?.quantity ? String(editingItem.quantity) : "1"
  );
  const [weightInput, setWeightInput] = useState(
    editingItem?.weightGrams ? String(editingItem.weightGrams) : ""
  );
  const [purchaseDate, setPurchaseDate] = useState(
    editingItem?.purchaseDate ?? ""
  );
  const [targetDate, setTargetDate] = useState(editingItem?.targetDate ?? "");
  const [purchaseLocation, setPurchaseLocation] = useState(
    editingItem?.purchaseLocation ?? ""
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

  const effectiveCategory =
    categorySelect === CREATE_NEW_MAHAR_CAT
      ? customCategoryInput.trim()
      : categorySelect;

  const showWeightField =
    isWeightRelevant(effectiveCategory) ||
    (typeof editingItem?.weightGrams === "number" &&
      editingItem.weightGrams > 0);
  const activePreviewUrl = pendingPreviewUrl ?? existingPreviewUrl;

  const categoryChoices = useMemo(() => {
    if (!defaultCategory || categories.includes(defaultCategory)) {
      return categories;
    }
    return [defaultCategory, ...categories];
  }, [categories, defaultCategory]);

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

  const handleCategorySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newCategoryName.trim();
    if (!trimmed) {
      setErrorMessage("Nama kategori mahar wajib diisi.");
      return;
    }
    if (categories.some((c) => c.toLowerCase() === trimmed.toLowerCase())) {
      setErrorMessage(`Kategori "${trimmed}" sudah ada.`);
      return;
    }
    onCreateCategory(trimmed);
  };

  const handlePaymentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedItem) return;
    const amount = parseCurrencyDigits(payAmountInput);
    if (amount <= 0) {
      setErrorMessage("Nominal pembayaran harus lebih dari Rp 0.");
      return;
    }
    onRecordPayment(selectedItem, {
      amount,
      date: payDate || getTodayDateString(),
      method: payMethod,
      notes: payNotes.trim() || undefined,
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const resolvedCategory = effectiveCategory;
    if (!resolvedCategory) {
      setErrorMessage("Kategori mahar wajib dipilih atau diisi.");
      return;
    }
    const trimmedName = name.trim();
    if (!trimmedName) {
      setErrorMessage("Nama item mahar wajib diisi.");
      return;
    }

    const parsedEstimated = parseCurrencyDigits(estimatedInput);
    const parsedActual = parseCurrencyDigits(actualInput);
    const effectiveCost =
      parsedActual > 0 ? parsedActual : parsedEstimated;

    if (resolvedCategory.toLowerCase().includes("uang") && effectiveCost <= 0) {
      setErrorMessage(
        "Nominal uang tunai (estimasi atau aktual) harus lebih dari Rp 0."
      );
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

      const estimatedPrice =
        parsedEstimated > 0 ? parsedEstimated : undefined;
      const actualPrice = parsedActual > 0 ? parsedActual : undefined;
      const numericValue = effectiveCost > 0 ? effectiveCost : undefined;
      const quantity =
        resolvedCategory.toLowerCase().includes("uang") && !quantityInput.trim()
          ? undefined
          : parsedQuantity;

      onSave({
        name: trimmedName,
        category: resolvedCategory,
        description: description.trim() || undefined,
        amountOrWeight: buildAmountOrWeightSummary({
          category: resolvedCategory,
          numericValue,
          quantity,
          weightGrams: parsedWeight,
        }),
        estimatedPrice,
        actualPrice,
        numericValue,
        quantity,
        weightGrams: parsedWeight,
        purchaseDate: purchaseDate.trim() || undefined,
        targetDate: targetDate.trim() || undefined,
        purchaseLocation: purchaseLocation.trim() || undefined,
        mediaId: resolvedMediaId,
        notes: notes.trim() || undefined,
        status,
      });
    } finally {
      setIsSaving(false);
    }
  };

  const showLevel1ModeTabs = !editingItem && !activeCategory && !selectedItem;
  const showLevel3ModeTabs =
    !editingItem && Boolean(selectedItem) && canRecordPayment;

  const sheetTitle = editingItem
    ? "Edit Mahar"
    : addMode === "category"
      ? "Tambah Kategori"
      : addMode === "payment"
        ? "Catat Pembayaran"
        : "Tambah Mahar";

  const sheetSubtitle = editingItem
    ? `Mas Kawin & Mahar · ${editingItem.category}`
    : selectedItem
      ? `Mas Kawin & Mahar · ${selectedItem.name}`
      : activeCategory
        ? `Kategori · ${activeCategory}`
        : "Mas Kawin & Mahar · Tersimpan lokal + foto di IndexedDB";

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
            {sheetTitle}
          </h2>
          <p className="mt-0.5 truncate text-xs text-secondary-foreground">
            {sheetSubtitle}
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

      <div className="flex-1 overflow-y-auto px-5 pt-4 pb-[calc(20px+env(safe-area-inset-bottom,0px))] md:pb-6">
        {showLevel1ModeTabs && (
          <div
            role="tablist"
            aria-label="Pilih aksi tambah mahar"
            className="mb-4 grid grid-cols-2 gap-1 rounded-2xl border border-border bg-surface-subtle p-1"
          >
            {(
              [
                { id: "item", label: "Item Mahar" },
                { id: "category", label: "Kategori Mahar" },
              ] as const
            ).map((tab) => {
              const active = addMode === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    setAddMode(tab.id);
                    setErrorMessage(null);
                  }}
                  className={`min-h-10 rounded-xl px-3 text-xs font-semibold transition-colors ${active
                    ? "bg-primary text-primary-foreground shadow-xs"
                    : "text-secondary-foreground hover:bg-surface-muted hover:text-foreground"
                    }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        )}

        {showLevel3ModeTabs && (
          <div
            role="tablist"
            aria-label="Pilih aksi pada detail mahar"
            className="mb-4 grid grid-cols-2 gap-1 rounded-2xl border border-border bg-surface-subtle p-1"
          >
            {(
              [
                { id: "payment", label: "Catat Pembayaran" },
                { id: "item", label: "Item Mahar Baru" },
              ] as const
            ).map((tab) => {
              const active = addMode === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    setAddMode(tab.id);
                    setErrorMessage(null);
                  }}
                  className={`min-h-10 rounded-xl px-3 text-xs font-semibold transition-colors ${active
                    ? "bg-primary text-primary-foreground shadow-xs"
                    : "text-secondary-foreground hover:bg-surface-muted hover:text-foreground"
                    }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        )}

        {errorMessage && (
          <p className="mb-4 rounded-xl border border-accent-rose/30 bg-accent-rose-soft px-3.5 py-2.5 text-xs font-medium text-accent-rose">
            {errorMessage}
          </p>
        )}

        {addMode === "category" && !editingItem ? (
          <form onSubmit={handleCategorySubmit} className="space-y-4">
            <div>
              <label htmlFor="mahar-new-cat-only" className={LABEL_CLASS}>
                Nama kategori mahar baru <span className="text-accent-gold">*</span>
              </label>
              <input
                id="mahar-new-cat-only"
                type="text"
                autoFocus
                value={newCategoryName}
                onChange={(e) => {
                  setNewCategoryName(e.target.value);
                  if (errorMessage) setErrorMessage(null);
                }}
                placeholder="Contoh: Cincin Nikah"
                className={INPUT_CLASS}
              />
            </div>

            <div className="pt-1">
              <motion.button
                type="submit"
                whileTap={{ scale: 0.98 }}
                transition={MOTION_TRANSITIONS.micro}
                className="min-h-11 w-full rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground shadow-sm transition hover:bg-primary-hover"
              >
                Simpan Kategori
              </motion.button>
            </div>
          </form>
        ) : addMode === "payment" && selectedItem && !editingItem ? (
          <form onSubmit={handlePaymentSubmit} className="space-y-4">
            <div>
              <label htmlFor="mahar-sheet-pay-amount" className={LABEL_CLASS}>
                Nominal pembayaran (Rp) <span className="text-accent-gold">*</span>
              </label>
              <input
                id="mahar-sheet-pay-amount"
                type="text"
                inputMode="numeric"
                autoFocus
                value={payAmountInput}
                onChange={(e) => {
                  setPayAmountInput(formatCurrencyDigits(e.target.value));
                  if (errorMessage) setErrorMessage(null);
                }}
                placeholder="Rp 0"
                className={`${INPUT_CLASS} tabular-nums-wedding`}
              />
              {selectedItemRemaining > 0 && (
                <button
                  type="button"
                  onClick={() =>
                    setPayAmountInput(
                      formatCurrencyDigits(String(selectedItemRemaining))
                    )
                  }
                  className="mt-2 rounded-full border border-border bg-surface-subtle px-3 py-1 text-xs font-medium text-secondary-foreground transition hover:border-accent-sage hover:text-foreground"
                >
                  Isi Sisa ({formatCompactRupiah(selectedItemRemaining)})
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="mahar-sheet-pay-date" className={LABEL_CLASS}>
                  Tanggal pembayaran
                </label>
                <input
                  id="mahar-sheet-pay-date"
                  type="date"
                  value={payDate}
                  onChange={(e) => setPayDate(e.target.value)}
                  className={INPUT_CLASS}
                />
              </div>

              <div>
                <label htmlFor="mahar-sheet-pay-method" className={LABEL_CLASS}>
                  Metode pembayaran
                </label>
                <select
                  id="mahar-sheet-pay-method"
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
            </div>

            <div>
              <label htmlFor="mahar-sheet-pay-notes" className={LABEL_CLASS}>
                Catatan (opsional)
              </label>
              <input
                id="mahar-sheet-pay-notes"
                type="text"
                value={payNotes}
                onChange={(e) => setPayNotes(e.target.value)}
                placeholder="DP / cicilan / pelunasan"
                className={INPUT_CLASS}
              />
            </div>

            <div className="pt-1">
              <motion.button
                type="submit"
                whileTap={{ scale: 0.98 }}
                transition={MOTION_TRANSITIONS.micro}
                className="min-h-11 w-full rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground shadow-sm transition hover:bg-primary-hover"
              >
                Simpan Pembayaran
              </motion.button>
            </div>
          </form>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-3.5">
            <div>
              <label htmlFor="mahar-name-input" className={LABEL_CLASS}>
                Nama item <span className="text-accent-gold">*</span>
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
                  effectiveCategory.toLowerCase().includes("uang")
                    ? "Contoh: Uang Tunai Mahar Akad"
                    : effectiveCategory.toLowerCase().includes("emas")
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
                  value={categorySelect}
                  onChange={(e) => {
                    setCategorySelect(e.target.value);
                    if (errorMessage) setErrorMessage(null);
                  }}
                  className={SELECT_CLASS}
                >
                  {categoryChoices.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                  {!editingItem && (
                    <option value={CREATE_NEW_MAHAR_CAT}>
                      + Buat Kategori Baru...
                    </option>
                  )}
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
                      {getMaharStatusLabel(st)}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {categorySelect === CREATE_NEW_MAHAR_CAT && !editingItem && (
              <div>
                <label htmlFor="mahar-inline-new-cat" className={LABEL_CLASS}>
                  Nama kategori baru <span className="text-accent-gold">*</span>
                </label>
                <input
                  id="mahar-inline-new-cat"
                  type="text"
                  value={customCategoryInput}
                  onChange={(e) => {
                    setCustomCategoryInput(e.target.value);
                    if (errorMessage) setErrorMessage(null);
                  }}
                  placeholder="Contoh: Cincin Nikah"
                  className={INPUT_CLASS}
                />
              </div>
            )}

        <div>
          <label htmlFor="mahar-description-input" className={LABEL_CLASS}>
            Deskripsi{" "}
            <span className="font-normal text-muted-foreground">(opsional)</span>
          </label>
          <textarea
            id="mahar-description-input"
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Spesifikasi, kadar emas, warna box, atau rincian item..."
            className="w-full min-w-0 resize-none rounded-xl border border-border bg-surface-subtle px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground outline-none transition focus:border-primary"
          />
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label htmlFor="mahar-estimated-input" className={LABEL_CLASS}>
              Harga estimasi (Rp)
            </label>
            <input
              id="mahar-estimated-input"
              type="text"
              inputMode="numeric"
              value={estimatedInput}
              onChange={(e) => {
                setEstimatedInput(formatCurrencyDigits(e.target.value));
                if (errorMessage) setErrorMessage(null);
              }}
              placeholder="Rp 0"
              className={`${INPUT_CLASS} tabular-nums-wedding`}
            />
          </div>

          <div>
            <label htmlFor="mahar-actual-input" className={LABEL_CLASS}>
              Harga aktual (Rp){" "}
              <span className="font-normal text-muted-foreground">
                (opsional)
              </span>
            </label>
            <input
              id="mahar-actual-input"
              type="text"
              inputMode="numeric"
              value={actualInput}
              onChange={(e) => {
                setActualInput(formatCurrencyDigits(e.target.value));
                if (errorMessage) setErrorMessage(null);
              }}
              placeholder="Rp 0"
              className={`${INPUT_CLASS} tabular-nums-wedding`}
            />
          </div>
        </div>

        <div
          className={`grid gap-3 ${showWeightField ? "grid-cols-2" : "grid-cols-1"}`}
        >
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
                Berat (gram){" "}
                <span className="font-normal text-muted-foreground">
                  (opsional)
                </span>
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

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label htmlFor="mahar-purchase-date" className={LABEL_CLASS}>
              Tanggal pembelian{" "}
              <span className="font-normal text-muted-foreground">
                (opsional)
              </span>
            </label>
            <input
              id="mahar-purchase-date"
              type="date"
              value={purchaseDate}
              onChange={(e) => setPurchaseDate(e.target.value)}
              className={INPUT_CLASS}
            />
          </div>

          <div>
            <label htmlFor="mahar-target-date" className={LABEL_CLASS}>
              Target selesai{" "}
              <span className="font-normal text-muted-foreground">
                (opsional)
              </span>
            </label>
            <input
              id="mahar-target-date"
              type="date"
              value={targetDate}
              onChange={(e) => setTargetDate(e.target.value)}
              className={INPUT_CLASS}
            />
          </div>
        </div>

        <div>
          <label htmlFor="mahar-location-input" className={LABEL_CLASS}>
            Tempat pembelian{" "}
            <span className="font-normal text-muted-foreground">(opsional)</span>
          </label>
          <input
            id="mahar-location-input"
            type="text"
            value={purchaseLocation}
            onChange={(e) => setPurchaseLocation(e.target.value)}
            placeholder="Contoh: Butik Emas Antam / Toko Perhiasan"
            className={INPUT_CLASS}
          />
        </div>

        {editingItem && (
          <div>
            <label htmlFor="mahar-realisasi-readonly" className={LABEL_CLASS}>
              Realisasi (Otomatis dari Pembayaran)
            </label>
            <input
              id="mahar-realisasi-readonly"
              type="text"
              readOnly
              value={formatRupiah(computedRealisasi)}
              className="min-h-11 w-full cursor-not-allowed rounded-xl border border-border bg-surface-muted px-3.5 text-sm font-semibold text-foreground outline-none tabular-nums-wedding"
            />
            <p className="mt-1 text-[11px] text-secondary-foreground">
              Dihitung otomatis dari transaksi di detail atau Anggaran →
              Pembayaran.
            </p>
          </div>
        )}

        {/* Upload Foto Opsional */}
        <div>
          <label className={LABEL_CLASS}>
            Foto item{" "}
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
            placeholder="Catatan tambahan, kontak toko, atau keterangan lain..."
            className="w-full min-w-0 resize-none rounded-xl border border-border bg-surface-subtle px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground outline-none transition focus:border-primary"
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
        )}
      </div>
    </>
  );
}
