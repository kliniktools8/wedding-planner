"use client";

import { useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  Archive,
  ArchiveRestore,
  ChevronRight,
  Search,
  Star,
  StickyNote,
  X,
} from "lucide-react";
import type { Variants } from "motion/react";
import {
  NOTE_CATEGORIES,
  type NoteCategory,
  type NoteItem,
} from "../../data/extras";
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
  pageVariants,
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

type NoteViewFilter = "aktif" | "penting" | "arsip";

type NoteDraftPayload = Omit<NoteItem, "id" | "createdAt" | "updatedAt">;

type CatatanViewProps = {
  notes: NoteItem[];
  hydrated: boolean;
  storageError: string | null;
  onDismissStorageError?: () => void;
  selectedNoteId?: string | null;
  onSelectNote?: (id: string | null) => void;
  isAddOpen?: boolean;
  onAddOpenChange?: (open: boolean) => void;
  onAddNote: (note: NoteDraftPayload) => void;
  onUpdateNote: (id: string, patch: Partial<NoteDraftPayload>) => void;
  onDeleteNote: (id: string) => void;
  onShowToast: (message: string) => void;
};

function formatNoteDate(iso: string): string {
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return iso;
  return parsed.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function CatatanView({
  notes,
  hydrated,
  storageError,
  onDismissStorageError,
  selectedNoteId: controlledSelectedId,
  onSelectNote,
  isAddOpen = false,
  onAddOpenChange,
  onAddNote,
  onUpdateNote,
  onDeleteNote,
  onShowToast,
}: CatatanViewProps) {
  const [viewFilter, setViewFilter] = useState<NoteViewFilter>("aktif");
  const [categoryFilter, setCategoryFilter] = useState<"Semua" | NoteCategory>(
    "Semua"
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [internalSelectedId, setInternalSelectedId] = useState<string | null>(
    null
  );
  const activeSelectedId =
    controlledSelectedId !== undefined
      ? controlledSelectedId
      : internalSelectedId;

  const [editingModalNote, setEditingModalNote] = useState<NoteItem | null>(
    null
  );
  const [deleteTarget, setDeleteTarget] = useState<NoteItem | null>(null);
  const [formSessionKey, setFormSessionKey] = useState(0);

  const modalOpen = isAddOpen || editingModalNote !== null;

  const setSelectedId = (nextId: string | null) => {
    setInternalSelectedId(nextId);
    onSelectNote?.(nextId);
  };

  const selectedNote = useMemo(
    () =>
      activeSelectedId
        ? (notes.find((n) => n.id === activeSelectedId) ?? null)
        : null,
    [activeSelectedId, notes]
  );

  const stats = useMemo(() => {
    const activeCount = notes.filter((n) => !n.archived).length;
    const importantCount = notes.filter((n) => !n.archived && n.important).length;
    const archivedCount = notes.filter((n) => Boolean(n.archived)).length;
    return { activeCount, importantCount, archivedCount };
  }, [notes]);

  const filteredNotes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return [...notes]
      .sort((a, b) => {
        const dateA = a.updatedAt || a.createdAt;
        const dateB = b.updatedAt || b.createdAt;
        return dateB.localeCompare(dateA);
      })
      .filter((note) => {
        if (viewFilter === "arsip") {
          if (!note.archived) return false;
        } else {
          if (note.archived) return false;
          if (viewFilter === "penting" && !note.important) return false;
        }
        if (categoryFilter !== "Semua" && note.category !== categoryFilter) {
          return false;
        }
        if (q) {
          const hay =
            `${note.title} ${note.content} ${note.category}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      });
  }, [categoryFilter, notes, searchQuery, viewFilter]);

  const closeFormModal = () => {
    setEditingModalNote(null);
    setFormSessionKey((prev) => prev + 1);
    onAddOpenChange?.(false);
  };

  useEffect(() => {
    if (!modalOpen && deleteTarget === null) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      if (deleteTarget !== null) {
        setDeleteTarget(null);
        return;
      }
      setEditingModalNote(null);
      setFormSessionKey((prev) => prev + 1);
      onAddOpenChange?.(false);
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [deleteTarget, modalOpen, onAddOpenChange]);

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    const target = deleteTarget;
    setDeleteTarget(null);
    onDeleteNote(target.id);
    if (activeSelectedId === target.id) {
      setSelectedId(null);
    }
    onShowToast(`Catatan "${target.title}" dihapus`);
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

      <AnimatePresence mode="wait" initial={false}>
        {selectedNote ? (
          <motion.div
            key={`note-editor-${selectedNote.id}`}
            variants={pageVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            className="space-y-4"
          >
            {/* Editor Detail dengan Simpan Otomatis */}
            <SectionPanel
              className="!p-4 sm:!p-5"
              ariaLabel="Editor catatan otomatis tersimpan"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-divider pb-3">
                <div className="flex flex-wrap items-center gap-1.5">
                  <StatusPill tone="ok">Tersimpan otomatis</StatusPill>
                  {selectedNote.archived && (
                    <StatusPill tone="muted">Diarsipkan</StatusPill>
                  )}
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      onUpdateNote(selectedNote.id, {
                        important: !selectedNote.important,
                      });
                      onShowToast(
                        !selectedNote.important
                          ? "Ditandai sebagai catatan penting"
                          : "Tanda penting dihapus"
                      );
                    }}
                    aria-pressed={selectedNote.important}
                    aria-label="Tandai penting"
                    className={`inline-flex min-h-9 items-center gap-1.5 rounded-full border px-3 text-xs font-semibold transition ${
                      selectedNote.important
                        ? "border-accent-gold bg-accent-gold-soft text-[#5C4212] dark:text-[#F4E9D0]"
                        : "border-border bg-surface-subtle text-secondary-foreground hover:text-foreground"
                    }`}
                  >
                    <Star
                      className={`h-3.5 w-3.5 ${selectedNote.important ? "fill-current" : ""}`}
                    />
                    <span>Penting</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      const nextArchived = !selectedNote.archived;
                      onUpdateNote(selectedNote.id, { archived: nextArchived });
                      onShowToast(
                        nextArchived
                          ? "Catatan diarsipkan"
                          : "Catatan dikembalikan dari arsip"
                      );
                    }}
                    aria-label={
                      selectedNote.archived ? "Kembalikan catatan" : "Arsipkan"
                    }
                    className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-border bg-surface-subtle px-3 text-xs font-semibold text-secondary-foreground transition hover:border-accent-sage hover:text-foreground"
                  >
                    {selectedNote.archived ? (
                      <>
                        <ArchiveRestore className="h-3.5 w-3.5" />
                        <span>Pulihkan</span>
                      </>
                    ) : (
                      <>
                        <Archive className="h-3.5 w-3.5" />
                        <span>Arsipkan</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => setDeleteTarget(selectedNote)}
                    aria-label="Hapus catatan"
                    className="flex h-9 w-9 items-center justify-center rounded-full border border-border bg-surface-subtle text-muted-foreground transition hover:border-accent-rose/40 hover:bg-accent-rose-soft hover:text-accent-rose"
                  >
                    <TrashIcon className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <div className="mt-4 space-y-3.5">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div className="sm:col-span-2">
                    <label htmlFor="note-detail-title" className={LABEL_CLASS}>
                      Judul catatan
                    </label>
                    <input
                      id="note-detail-title"
                      type="text"
                      value={selectedNote.title}
                      onChange={(e) =>
                        onUpdateNote(selectedNote.id, { title: e.target.value })
                      }
                      placeholder="Judul catatan..."
                      className={`${INPUT_CLASS} font-serif text-base font-medium`}
                    />
                  </div>

                  <div>
                    <label htmlFor="note-detail-cat" className={LABEL_CLASS}>
                      Kategori
                    </label>
                    <select
                      id="note-detail-cat"
                      value={selectedNote.category}
                      onChange={(e) =>
                        onUpdateNote(selectedNote.id, {
                          category: e.target.value as NoteCategory,
                        })
                      }
                      className={SELECT_CLASS}
                    >
                      {NOTE_CATEGORIES.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label htmlFor="note-detail-content" className={LABEL_CLASS}>
                    Isi catatan
                  </label>
                  <textarea
                    id="note-detail-content"
                    rows={8}
                    value={selectedNote.content}
                    onChange={(e) =>
                      onUpdateNote(selectedNote.id, { content: e.target.value })
                    }
                    placeholder="Tulis rincian catatan pernikahan, hasil diskusi keluarga, atau daftar kebutuhan..."
                    className="w-full min-w-0 rounded-2xl border border-border bg-surface-subtle p-3.5 text-sm leading-relaxed text-foreground placeholder:text-muted-foreground outline-none transition focus:border-primary"
                  />
                </div>

                <p className="text-[11px] text-muted-foreground">
                  Diperbarui {formatNoteDate(selectedNote.updatedAt)}
                </p>
              </div>
            </SectionPanel>
          </motion.div>
        ) : (
          <motion.div
            key="note-list-view"
            variants={pageVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            className="space-y-4"
          >
            {/* Pencarian & Filter */}
            <SectionPanel
              className="!p-3.5 sm:!p-5"
              ariaLabel="Filter dan pencarian catatan"
            >
              <div className="relative">
                <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Cari judul atau isi catatan..."
                  aria-label="Cari catatan"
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

              {/* Filter Tab Aktif / Penting / Arsip */}
              <div
                className="mt-3 grid grid-cols-3 gap-1 rounded-2xl border border-border bg-surface-subtle p-1"
                role="tablist"
                aria-label="Filter status catatan"
              >
                {(
                  [
                    {
                      id: "aktif",
                      label: `Semua (${stats.activeCount})`,
                    },
                    {
                      id: "penting",
                      label: `Penting (${stats.importantCount})`,
                    },
                    {
                      id: "arsip",
                      label: `Arsip (${stats.archivedCount})`,
                    },
                  ] as const
                ).map((tab) => {
                  const active = viewFilter === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setViewFilter(tab.id)}
                      className={`min-h-9 rounded-xl px-2 text-xs font-semibold transition-colors ${
                        active
                          ? "bg-primary text-primary-foreground shadow-xs"
                          : "text-secondary-foreground hover:bg-surface-muted hover:text-foreground"
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              {/* Filter Kategori */}
              <div
                className="mt-3 flex flex-nowrap items-center gap-1.5 overflow-x-auto pb-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
                role="tablist"
                aria-label="Filter kategori catatan"
              >
                {(["Semua", ...NOTE_CATEGORIES] as const).map((cat) => {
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

            {/* Daftar Catatan */}
            {!hydrated ? (
              <div className="space-y-2.5">
                <div className="h-24 animate-pulse rounded-2xl bg-surface-muted" />
                <div className="h-24 animate-pulse rounded-2xl bg-surface-muted" />
              </div>
            ) : filteredNotes.length === 0 ? (
              <SectionPanel className="py-10 text-center">
                <div className="mx-auto flex max-w-sm flex-col items-center gap-2">
                  <StickyNote
                    className="h-8 w-8 text-accent-gold"
                    strokeWidth={1.6}
                  />
                  <p className="text-[15px] font-semibold text-foreground">
                    {notes.length === 0
                      ? "Belum ada catatan pernikahan"
                      : "Tidak ada catatan pada filter ini"}
                  </p>
                  <p className="text-xs leading-relaxed text-secondary-foreground">
                    {notes.length === 0
                      ? "Gunakan tombol (+) di bawah untuk menyimpan catatan penting, ide, atau hasil diskusi."
                      : "Ubah kata kunci pencarian atau pilih kategori lain."}
                  </p>
                </div>
              </SectionPanel>
            ) : (
              <div className="grid grid-cols-1 gap-2.5">
                <AnimatePresence initial={false}>
                  {filteredNotes.map((note) => (
                    <motion.div
                      key={note.id}
                      variants={listItemVariants}
                      initial="initial"
                      animate="animate"
                      exit="exit"
                      role="button"
                      tabIndex={0}
                      onClick={() => setSelectedId(note.id)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          setSelectedId(note.id);
                        }
                      }}
                      className="flex cursor-pointer items-start justify-between gap-3 rounded-2xl border border-border bg-surface p-3.5 text-left transition-colors hover:border-accent-sage focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-sage sm:p-4"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <StatusPill tone="muted">{note.category}</StatusPill>
                          {note.important && (
                            <StatusPill tone="warning">★ Penting</StatusPill>
                          )}
                          {note.archived && (
                            <StatusPill tone="muted">Arsip</StatusPill>
                          )}
                        </div>

                        <h3 className="mt-1.5 break-words text-sm font-semibold text-foreground sm:text-[15px]">
                          {note.title || "Catatan tanpa judul"}
                        </h3>

                        {note.content && (
                          <p className="mt-1 line-clamp-2 break-words text-xs leading-relaxed text-secondary-foreground">
                            {note.content}
                          </p>
                        )}

                        <p className="mt-2 text-[11px] text-muted-foreground">
                          {formatNoteDate(note.updatedAt || note.createdAt)}
                        </p>
                      </div>

                      <div className="flex shrink-0 items-center gap-1">
                        <button
                          type="button"
                          onPointerDown={(e) => e.stopPropagation()}
                          onClick={(e) => {
                            e.stopPropagation();
                            onUpdateNote(note.id, {
                              important: !note.important,
                            });
                          }}
                          aria-label={
                            note.important
                              ? "Hapus tanda penting"
                              : "Tandai penting"
                          }
                          className={`flex h-7 w-7 items-center justify-center rounded-lg transition ${
                            note.important
                              ? "bg-accent-gold-soft text-[#5C4212] dark:text-[#F4E9D0]"
                              : "text-muted-foreground hover:bg-surface-muted hover:text-foreground"
                          }`}
                        >
                          <Star
                            className={`h-3.5 w-3.5 ${note.important ? "fill-current" : ""}`}
                          />
                        </button>

                        <button
                          type="button"
                          onPointerDown={(e) => e.stopPropagation()}
                          onClick={(e) => {
                            e.stopPropagation();
                            setEditingModalNote(note);
                            setFormSessionKey((prev) => prev + 1);
                          }}
                          aria-label={`Edit ${note.title}`}
                          className="flex h-7 w-7 items-center justify-center rounded-lg text-secondary-foreground hover:bg-surface-muted hover:text-foreground"
                        >
                          <EditIcon className="h-3.5 w-3.5" />
                        </button>

                        <button
                          type="button"
                          onPointerDown={(e) => e.stopPropagation()}
                          onClick={(e) => {
                            e.stopPropagation();
                            setDeleteTarget(note);
                          }}
                          aria-label={`Hapus ${note.title}`}
                          className="flex h-7 w-7 items-center justify-center rounded-lg text-muted-foreground hover:bg-accent-rose-soft hover:text-accent-rose"
                        >
                          <TrashIcon className="h-3.5 w-3.5" />
                        </button>

                        <ChevronRight
                          className="h-4 w-4 text-muted-foreground"
                          aria-hidden="true"
                        />
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bottom Sheet / Modal Tambah & Edit Catatan */}
      <AnimatedModal
        isOpen={modalOpen}
        onBackdropClick={closeFormModal}
        ariaLabelledBy="note-sheet-title"
        backdropClassName="fixed inset-0 z-50 flex items-end justify-center overscroll-contain bg-black/48 p-0 dark:bg-black/68 md:items-center md:p-4"
        panelClassName="flex max-h-[90dvh] w-full max-w-md flex-col overflow-hidden overscroll-contain rounded-t-[28px] border border-border bg-surface text-foreground shadow-2xl md:rounded-[28px]"
        panelVariants={bottomSheetVariants}
      >
        <NoteFormSheetBody
          key={`${formSessionKey}-${editingModalNote?.id ?? "new"}`}
          defaultCategory={
            categoryFilter !== "Semua" ? categoryFilter : NOTE_CATEGORIES[0]
          }
          editingNote={editingModalNote}
          onClose={closeFormModal}
          onSave={(payload) => {
            if (editingModalNote) {
              onUpdateNote(editingModalNote.id, payload);
              onShowToast(`Catatan "${payload.title}" diperbarui`);
            } else {
              onAddNote(payload);
              onShowToast(`Catatan "${payload.title}" disimpan`);
            }
            closeFormModal();
          }}
        />
      </AnimatedModal>

      {/* Dialog Konfirmasi Hapus Catatan */}
      <AnimatedModal
        isOpen={deleteTarget !== null}
        onBackdropClick={() => setDeleteTarget(null)}
        ariaLabel="Konfirmasi hapus catatan"
        panelClassName="w-full max-w-sm rounded-3xl border border-border bg-surface p-5 text-foreground shadow-xl"
      >
        <h3 className="font-serif text-lg font-medium text-foreground">
          Hapus Catatan?
        </h3>
        <p className="mt-1.5 text-xs leading-relaxed text-secondary-foreground">
          Catatan{" "}
          <strong className="font-semibold text-foreground">
            {deleteTarget?.title || "tanpa judul"}
          </strong>{" "}
          akan dihapus permanen.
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

type NoteFormSheetBodyProps = {
  defaultCategory: NoteCategory;
  editingNote: NoteItem | null;
  onClose: () => void;
  onSave: (payload: NoteDraftPayload) => void;
};

function NoteFormSheetBody({
  defaultCategory,
  editingNote,
  onClose,
  onSave,
}: NoteFormSheetBodyProps) {
  const [title, setTitle] = useState(editingNote?.title ?? "");
  const [category, setCategory] = useState<NoteCategory>(
    editingNote?.category ?? defaultCategory
  );
  const [content, setContent] = useState(editingNote?.content ?? "");
  const [important, setImportant] = useState(editingNote?.important ?? false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      setErrorMessage("Judul catatan wajib diisi.");
      return;
    }

    onSave({
      title: trimmedTitle,
      content: content.trim(),
      category,
      important,
      archived: editingNote?.archived ?? false,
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
            id="note-sheet-title"
            className="font-serif text-[22px] font-normal leading-[26px] text-foreground"
          >
            {editingNote ? "Edit Catatan" : "Tambah Catatan"}
          </h2>
          <p className="mt-0.5 truncate text-xs text-secondary-foreground">
            Catatan · Tersimpan otomatis di perangkat
          </p>
        </div>

        <motion.button
          type="button"
          onClick={onClose}
          aria-label="Tutup form catatan"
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
          <label htmlFor="note-sheet-title-input" className={LABEL_CLASS}>
            Judul catatan <span className="text-accent-gold">*</span>
          </label>
          <input
            id="note-sheet-title-input"
            type="text"
            autoFocus
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              if (errorMessage) setErrorMessage(null);
            }}
            placeholder="Contoh: Daftar revisi rundown akad"
            className={INPUT_CLASS}
          />
        </div>

        <div>
          <label htmlFor="note-sheet-cat-select" className={LABEL_CLASS}>
            Kategori
          </label>
          <select
            id="note-sheet-cat-select"
            value={category}
            onChange={(e) => setCategory(e.target.value as NoteCategory)}
            className={SELECT_CLASS}
          >
            {NOTE_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="note-sheet-content-input" className={LABEL_CLASS}>
            Isi catatan
          </label>
          <textarea
            id="note-sheet-content-input"
            rows={5}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Tulis detail ide, kesepakatan, atau daftar catatan penting..."
            className="w-full min-w-0 resize-none rounded-xl border border-border bg-surface-subtle px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground outline-none transition focus:border-primary"
          />
        </div>

        <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-border bg-surface-subtle px-3.5 py-2.5 text-xs font-medium text-foreground">
          <input
            type="checkbox"
            checked={important}
            onChange={(e) => setImportant(e.target.checked)}
            className="h-4 w-4 rounded border-border text-primary focus:ring-primary"
          />
          Tandai sebagai catatan penting
        </label>

        <div className="pt-1">
          <motion.button
            type="submit"
            whileTap={{ scale: 0.98 }}
            transition={MOTION_TRANSITIONS.micro}
            className="min-h-11 w-full rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground shadow-sm transition hover:bg-primary-hover"
          >
            {editingNote ? "Simpan Perubahan" : "Simpan Catatan"}
          </motion.button>
        </div>
      </form>
    </>
  );
}
