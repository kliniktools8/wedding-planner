"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  AlertCircle,
  Camera,
  Eye,
  Heart,
  Image as ImageIcon,
  Trash2 as LucideTrash,
  X,
} from "lucide-react";
import type { Variants } from "motion/react";
import {
  MOODBOARD_CATEGORIES,
  type MediaModuleKey,
  type MoodboardCategory,
  type MoodboardItem,
  type StorageOperationResult,
} from "../../data/extras";
import type { MediaAssetRecord } from "../../lib/storage/mediaDb";
import { EditIcon, TrashIcon } from "../IosIcons";
import {
  AnimatedModal,
  AnimatePresence,
  MOTION_DURATIONS,
  MOTION_EASINGS,
  MOTION_SPRINGS,
  MOTION_TRANSITIONS,
  listItemVariants,
  motion,
} from "../motion";
import { SectionPanel, StatusPill } from "../ui";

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

type MoodboardDraftPayload = Omit<
  MoodboardItem,
  "id" | "createdAt" | "updatedAt"
>;

type MoodboardViewProps = {
  items: MoodboardItem[];
  hydrated: boolean;
  storageError: string | null;
  onDismissStorageError?: () => void;
  isAddOpen?: boolean;
  onAddOpenChange?: (open: boolean) => void;
  onAddItem: (item: MoodboardDraftPayload) => void;
  onUpdateItem: (id: string, item: MoodboardDraftPayload) => void;
  onDeleteItem: (id: string) => void;
  onToggleFavorite: (id: string) => void;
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

type MoodboardImageProps = {
  mediaId?: string;
  imageUrl?: string;
  alt: string;
  className?: string;
  onReadMedia: MoodboardViewProps["onReadMedia"];
};

function MoodboardImage({
  mediaId,
  imageUrl,
  alt,
  className = "h-full w-full object-cover",
  onReadMedia,
}: MoodboardImageProps) {
  const [resolvedUrl, setResolvedUrl] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!mediaId) return;

    let active = true;
    let objectUrl: string | null = null;

    onReadMedia(mediaId).then((res) => {
      if (!active) return;
      if (res.ok && res.data?.blob) {
        objectUrl = URL.createObjectURL(res.data.blob);
        setResolvedUrl(objectUrl);
        setFailed(false);
      } else {
        setFailed(true);
      }
    });

    return () => {
      active = false;
      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
      }
    };
  }, [mediaId, onReadMedia]);

  const src = mediaId ? resolvedUrl : (imageUrl ?? null);

  if (failed || (!mediaId && !imageUrl)) {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center bg-surface-muted p-3 text-center text-muted-foreground">
        <ImageIcon className="h-6 w-6" strokeWidth={1.6} />
        <span className="mt-1 text-[11px]">Foto tidak tersedia</span>
      </div>
    );
  }

  if (!src) {
    return <div className="h-full w-full animate-pulse bg-surface-muted" />;
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt={alt} className={className} />
  );
}

export default function MoodboardView({
  items,
  hydrated,
  storageError,
  onDismissStorageError,
  isAddOpen = false,
  onAddOpenChange,
  onAddItem,
  onUpdateItem,
  onDeleteItem,
  onToggleFavorite,
  onUploadMedia,
  onReadMedia,
  onRemoveMedia,
  onShowToast,
}: MoodboardViewProps) {
  const [categoryFilter, setCategoryFilter] = useState<
    "Semua" | "Favorit" | MoodboardCategory
  >("Semua");
  const [detailItemId, setDetailItemId] = useState<string | null>(null);
  const [editingItem, setEditingItem] = useState<MoodboardItem | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<MoodboardItem | null>(null);
  const [formSessionKey, setFormSessionKey] = useState(0);

  const modalOpen = isAddOpen || editingItem !== null;

  const detailItem = useMemo(
    () =>
      detailItemId
        ? (items.find((item) => item.id === detailItemId) ?? null)
        : null,
    [detailItemId, items]
  );

  const favoriteCount = useMemo(
    () => items.filter((item) => item.favorite).length,
    [items]
  );

  const filteredItems = useMemo(() => {
    const sorted = [...items].sort((a, b) =>
      b.createdAt.localeCompare(a.createdAt)
    );
    if (categoryFilter === "Semua") return sorted;
    if (categoryFilter === "Favorit") return sorted.filter((i) => i.favorite);
    return sorted.filter((i) => i.category === categoryFilter);
  }, [categoryFilter, items]);

  const closeFormModal = () => {
    setEditingItem(null);
    setFormSessionKey((prev) => prev + 1);
    onAddOpenChange?.(false);
  };

  useEffect(() => {
    if (!modalOpen && detailItem === null && deleteTarget === null) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      if (deleteTarget !== null) {
        setDeleteTarget(null);
        return;
      }
      if (modalOpen) {
        setEditingItem(null);
        setFormSessionKey((prev) => prev + 1);
        onAddOpenChange?.(false);
        return;
      }
      setDetailItemId(null);
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [deleteTarget, detailItem, modalOpen, onAddOpenChange]);

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    const target = deleteTarget;
    setDeleteTarget(null);

    if (target.mediaId) {
      const res = await onRemoveMedia(target.mediaId);
      if (!res.ok) {
        onShowToast(res.error);
      }
    }

    onDeleteItem(target.id);
    if (detailItemId === target.id) {
      setDetailItemId(null);
    }
    onShowToast(`Inspirasi "${target.title}" dihapus`);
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

      {/* Ringkasan & Filter Kategori */}
      <SectionPanel className="!p-3.5 sm:!p-5" ariaLabel="Filter moodboard">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="min-w-0">
            <h2 className="font-serif text-[19px] font-medium leading-[24px] text-foreground">
              Koleksi Inspirasi
            </h2>
            <p className="mt-0.5 text-xs text-secondary-foreground tabular-nums-wedding">
              {items.length} foto tersimpan · {favoriteCount} favorit
            </p>
          </div>
        </div>

        <div
          className="mt-3 flex flex-nowrap items-center gap-1.5 overflow-x-auto pb-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          role="tablist"
          aria-label="Filter kategori moodboard"
        >
          {(["Semua", "Favorit", ...MOODBOARD_CATEGORIES] as const).map(
            (cat) => {
              const active = categoryFilter === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setCategoryFilter(cat)}
                  className={`shrink-0 whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                    active
                      ? "bg-primary text-primary-foreground"
                      : "border border-border bg-background text-secondary-foreground hover:border-accent-sage hover:text-foreground"
                  }`}
                >
                  {cat}
                </button>
              );
            }
          )}
        </div>
      </SectionPanel>

      {/* Grid Foto Inspirasi */}
      {!hydrated ? (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          <div className="aspect-[4/5] animate-pulse rounded-2xl bg-surface-muted" />
          <div className="aspect-[4/5] animate-pulse rounded-2xl bg-surface-muted" />
          <div className="aspect-[4/5] animate-pulse rounded-2xl bg-surface-muted" />
        </div>
      ) : filteredItems.length === 0 ? (
        <SectionPanel className="py-10 text-center">
          <div className="mx-auto flex max-w-sm flex-col items-center gap-2">
            <ImageIcon
              className="h-8 w-8 text-accent-gold"
              strokeWidth={1.6}
            />
            <p className="text-[15px] font-semibold text-foreground">
              {items.length === 0
                ? "Belum ada inspirasi moodboard"
                : "Belum ada inspirasi di kategori ini"}
            </p>
            <p className="text-xs leading-relaxed text-secondary-foreground">
              {items.length === 0
                ? "Gunakan tombol (+) di bawah untuk mengunggah foto inspirasi dekorasi, busana, atau konsep acara."
                : "Pilih kategori lain atau tambahkan inspirasi baru lewat tombol (+) di bawah."}
            </p>
          </div>
        </SectionPanel>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          <AnimatePresence initial={false}>
            {filteredItems.map((item) => (
              <motion.article
                key={item.id}
                variants={listItemVariants}
                initial="initial"
                animate="animate"
                exit="exit"
                className="group relative flex flex-col overflow-hidden rounded-2xl border border-border bg-surface transition-colors hover:border-accent-sage"
              >
                <div className="relative aspect-[4/5] w-full overflow-hidden bg-surface-muted">
                  <button
                    type="button"
                    onClick={() => setDetailItemId(item.id)}
                    aria-label={`Lihat detail ${item.title}`}
                    className="block h-full w-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-sage"
                  >
                    <MoodboardImage
                      mediaId={item.mediaId}
                      imageUrl={item.imageUrl}
                      alt={item.title}
                      className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                      onReadMedia={onReadMedia}
                    />
                    <span className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/25 text-white opacity-0 transition group-hover:opacity-100">
                      <Eye className="h-5 w-5" />
                    </span>
                  </button>

                  <motion.button
                    type="button"
                    onClick={() => onToggleFavorite(item.id)}
                    whileTap={{ scale: 0.88 }}
                    transition={MOTION_TRANSITIONS.micro}
                    aria-label={
                      item.favorite
                        ? `Hapus ${item.title} dari favorit`
                        : `Tandai ${item.title} sebagai favorit`
                    }
                    className={`absolute top-2 right-2 flex h-8 w-8 items-center justify-center rounded-full border backdrop-blur-sm transition ${
                      item.favorite
                        ? "border-accent-rose/40 bg-accent-rose text-white"
                        : "border-white/30 bg-black/35 text-white hover:bg-black/55"
                    }`}
                  >
                    <Heart
                      className={`h-4 w-4 ${item.favorite ? "fill-current" : ""}`}
                    />
                  </motion.button>
                </div>

                <button
                  type="button"
                  onClick={() => setDetailItemId(item.id)}
                  className="flex flex-1 flex-col items-start gap-1 p-3 text-left"
                >
                  <StatusPill tone="muted">{item.category}</StatusPill>
                  <p className="line-clamp-1 break-words text-xs font-semibold text-foreground sm:text-sm">
                    {item.title}
                  </p>
                  {item.description && (
                    <p className="line-clamp-2 break-words text-[11px] leading-relaxed text-secondary-foreground">
                      {item.description}
                    </p>
                  )}
                </button>
              </motion.article>
            ))}
          </AnimatePresence>
        </div>
      )}

      {/* Modal Detail Foto Inspirasi */}
      <AnimatedModal
        isOpen={detailItem !== null}
        onBackdropClick={() => setDetailItemId(null)}
        ariaLabel={detailItem ? detailItem.title : "Detail inspirasi"}
        panelClassName="flex max-h-[90dvh] w-full max-w-lg flex-col overflow-hidden rounded-3xl border border-border bg-surface text-foreground shadow-2xl"
      >
        {detailItem && (
          <>
            <div className="flex shrink-0 items-center justify-between gap-3 border-b border-divider px-4 py-3">
              <div className="min-w-0 flex-1">
                <StatusPill tone="muted">{detailItem.category}</StatusPill>
                <h3 className="mt-1 truncate font-serif text-lg font-medium text-foreground">
                  {detailItem.title}
                </h3>
              </div>

              <div className="flex shrink-0 items-center gap-1">
                <button
                  type="button"
                  onClick={() => onToggleFavorite(detailItem.id)}
                  aria-label="Toggle favorit"
                  className={`flex h-8 w-8 items-center justify-center rounded-full border transition ${
                    detailItem.favorite
                      ? "border-accent-rose/40 bg-accent-rose-soft text-accent-rose"
                      : "border-border bg-surface-subtle text-secondary-foreground hover:text-foreground"
                  }`}
                >
                  <Heart
                    className={`h-4 w-4 ${detailItem.favorite ? "fill-current" : ""}`}
                  />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const target = detailItem;
                    setDetailItemId(null);
                    setEditingItem(target);
                    setFormSessionKey((prev) => prev + 1);
                  }}
                  aria-label="Edit inspirasi"
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-border bg-surface-subtle text-secondary-foreground hover:text-foreground"
                >
                  <EditIcon className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(detailItem)}
                  aria-label="Hapus inspirasi"
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-border bg-surface-subtle text-muted-foreground hover:bg-accent-rose-soft hover:text-accent-rose"
                >
                  <TrashIcon className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setDetailItemId(null)}
                  aria-label="Tutup detail"
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-border bg-surface-subtle text-secondary-foreground hover:text-foreground"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-4">
              <div className="overflow-hidden rounded-2xl border border-border bg-black/5 dark:bg-black/30">
                <MoodboardImage
                  mediaId={detailItem.mediaId}
                  imageUrl={detailItem.imageUrl}
                  alt={detailItem.title}
                  className="mx-auto max-h-[55dvh] w-full object-contain"
                  onReadMedia={onReadMedia}
                />
              </div>

              <div className="mt-3.5 space-y-1.5">
                <p className="text-xs font-semibold text-foreground">
                  Deskripsi
                </p>
                <p className="whitespace-pre-line break-words text-sm leading-relaxed text-secondary-foreground">
                  {detailItem.description || "Tidak ada deskripsi tambahan."}
                </p>
              </div>
            </div>
          </>
        )}
      </AnimatedModal>

      {/* Bottom Sheet / Modal Tambah & Edit Moodboard */}
      <AnimatedModal
        isOpen={modalOpen}
        onBackdropClick={closeFormModal}
        ariaLabelledBy="moodboard-sheet-title"
        backdropClassName="fixed inset-0 z-50 flex items-end justify-center overscroll-contain bg-black/48 p-0 dark:bg-black/68 md:items-center md:p-4"
        panelClassName="flex max-h-[90dvh] w-full max-w-md flex-col overflow-hidden overscroll-contain rounded-t-[28px] border border-border bg-surface text-foreground shadow-2xl md:rounded-[28px]"
        panelVariants={bottomSheetVariants}
      >
        <MoodboardFormSheetBody
          key={`${formSessionKey}-${editingItem?.id ?? "new"}`}
          defaultCategory={
            categoryFilter !== "Semua" && categoryFilter !== "Favorit"
              ? categoryFilter
              : MOODBOARD_CATEGORIES[0]
          }
          editingItem={editingItem}
          onClose={closeFormModal}
          onUploadMedia={onUploadMedia}
          onReadMedia={onReadMedia}
          onRemoveMedia={onRemoveMedia}
          onSave={(payload) => {
            if (editingItem) {
              onUpdateItem(editingItem.id, payload);
              onShowToast(`Inspirasi "${payload.title}" diperbarui`);
            } else {
              onAddItem(payload);
              onShowToast(`Inspirasi "${payload.title}" ditambahkan`);
            }
            closeFormModal();
          }}
        />
      </AnimatedModal>

      {/* Dialog Konfirmasi Hapus */}
      <AnimatedModal
        isOpen={deleteTarget !== null}
        onBackdropClick={() => setDeleteTarget(null)}
        ariaLabel="Konfirmasi hapus inspirasi"
        panelClassName="w-full max-w-sm rounded-3xl border border-border bg-surface p-5 text-foreground shadow-xl"
      >
        <h3 className="font-serif text-lg font-medium text-foreground">
          Hapus Inspirasi?
        </h3>
        <p className="mt-1.5 text-xs leading-relaxed text-secondary-foreground">
          Foto{" "}
          <strong className="font-semibold text-foreground">
            {deleteTarget?.title}
          </strong>{" "}
          akan dihapus permanen dari moodboard Anda.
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
    </div>
  );
}

type MoodboardFormSheetBodyProps = {
  defaultCategory: MoodboardCategory;
  editingItem: MoodboardItem | null;
  onClose: () => void;
  onSave: (payload: MoodboardDraftPayload) => void;
  onUploadMedia: MoodboardViewProps["onUploadMedia"];
  onReadMedia: MoodboardViewProps["onReadMedia"];
  onRemoveMedia: MoodboardViewProps["onRemoveMedia"];
};

function MoodboardFormSheetBody({
  defaultCategory,
  editingItem,
  onClose,
  onSave,
  onUploadMedia,
  onReadMedia,
  onRemoveMedia,
}: MoodboardFormSheetBodyProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [title, setTitle] = useState(editingItem?.title ?? "");
  const [category, setCategory] = useState<MoodboardCategory>(
    editingItem?.category ?? defaultCategory
  );
  const [description, setDescription] = useState(
    editingItem?.description ?? ""
  );
  const [favorite, setFavorite] = useState(editingItem?.favorite ?? false);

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

    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      setErrorMessage("Judul inspirasi wajib diisi.");
      return;
    }

    if (!pendingFile && !existingMediaId && !editingItem?.imageUrl) {
      setErrorMessage("Pilih foto inspirasi dari perangkat terlebih dahulu.");
      return;
    }

    setIsSaving(true);
    setErrorMessage(null);

    try {
      let resolvedMediaId = existingMediaId;

      if (pendingFile) {
        const uploadRes = await onUploadMedia(pendingFile, "moodboard");
        if (!uploadRes.ok) {
          setErrorMessage(uploadRes.error);
          setIsSaving(false);
          return;
        }
        resolvedMediaId = uploadRes.data.id;

        if (editingItem?.mediaId && editingItem.mediaId !== resolvedMediaId) {
          await onRemoveMedia(editingItem.mediaId);
        }
      }

      onSave({
        title: trimmedTitle,
        description: description.trim() || undefined,
        category,
        sourceType: resolvedMediaId ? "upload" : (editingItem?.sourceType ?? "upload"),
        mediaId: resolvedMediaId,
        imageUrl: resolvedMediaId ? undefined : editingItem?.imageUrl,
        favorite,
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
            id="moodboard-sheet-title"
            className="font-serif text-[22px] font-normal leading-[26px] text-foreground"
          >
            {editingItem ? "Edit Inspirasi" : "Tambah Inspirasi"}
          </h2>
          <p className="mt-0.5 truncate text-xs text-secondary-foreground">
            Moodboard · Foto tersimpan lokal di IndexedDB
          </p>
        </div>

        <motion.button
          type="button"
          onClick={onClose}
          aria-label="Tutup form moodboard"
          whileTap={{ scale: 0.92 }}
          transition={MOTION_TRANSITIONS.micro}
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-border bg-surface-subtle text-secondary-foreground transition hover:bg-surface-muted hover:text-foreground"
        >
          <X className="h-4 w-4" />
        </motion.button>
      </div>

      <form
        onSubmit={handleSubmit}
        className="flex-1 space-y-3.5 overflow-y-auto px-5 pt-4 pb-[calc(20px+env(safe-area-inset-bottom,0px))] md:pb-6"
      >
        {errorMessage && (
          <p className="rounded-xl border border-accent-rose/30 bg-accent-rose-soft px-3.5 py-2.5 text-xs font-medium text-accent-rose">
            {errorMessage}
          </p>
        )}

        <div>
          <label className={LABEL_CLASS}>
            Foto inspirasi <span className="text-accent-gold">*</span>{" "}
            <span className="font-normal text-muted-foreground">
              (JPG/PNG/WEBP maks 5 MB)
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
                  alt="Preview inspirasi"
                  className="h-16 w-16 shrink-0 rounded-xl object-cover"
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
                aria-label="Hapus foto pilihan"
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-secondary-foreground hover:bg-accent-rose-soft hover:text-accent-rose"
              >
                <LucideTrash className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex min-h-14 w-full items-center justify-center gap-2 rounded-xl border border-dashed border-border bg-surface-subtle px-4 py-3 text-xs font-medium text-secondary-foreground transition hover:border-accent-sage hover:text-foreground"
            >
              <Camera className="h-4 w-4" />
              <span>Pilih foto dari perangkat</span>
            </button>
          )}
        </div>

        <div>
          <label htmlFor="moodboard-title-input" className={LABEL_CLASS}>
            Judul inspirasi <span className="text-accent-gold">*</span>
          </label>
          <input
            id="moodboard-title-input"
            type="text"
            autoFocus={!editingItem}
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              if (errorMessage) setErrorMessage(null);
            }}
            placeholder="Contoh: Pelaminan garden sage & krem"
            className={INPUT_CLASS}
          />
        </div>

        <div>
          <label htmlFor="moodboard-cat-select" className={LABEL_CLASS}>
            Kategori
          </label>
          <select
            id="moodboard-cat-select"
            value={category}
            onChange={(e) => setCategory(e.target.value as MoodboardCategory)}
            className={SELECT_CLASS}
          >
            {MOODBOARD_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="moodboard-desc-input" className={LABEL_CLASS}>
            Deskripsi{" "}
            <span className="font-normal text-muted-foreground">(opsional)</span>
          </label>
          <textarea
            id="moodboard-desc-input"
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Detail palet warna, referensi bunga, atau catatan untuk vendor..."
            className="w-full min-w-0 resize-none rounded-xl border border-border bg-surface-subtle px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground outline-none transition focus:border-primary"
          />
        </div>

        <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-border bg-surface-subtle px-3.5 py-2.5 text-xs font-medium text-foreground">
          <input
            type="checkbox"
            checked={favorite}
            onChange={(e) => setFavorite(e.target.checked)}
            className="h-4 w-4 rounded border-border text-primary focus:ring-primary"
          />
          Tandai sebagai inspirasi favorit
        </label>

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
                : "Simpan Inspirasi"}
          </motion.button>
        </div>
      </form>
    </>
  );
}
