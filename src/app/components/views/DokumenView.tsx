"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  AlertCircle,
  Download,
  ExternalLink,
  Eye,
  FileImage,
  FileText,
  Search,
  Trash2 as LucideTrash,
  Upload,
  X,
} from "lucide-react";
import type { Variants } from "motion/react";
import {
  DOCUMENT_CATEGORIES,
  DOCUMENT_STATUSES,
  type DocumentCategory,
  type DocumentItem,
  type DocumentStatus,
  type MediaModuleKey,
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
import { SectionPanel, StatusPill, type StatusPillTone } from "../ui";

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

type DocumentDraftPayload = Omit<
  DocumentItem,
  "id" | "createdAt" | "updatedAt"
>;

type DokumenViewProps = {
  documents: DocumentItem[];
  hydrated: boolean;
  storageError: string | null;
  onDismissStorageError?: () => void;
  isAddOpen?: boolean;
  onAddOpenChange?: (open: boolean) => void;
  onAddDocument: (doc: DocumentDraftPayload) => void;
  onUpdateDocument: (id: string, doc: DocumentDraftPayload) => void;
  onDeleteDocument: (id: string) => void;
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

function formatFileSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return "0 KB";
  if (bytes >= 1024 * 1024) {
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  }
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

function formatDateId(dateOrIso: string): string {
  if (!dateOrIso) return "—";
  const normalized =
    dateOrIso.length === 10 ? `${dateOrIso}T00:00:00` : dateOrIso;
  const parsed = new Date(normalized);
  if (Number.isNaN(parsed.getTime())) return dateOrIso;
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

function getDocStatusTone(status: DocumentStatus): StatusPillTone {
  switch (status) {
    case "Lengkap":
      return "ok";
    case "Dalam Proses":
      return "warning";
    default:
      return "muted";
  }
}

export default function DokumenView({
  documents,
  hydrated,
  storageError,
  onDismissStorageError,
  isAddOpen = false,
  onAddOpenChange,
  onAddDocument,
  onUpdateDocument,
  onDeleteDocument,
  onUploadMedia,
  onReadMedia,
  onRemoveMedia,
  onShowToast,
}: DokumenViewProps) {
  const [categoryFilter, setCategoryFilter] = useState<
    "Semua" | DocumentCategory
  >("Semua");
  const [searchQuery, setSearchQuery] = useState("");
  const [previewDoc, setPreviewDoc] = useState<DocumentItem | null>(null);
  const [editingDoc, setEditingDoc] = useState<DocumentItem | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<DocumentItem | null>(null);
  const [formSessionKey, setFormSessionKey] = useState(0);

  const modalOpen = isAddOpen || editingDoc !== null;

  const filteredDocuments = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return [...documents]
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .filter((doc) => {
        if (categoryFilter !== "Semua" && doc.category !== categoryFilter) {
          return false;
        }
        if (q) {
          const hay =
            `${doc.name} ${doc.category} ${doc.fileName} ${doc.notes ?? ""}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      });
  }, [categoryFilter, documents, searchQuery]);

  const closeFormModal = () => {
    setEditingDoc(null);
    setFormSessionKey((prev) => prev + 1);
    onAddOpenChange?.(false);
  };

  useEffect(() => {
    if (!modalOpen && previewDoc === null && deleteTarget === null) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      if (deleteTarget !== null) {
        setDeleteTarget(null);
        return;
      }
      if (modalOpen) {
        setEditingDoc(null);
        setFormSessionKey((prev) => prev + 1);
        onAddOpenChange?.(false);
        return;
      }
      setPreviewDoc(null);
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [deleteTarget, modalOpen, onAddOpenChange, previewDoc]);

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

    onDeleteDocument(target.id);
    if (previewDoc?.id === target.id) {
      setPreviewDoc(null);
    }
    onShowToast(`Dokumen "${target.name}" dihapus`);
  };

  const handleQuickDownload = async (doc: DocumentItem) => {
    const res = await onReadMedia(doc.mediaId);
    if (!res.ok || !res.data?.blob) {
      onShowToast(
        res.ok ? "File dokumen tidak ditemukan di perangkat." : res.error
      );
      return;
    }

    const url = URL.createObjectURL(res.data.blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = doc.fileName || doc.name;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const handleQuickOpen = async (doc: DocumentItem) => {
    const res = await onReadMedia(doc.mediaId);
    if (!res.ok || !res.data?.blob) {
      onShowToast(
        res.ok ? "File dokumen tidak ditemukan di perangkat." : res.error
      );
      return;
    }

    const url = URL.createObjectURL(res.data.blob);
    window.open(url, "_blank", "noopener,noreferrer");
    window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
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

      {/* Ringkasan, Pencarian & Filter Kategori */}
      <SectionPanel
        className="!p-3.5 sm:!p-5"
        ariaLabel="Filter dan pencarian dokumen"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="min-w-0">
            <h2 className="font-serif text-[19px] font-medium leading-[24px] text-foreground">
              Penyimpanan Dokumen
            </h2>
            <p className="mt-0.5 text-xs text-secondary-foreground tabular-nums-wedding">
              {documents.length} dokumen tersimpan lokal (PDF &amp; Gambar)
            </p>
          </div>
        </div>

        <div className="relative mt-3">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari nama dokumen atau kategori..."
            aria-label="Cari dokumen"
            className="min-h-11 w-full rounded-full border border-border bg-surface-subtle pr-9 pl-10 text-sm text-foreground placeholder:text-muted-foreground outline-none transition focus:border-primary"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              aria-label="Bersihkan pencarian"
              className="absolute top-1/2 right-3 -translate-y-1/2 rounded-full p-1 text-muted-foreground hover:text-foreground"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        <div
          className="mt-3 flex flex-nowrap items-center gap-1.5 overflow-x-auto pb-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          role="tablist"
          aria-label="Filter kategori dokumen"
        >
          {(["Semua", ...DOCUMENT_CATEGORIES] as const).map((cat) => {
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
          })}
        </div>
      </SectionPanel>

      {/* Daftar Dokumen */}
      {!hydrated ? (
        <div className="space-y-2.5">
          <div className="h-20 animate-pulse rounded-2xl bg-surface-muted" />
          <div className="h-20 animate-pulse rounded-2xl bg-surface-muted" />
        </div>
      ) : filteredDocuments.length === 0 ? (
        <SectionPanel className="py-10 text-center">
          <div className="mx-auto flex max-w-sm flex-col items-center gap-2">
            <FileText
              className="h-8 w-8 text-accent-gold"
              strokeWidth={1.6}
            />
            <p className="text-[15px] font-semibold text-foreground">
              {documents.length === 0
                ? "Belum ada dokumen tersimpan"
                : "Tidak ada dokumen pada filter ini"}
            </p>
            <p className="text-xs leading-relaxed text-secondary-foreground">
              {documents.length === 0
                ? "Gunakan tombol (+) di bawah untuk mengunggah PDF atau foto KTP/KK, berkas KUA, bukti transfer, dan kontrak vendor."
                : "Ubah kata kunci pencarian atau pilih kategori lain."}
            </p>
          </div>
        </SectionPanel>
      ) : (
        <div className="grid grid-cols-1 gap-2.5">
          <AnimatePresence initial={false}>
            {filteredDocuments.map((doc) => {
              const isPdf = doc.mimeType === "application/pdf";
              return (
                <motion.div
                  key={doc.id}
                  variants={listItemVariants}
                  initial="initial"
                  animate="animate"
                  exit="exit"
                  className="flex flex-col gap-3 rounded-2xl border border-border bg-surface p-3.5 transition-colors hover:border-accent-sage sm:flex-row sm:items-center sm:justify-between sm:p-4"
                >
                  <button
                    type="button"
                    onClick={() => setPreviewDoc(doc)}
                    className="flex min-w-0 flex-1 items-start gap-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-sage"
                  >
                    <span
                      className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl border ${
                        isPdf
                          ? "border-accent-rose/30 bg-accent-rose-soft text-accent-rose"
                          : "border-accent-sage/30 bg-status-ok-soft text-status-ok"
                      }`}
                    >
                      {isPdf ? (
                        <FileText className="h-5 w-5" strokeWidth={1.8} />
                      ) : (
                        <FileImage className="h-5 w-5" strokeWidth={1.8} />
                      )}
                    </span>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <StatusPill tone="muted">{doc.category}</StatusPill>
                        <StatusPill tone={getDocStatusTone(doc.status)}>
                          {doc.status}
                        </StatusPill>
                      </div>

                      <p className="mt-1 break-words text-sm font-semibold text-foreground sm:text-[15px]">
                        {doc.name}
                      </p>

                      <p className="mt-0.5 truncate text-[11px] text-secondary-foreground tabular-nums-wedding">
                        {isPdf ? "PDF" : "Gambar"} · {formatFileSize(doc.fileSize)} · Ditambahkan{" "}
                        {formatDateId(doc.createdAt)}
                      </p>

                      {doc.notes && (
                        <p className="mt-1 line-clamp-1 break-words text-xs text-muted-foreground">
                          {doc.notes}
                        </p>
                      )}
                    </div>
                  </button>

                  <div className="flex shrink-0 flex-wrap items-center justify-end gap-1 border-t border-divider pt-2 sm:border-t-0 sm:pt-0">
                    <button
                      type="button"
                      onClick={() => setPreviewDoc(doc)}
                      aria-label={`Preview ${doc.name}`}
                      title="Preview"
                      className="inline-flex h-8 items-center gap-1 rounded-full border border-border bg-surface-subtle px-2.5 text-xs font-medium text-foreground transition hover:border-accent-sage"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      <span>Preview</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleQuickOpen(doc)}
                      aria-label={`Buka ${doc.name}`}
                      title="Buka di tab baru"
                      className="flex h-8 w-8 items-center justify-center rounded-lg text-secondary-foreground hover:bg-surface-muted hover:text-foreground"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                    </button>

                    <button
                      type="button"
                      onClick={() => handleQuickDownload(doc)}
                      aria-label={`Unduh ${doc.name}`}
                      title="Unduh file"
                      className="flex h-8 w-8 items-center justify-center rounded-lg text-secondary-foreground hover:bg-surface-muted hover:text-foreground"
                    >
                      <Download className="h-3.5 w-3.5" />
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setEditingDoc(doc);
                        setFormSessionKey((prev) => prev + 1);
                      }}
                      aria-label={`Edit ${doc.name}`}
                      title="Edit informasi"
                      className="flex h-8 w-8 items-center justify-center rounded-lg text-secondary-foreground hover:bg-surface-muted hover:text-foreground"
                    >
                      <EditIcon className="h-3.5 w-3.5" />
                    </button>

                    <button
                      type="button"
                      onClick={() => setDeleteTarget(doc)}
                      aria-label={`Hapus ${doc.name}`}
                      title="Hapus dokumen"
                      className="flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-accent-rose-soft hover:text-accent-rose"
                    >
                      <TrashIcon className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}

      {/* Modal Preview Dokumen */}
      <AnimatedModal
        isOpen={previewDoc !== null}
        onBackdropClick={() => setPreviewDoc(null)}
        ariaLabel={previewDoc ? `Preview ${previewDoc.name}` : "Preview dokumen"}
        panelClassName="flex max-h-[90dvh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl border border-border bg-surface text-foreground shadow-2xl"
      >
        {previewDoc && (
          <DocumentPreviewModalBody
            doc={previewDoc}
            onReadMedia={onReadMedia}
            onClose={() => setPreviewDoc(null)}
            onEdit={() => {
              const target = previewDoc;
              setPreviewDoc(null);
              setEditingDoc(target);
              setFormSessionKey((prev) => prev + 1);
            }}
            onDelete={() => setDeleteTarget(previewDoc)}
          />
        )}
      </AnimatedModal>

      {/* Bottom Sheet / Modal Upload & Edit Dokumen */}
      <AnimatedModal
        isOpen={modalOpen}
        onBackdropClick={closeFormModal}
        ariaLabelledBy="doc-sheet-title"
        backdropClassName="fixed inset-0 z-50 flex items-end justify-center overscroll-contain bg-black/48 p-0 dark:bg-black/68 md:items-center md:p-4"
        panelClassName="flex max-h-[90dvh] w-full max-w-md flex-col overflow-hidden overscroll-contain rounded-t-[28px] border border-border bg-surface text-foreground shadow-2xl md:rounded-[28px]"
        panelVariants={bottomSheetVariants}
      >
        <DocumentFormSheetBody
          key={`${formSessionKey}-${editingDoc?.id ?? "new"}`}
          defaultCategory={
            categoryFilter !== "Semua"
              ? categoryFilter
              : DOCUMENT_CATEGORIES[0]
          }
          editingDoc={editingDoc}
          onClose={closeFormModal}
          onUploadMedia={onUploadMedia}
          onRemoveMedia={onRemoveMedia}
          onSave={(payload) => {
            if (editingDoc) {
              onUpdateDocument(editingDoc.id, payload);
              onShowToast(`Dokumen "${payload.name}" diperbarui`);
            } else {
              onAddDocument(payload);
              onShowToast(`Dokumen "${payload.name}" disimpan`);
            }
            closeFormModal();
          }}
        />
      </AnimatedModal>

      {/* Dialog Konfirmasi Hapus */}
      <AnimatedModal
        isOpen={deleteTarget !== null}
        onBackdropClick={() => setDeleteTarget(null)}
        ariaLabel="Konfirmasi hapus dokumen"
        panelClassName="w-full max-w-sm rounded-3xl border border-border bg-surface p-5 text-foreground shadow-xl"
      >
        <h3 className="font-serif text-lg font-medium text-foreground">
          Hapus Dokumen?
        </h3>
        <p className="mt-1.5 text-xs leading-relaxed text-secondary-foreground">
          Dokumen{" "}
          <strong className="font-semibold text-foreground">
            {deleteTarget?.name}
          </strong>{" "}
          dan file terlampirnya akan dihapus permanen dari perangkat ini.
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

type DocumentPreviewModalBodyProps = {
  doc: DocumentItem;
  onReadMedia: DokumenViewProps["onReadMedia"];
  onClose: () => void;
  onEdit: () => void;
  onDelete: () => void;
};

function DocumentPreviewModalBody({
  doc,
  onReadMedia,
  onClose,
  onEdit,
  onDelete,
}: DocumentPreviewModalBodyProps) {
  const [blobUrl, setBlobUrl] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    let objectUrl: string | null = null;

    onReadMedia(doc.mediaId).then((res) => {
      if (!active) return;
      if (res.ok && res.data?.blob) {
        objectUrl = URL.createObjectURL(res.data.blob);
        setBlobUrl(objectUrl);
        setErrorMsg(null);
      } else {
        setErrorMsg(
          res.ok ? "File dokumen tidak ditemukan di perangkat." : res.error
        );
      }
    });

    return () => {
      active = false;
      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
      }
    };
  }, [doc.mediaId, onReadMedia]);

  const isPdf = doc.mimeType === "application/pdf";

  return (
    <>
      <div className="flex shrink-0 items-start justify-between gap-3 border-b border-divider px-4 py-3">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <StatusPill tone="muted">{doc.category}</StatusPill>
            <StatusPill tone={getDocStatusTone(doc.status)}>
              {doc.status}
            </StatusPill>
          </div>
          <h3 className="mt-1 break-words font-serif text-lg font-medium text-foreground">
            {doc.name}
          </h3>
          <p className="mt-0.5 text-[11px] text-secondary-foreground">
            {doc.fileName} · {formatFileSize(doc.fileSize)} · Ditambahkan{" "}
            {formatDateId(doc.createdAt)}
          </p>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup preview"
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-border bg-surface-subtle text-secondary-foreground hover:text-foreground"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4">
        {errorMsg ? (
          <div className="rounded-2xl border border-accent-rose/30 bg-accent-rose-soft p-6 text-center text-xs text-accent-rose">
            {errorMsg}
          </div>
        ) : !blobUrl ? (
          <div className="h-64 w-full animate-pulse rounded-2xl bg-surface-muted" />
        ) : isPdf ? (
          <iframe
            src={blobUrl}
            title={`Preview PDF ${doc.name}`}
            className="h-[55dvh] w-full rounded-2xl border border-border bg-white"
          />
        ) : (
          <div className="overflow-hidden rounded-2xl border border-border bg-black/5 dark:bg-black/30">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={blobUrl}
              alt={doc.name}
              className="mx-auto max-h-[55dvh] w-full object-contain"
            />
          </div>
        )}

        {doc.notes && (
          <div className="mt-3 rounded-xl border border-border bg-surface-subtle p-3">
            <p className="text-[11px] font-semibold text-foreground">Catatan</p>
            <p className="mt-0.5 whitespace-pre-line break-words text-xs text-secondary-foreground">
              {doc.notes}
            </p>
          </div>
        )}
      </div>

      <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-t border-divider px-4 py-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onEdit}
            className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-border bg-surface-subtle px-3.5 text-xs font-semibold text-foreground hover:border-accent-sage"
          >
            <EditIcon className="h-3.5 w-3.5" />
            <span>Edit</span>
          </button>
          <button
            type="button"
            onClick={onDelete}
            className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-border bg-surface-subtle px-3.5 text-xs font-semibold text-accent-rose hover:bg-accent-rose-soft"
          >
            <TrashIcon className="h-3.5 w-3.5" />
            <span>Hapus</span>
          </button>
        </div>

        {blobUrl && (
          <div className="flex items-center gap-2">
            <a
              href={blobUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-border bg-surface-subtle px-3.5 text-xs font-semibold text-foreground hover:border-accent-sage"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              <span>Buka</span>
            </a>
            <a
              href={blobUrl}
              download={doc.fileName || doc.name}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-full bg-primary px-4 text-xs font-semibold text-primary-foreground hover:bg-primary-hover"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Unduh</span>
            </a>
          </div>
        )}
      </div>
    </>
  );
}

type DocumentFormSheetBodyProps = {
  defaultCategory: DocumentCategory;
  editingDoc: DocumentItem | null;
  onClose: () => void;
  onSave: (payload: DocumentDraftPayload) => void;
  onUploadMedia: DokumenViewProps["onUploadMedia"];
  onRemoveMedia: DokumenViewProps["onRemoveMedia"];
};

function DocumentFormSheetBody({
  defaultCategory,
  editingDoc,
  onClose,
  onSave,
  onUploadMedia,
  onRemoveMedia,
}: DocumentFormSheetBodyProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [name, setName] = useState(editingDoc?.name ?? "");
  const [category, setCategory] = useState<DocumentCategory>(
    editingDoc?.category ?? defaultCategory
  );
  const [documentDate, setDocumentDate] = useState(
    editingDoc?.documentDate ?? getTodayDateString()
  );
  const [status, setStatus] = useState<DocumentStatus>(
    editingDoc?.status ?? "Lengkap"
  );
  const [notes, setNotes] = useState(editingDoc?.notes ?? "");
  const [pendingFile, setPendingFile] = useState<File | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPendingFile(file);
    if (!name.trim()) {
      const cleanName = file.name.replace(/\.[^/.]+$/, "");
      setName(cleanName);
    }
    setErrorMessage(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    if (!trimmedName) {
      setErrorMessage("Nama dokumen wajib diisi.");
      return;
    }

    if (!pendingFile && !editingDoc?.mediaId) {
      setErrorMessage("Pilih file PDF atau gambar dokumen terlebih dahulu.");
      return;
    }

    setIsSaving(true);
    setErrorMessage(null);

    try {
      let resolvedMediaId = editingDoc?.mediaId ?? "";
      let resolvedFileName = editingDoc?.fileName ?? "";
      let resolvedMime = editingDoc?.mimeType ?? "application/octet-stream";
      let resolvedSize = editingDoc?.fileSize ?? 0;

      if (pendingFile) {
        const uploadRes = await onUploadMedia(pendingFile, "dokumen");
        if (!uploadRes.ok) {
          setErrorMessage(uploadRes.error);
          setIsSaving(false);
          return;
        }

        if (editingDoc?.mediaId && editingDoc.mediaId !== uploadRes.data.id) {
          await onRemoveMedia(editingDoc.mediaId);
        }

        resolvedMediaId = uploadRes.data.id;
        resolvedFileName = uploadRes.data.fileName;
        resolvedMime = uploadRes.data.mimeType;
        resolvedSize = uploadRes.data.size;
      }

      onSave({
        name: trimmedName,
        category,
        documentDate: documentDate || getTodayDateString(),
        status,
        notes: notes.trim() || undefined,
        mediaId: resolvedMediaId,
        fileName: resolvedFileName,
        mimeType: resolvedMime,
        fileSize: resolvedSize,
        isPrivate: editingDoc?.isPrivate ?? true,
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
            id="doc-sheet-title"
            className="font-serif text-[22px] font-normal leading-[26px] text-foreground"
          >
            {editingDoc ? "Edit Dokumen" : "Unggah Dokumen"}
          </h2>
          <p className="mt-0.5 truncate text-xs text-secondary-foreground">
            Dokumen · PDF atau gambar tersimpan aman di IndexedDB
          </p>
        </div>

        <motion.button
          type="button"
          onClick={onClose}
          aria-label="Tutup form dokumen"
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
            File dokumen <span className="text-accent-gold">*</span>{" "}
            <span className="font-normal text-muted-foreground">
              (PDF/JPG/PNG/WEBP maks 10 MB)
            </span>
          </label>
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,.jpg,.jpeg,.png,.webp,application/pdf,image/jpeg,image/png,image/webp"
            onChange={handleFileChange}
            className="hidden"
          />

          {pendingFile || editingDoc ? (
            <div className="flex items-center justify-between gap-3 rounded-2xl border border-border bg-surface-subtle p-3">
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-semibold text-foreground">
                  {pendingFile ? pendingFile.name : editingDoc?.fileName}
                </p>
                <p className="mt-0.5 text-[11px] text-secondary-foreground">
                  {formatFileSize(
                    pendingFile ? pendingFile.size : (editingDoc?.fileSize ?? 0)
                  )}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="rounded-full border border-border bg-surface px-3 py-1 text-xs font-semibold text-primary hover:border-accent-sage"
                >
                  Ganti
                </button>
                {pendingFile && (
                  <button
                    type="button"
                    onClick={() => {
                      setPendingFile(null);
                      if (fileInputRef.current) fileInputRef.current.value = "";
                    }}
                    aria-label="Batalkan file baru"
                    className="flex h-8 w-8 items-center justify-center rounded-lg text-secondary-foreground hover:bg-accent-rose-soft hover:text-accent-rose"
                  >
                    <LucideTrash className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex min-h-14 w-full items-center justify-center gap-2 rounded-xl border border-dashed border-border bg-surface-subtle px-4 py-3 text-xs font-medium text-secondary-foreground transition hover:border-accent-sage hover:text-foreground"
            >
              <Upload className="h-4 w-4" />
              <span>Pilih file PDF atau gambar dari perangkat</span>
            </button>
          )}
        </div>

        <div>
          <label htmlFor="doc-name-input" className={LABEL_CLASS}>
            Nama dokumen <span className="text-accent-gold">*</span>
          </label>
          <input
            id="doc-name-input"
            type="text"
            autoFocus={!editingDoc}
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (errorMessage) setErrorMessage(null);
            }}
            placeholder="Contoh: Surat Pengantar Nikah KUA"
            className={INPUT_CLASS}
          />
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label htmlFor="doc-cat-select" className={LABEL_CLASS}>
              Kategori
            </label>
            <select
              id="doc-cat-select"
              value={category}
              onChange={(e) => setCategory(e.target.value as DocumentCategory)}
              className={SELECT_CLASS}
            >
              {DOCUMENT_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="doc-status-select" className={LABEL_CLASS}>
              Status dokumen
            </label>
            <select
              id="doc-status-select"
              value={status}
              onChange={(e) => setStatus(e.target.value as DocumentStatus)}
              className={SELECT_CLASS}
            >
              {DOCUMENT_STATUSES.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label htmlFor="doc-date-input" className={LABEL_CLASS}>
            Tanggal dokumen
          </label>
          <input
            id="doc-date-input"
            type="date"
            value={documentDate}
            onChange={(e) => setDocumentDate(e.target.value)}
            className={INPUT_CLASS}
          />
        </div>

        <div>
          <label htmlFor="doc-notes-input" className={LABEL_CLASS}>
            Catatan{" "}
            <span className="font-normal text-muted-foreground">(opsional)</span>
          </label>
          <textarea
            id="doc-notes-input"
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Nomor berkas, instansi penerbit, atau pengingat tambahan..."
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
              : editingDoc
                ? "Simpan Perubahan"
                : "Simpan Dokumen"}
          </motion.button>
        </div>
      </form>
    </>
  );
}
