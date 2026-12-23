"use client";
import { useTheme } from "../ThemeProvider";
import {
  BadgeCheck,
  Bell,
  BookOpen,
  CalendarDays,
  Check,
  Database,
  Download,
  Heart as HeartIcon,
  Info,
  MessageCircle,
  Moon,
  Palette,
  Pencil as EditIcon,
  Sun,
  Trash2 as TrashIcon,
} from "lucide-react";
import { useCallback, useState } from "react";
import {
  GuestItem,
  VendorItem,
  VendorStatus,
  formatRupiah,
} from "../../data/planner";
import {
  AnimatedCollapse,
  AnimatedPercentage,
  AnimatePresence,
  MOTION_SPRINGS,
  MOTION_TRANSITIONS,
  fadeVariants,
  listItemVariants,
  motion,
  pageVariants,
} from "../motion";
import { PageHeader, ProgressTrack, SectionPanel, StatusPill } from "../ui";
import VendorDetailForm from "./VendorDetailForm";

const VENDOR_STATUS_PILLS: {
  status: VendorStatus;
  activeClass: string;
}[] = [
    { status: "Pending", activeClass: "bg-surface-muted text-secondary-foreground" },
    {
      status: "Survey",
      activeClass: "bg-accent-gold-soft text-[#5C4212] dark:text-[#F4E9D0]",
    },
    { status: "Booked", activeClass: "bg-primary text-primary-foreground" },
  ];

export type VendorStatusFilter = "Semua" | VendorStatus;

const VENDOR_FILTER_OPTIONS: { key: VendorStatusFilter; label: string }[] = [
  { key: "Semua", label: "Semua" },
  { key: "Survey", label: "Survey" },
  { key: "Booked", label: "Booked" },
  { key: "Pending", label: "Pending" },
];

/* ---------------- VENDOR ---------------- */
type VendorViewProps = {
  categories: string[];
  vendors: VendorItem[];
  statusFilter?: VendorStatusFilter;
  onStatusFilterChange?: (filter: VendorStatusFilter) => void;
  onAddCategory: (name: string) => void;
  onRenameCategory: (oldName: string, newName: string) => void;
  onDeleteCategory: (name: string) => void;
  onAddVendor: (vendor: Omit<VendorItem, "id">) => void;
  onUpdateVendor: (id: string, vendor: Omit<VendorItem, "id">) => void;
  onChangeStatus: (id: string, status: VendorStatus) => void;
  onToggleBudget: (id: string) => void;
  onToggleFavorite: (id: string) => void;
  onDeleteVendor: (id: string) => void;
  selectedCategory?: string | null;
  onCategoryChange?: (category: string | null) => void;
  isDetailOpen?: boolean;
  onDetailOpenChange?: (open: boolean) => void;
};

export function VendorView({
  categories,
  vendors,
  statusFilter,
  onStatusFilterChange,
  onAddCategory,
  onRenameCategory,
  onDeleteCategory,
  onAddVendor,
  onUpdateVendor,
  onChangeStatus,
  onToggleBudget,
  onToggleFavorite,
  onDeleteVendor,
  selectedCategory: controlledCategory,
  onCategoryChange,
  isDetailOpen,
  onDetailOpenChange,
}: VendorViewProps) {
  const [internalSelectedCategory, setInternalSelectedCategory] = useState<
    string | null
  >(null);
  const selectedCategory =
    controlledCategory !== undefined
      ? controlledCategory
      : internalSelectedCategory;
  const [internalStatusFilter, setInternalStatusFilter] =
    useState<VendorStatusFilter>("Semua");
  const activeStatusFilter = statusFilter ?? internalStatusFilter;
  const setStatusFilter = (next: VendorStatusFilter) => {
    setInternalStatusFilter(next);
    onStatusFilterChange?.(next);
  };
  const [showDetailForm, setShowDetailForm] = useState(false);
  const [editingVendor, setEditingVendor] = useState<VendorItem | null>(null);

  const detailOpen = isDetailOpen !== undefined ? isDetailOpen : showDetailForm;
  const activeEditingVendor = detailOpen ? editingVendor : null;

  const setDetailModalOpen = (open: boolean) => {
    setShowDetailForm(open);
    onDetailOpenChange?.(open);
  };

  const [editingCategory, setEditingCategory] = useState<string | null>(null);
  const [editingCategoryInput, setEditingCategoryInput] = useState("");

  const selectCategory = useCallback(
    (category: string | null) => {
      setInternalSelectedCategory(category);
      onCategoryChange?.(category);
    },
    [onCategoryChange]
  );

  const bookedCount = vendors.filter((v) => v.status === "Booked").length;
  const totalCount = vendors.length;
  const bookedPct =
    totalCount > 0 ? Math.round((bookedCount / totalCount) * 100) : 0;

  const handleRenameSubmit = (e: React.FormEvent, oldName: string) => {
    e.preventDefault();

    const trimmed = editingCategoryInput.trim();

    if (trimmed && trimmed !== oldName) {
      onRenameCategory(oldName, trimmed);
    }

    setEditingCategory(null);
    setEditingCategoryInput("");
  };

  const catVendors = selectedCategory
    ? vendors.filter(
      (v) =>
        v.category === selectedCategory &&
        (activeStatusFilter === "Semua" || v.status === activeStatusFilter)
    )
    : [];

  const filteredAllVendors =
    activeStatusFilter === "Semua"
      ? vendors
      : vendors.filter((v) => v.status === activeStatusFilter);

  const renderVendorCard = (v: VendorItem, showCategoryPill = false) => {
    const isBooked = v.status === "Booked";

    return (
      <motion.div
        key={v.id}
        layout="position"
        variants={listItemVariants}
        initial="initial"
        animate="animate"
        exit="exit"
        transition={{ layout: MOTION_SPRINGS.snappy }}
        className={`flex flex-col justify-between rounded-2xl border border-border p-5 transition-colors ${isBooked ? "bg-status-ok-soft/30" : "bg-surface-subtle"
          }`}
      >
        <div>
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <div className="flex w-full min-w-0 flex-nowrap items-center gap-2 overflow-x-auto whitespace-nowrap pb-2">
                <h3
                  className={`text-base font-bold transition-colors ${isBooked
                    ? "text-muted-foreground line-through"
                    : "text-foreground"
                    }`}
                >
                  {v.name}
                </h3>

                {showCategoryPill && (
                  <StatusPill tone="muted">{v.category}</StatusPill>
                )}

                {v.inBudget && (
                  <StatusPill tone="ok">✓ Di Budgeting</StatusPill>
                )}
              </div>

              <div className="mt-1 flex items-center gap-2 text-xs">
                <span className="font-semibold text-accent-gold">
                  ★ {v.rating.toFixed(1)}
                </span>
                <span className="text-secondary-foreground">
                  • Kontak: {v.contact}
                </span>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-1">
              <motion.button
                type="button"
                onClick={() => onToggleFavorite(v.id)}
                whileTap={{ scale: 0.9 }}
                transition={MOTION_TRANSITIONS.micro}
                title="Tandai Favorit"
                className={`flex h-7 w-7 items-center justify-center rounded-lg transition-colors hover:bg-surface ${v.favorite ? "text-accent-gold" : "text-muted-foreground/50"
                  }`}
              >
                <HeartIcon className="h-4 w-4" />
              </motion.button>

              <motion.button
                type="button"
                onClick={() => {
                  setEditingVendor(v);
                  setDetailModalOpen(true);
                }}
                whileTap={{ scale: 0.92 }}
                transition={MOTION_TRANSITIONS.micro}
                aria-label="Edit vendor"
                title="Edit vendor"
                className="flex h-7 w-7 items-center justify-center rounded-lg text-secondary-foreground transition-colors hover:bg-surface hover:text-foreground"
              >
                <EditIcon className="h-3.5 w-3.5" />
              </motion.button>

              <motion.button
                type="button"
                onClick={() => onDeleteVendor(v.id)}
                whileTap={{ scale: 0.92 }}
                transition={MOTION_TRANSITIONS.micro}
                aria-label="Hapus vendor"
                title="Hapus vendor"
                className="flex h-7 w-7 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-accent-rose-soft hover:text-accent-rose"
              >
                <TrashIcon className="h-3.5 w-3.5" />
              </motion.button>
            </div>
          </div>

          <p className="mt-3 text-[10px] font-semibold tracking-wider text-muted-foreground uppercase">
            Detail Paket:
          </p>
          <p className="mt-1 text-xs leading-5 text-foreground">
            {v.packageDetail}
          </p>

          <div className="mt-3 rounded-2xl border border-border bg-surface p-3">
            <p className="text-[10px] font-semibold tracking-wider text-foreground uppercase">
              Catatan Tambahan:
            </p>
            <p className="mt-0.5 text-xs text-secondary-foreground">
              {v.notes}
            </p>
          </div>
        </div>

        <div className="mt-4 space-y-3 border-t border-divider pt-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="font-serif text-lg font-medium text-foreground tabular-nums-wedding">
              {formatRupiah(v.price)}
            </p>

            <motion.button
              type="button"
              onClick={() => onToggleBudget(v.id)}
              whileTap={{ scale: 0.96 }}
              transition={MOTION_TRANSITIONS.micro}
              className={`rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${v.inBudget
                ? "bg-status-ok-soft text-status-ok"
                : "bg-primary text-primary-foreground hover:bg-primary-hover"
                }`}
            >
              {v.inBudget ? "✓ Di Budgeting" : "+ Tambah ke Budgeting"}
            </motion.button>
          </div>

          <div className="flex w-full flex-nowrap items-center gap-1.5 overflow-x-auto whitespace-nowrap pb-1">
            <span className="text-[11px] text-secondary-foreground">
              Status:
            </span>

            {VENDOR_STATUS_PILLS.map((pill) => (
              <motion.button
                key={pill.status}
                type="button"
                onClick={() => onChangeStatus(v.id, pill.status)}
                whileTap={{ scale: 0.94 }}
                transition={MOTION_TRANSITIONS.micro}
                className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold transition-colors ${v.status === pill.status
                  ? pill.activeClass
                  : "bg-surface text-secondary-foreground ring-1 ring-border hover:bg-surface-muted"
                  }`}
              >
                {pill.status}
              </motion.button>
            ))}
          </div>
        </div>
      </motion.div>
    );
  };

  return (
    <AnimatePresence mode="wait" initial={false}>
      {detailOpen ? (
        <motion.div
          key={
            activeEditingVendor
              ? `vendor-form-${activeEditingVendor.id}`
              : `vendor-form-new-${selectedCategory ?? "root"}`
          }
          variants={pageVariants}
          initial="initial"
          animate="animate"
          exit="exit"
        >
          <VendorDetailForm
            categoryName={
              selectedCategory ??
              activeEditingVendor?.category ??
              categories[0] ??
              ""
            }
            categories={categories}
            allowCategorySelect={!selectedCategory && !activeEditingVendor}
            initialData={activeEditingVendor}
            onCancel={() => {
              setDetailModalOpen(false);
              setEditingVendor(null);
            }}
            onCreateCategory={onAddCategory}
            onSave={(item) => {
              if (activeEditingVendor) {
                onUpdateVendor(activeEditingVendor.id, item);
              } else {
                onAddVendor(item);
              }
              setDetailModalOpen(false);
              setEditingVendor(null);
            }}
          />
        </motion.div>
      ) : selectedCategory ? (
        <motion.div
          key={`vendor-cat-${selectedCategory}`}
          variants={pageVariants}
          initial="initial"
          animate="animate"
          exit="exit"
          className="space-y-5"
        >
          <SectionPanel className="!p-4 sm:!p-5">
            <div>
              <h2 className="font-serif text-xl font-medium text-foreground">
                {selectedCategory}
              </h2>
              <p className="mt-1 text-xs text-secondary-foreground">
                {catVendors.length} vendor dalam kategori ini
              </p>
            </div>
          </SectionPanel>

          <SectionPanel>
            {catVendors.length > 0 ? (
              <div className="relative grid gap-4 lg:grid-cols-2">
                <AnimatePresence mode="popLayout" initial={false}>
                  {catVendors.map((v) => renderVendorCard(v))}
                </AnimatePresence>
              </div>
            ) : (
              <div className="py-10 text-center">
                <p className="text-sm text-secondary-foreground">
                  Belum ada vendor
                  {activeStatusFilter !== "Semua"
                    ? ` berstatus ${activeStatusFilter}`
                    : ""}{" "}
                  di kategori {selectedCategory}. Gunakan tombol (+) untuk
                  menambahkan vendor baru.
                </p>
                {activeStatusFilter !== "Semua" && (
                  <button
                    type="button"
                    onClick={() => setStatusFilter("Semua")}
                    className="mt-3 rounded-full border border-border bg-surface-subtle px-4 py-1.5 text-xs font-semibold text-foreground transition hover:bg-surface-muted"
                  >
                    Tampilkan semua status
                  </button>
                )}
              </div>
            )}
          </SectionPanel>
        </motion.div>
      ) : (
        <motion.div
          key="vendor-level-1"
          variants={pageVariants}
          initial="initial"
          animate="animate"
          exit="exit"
          className="space-y-5"
        >
          <SectionPanel variant="warm">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-xs text-secondary-foreground">Progress Vendor</p>
                <p className="mt-1 font-serif text-3xl font-normal text-primary tabular-nums-wedding">
                  <AnimatedPercentage value={bookedPct} />
                </p>
              </div>

              <p className="text-xs font-medium text-secondary-foreground tabular-nums-wedding">
                {bookedCount} dari {totalCount} vendor sudah Booked
              </p>
            </div>

            <div className="mt-3">
              <ProgressTrack
                value={bookedPct}
                variant="solid"
                size="sm"
                className="!bg-border"
              />
            </div>
          </SectionPanel>

          <SectionPanel>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-serif text-lg font-medium text-foreground">
                  Daftar Vendor
                </h2>
                <p className="text-xs text-secondary-foreground">
                  {activeStatusFilter === "Semua"
                    ? `${categories.length} kolom kategori • ${totalCount} vendor terdaftar`
                    : `${filteredAllVendors.length} vendor berstatus ${activeStatusFilter}`}
                </p>
              </div>

              <div
                className="flex w-full flex-nowrap items-center gap-1.5 overflow-x-auto whitespace-nowrap pb-1"
                role="tablist"
                aria-label="Filter status vendor"
              >
                {VENDOR_FILTER_OPTIONS.map((opt) => {
                  const isActive = activeStatusFilter === opt.key;
                  const count =
                    opt.key === "Semua"
                      ? vendors.length
                      : vendors.filter((v) => v.status === opt.key).length;
                  return (
                    <button
                      key={opt.key}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setStatusFilter(opt.key)}
                      className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-medium transition ${isActive
                        ? "bg-primary text-primary-foreground"
                        : "border border-border bg-background text-secondary-foreground hover:border-accent-sage hover:text-foreground"
                        }`}
                    >
                      {opt.label} ({count})
                    </button>
                  );
                })}
              </div>
            </div>

            {activeStatusFilter !== "Semua" ? (
              <div className="mt-5">
                {filteredAllVendors.length > 0 ? (
                  <div className="relative grid gap-4 lg:grid-cols-2">
                    <AnimatePresence mode="popLayout" initial={false}>
                      {filteredAllVendors.map((v) => renderVendorCard(v, true))}
                    </AnimatePresence>
                  </div>
                ) : (
                  <div className="py-10 text-center">
                    <p className="text-sm text-secondary-foreground">
                      Belum ada vendor dengan status {activeStatusFilter}.
                    </p>
                    <button
                      type="button"
                      onClick={() => setStatusFilter("Semua")}
                      className="mt-3 rounded-full border border-border bg-surface-subtle px-4 py-1.5 text-xs font-semibold text-foreground transition hover:bg-surface-muted"
                    >
                      Lihat semua kategori
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="relative mt-5 grid w-full min-w-0 grid-cols-1 gap-3 md:grid-cols-2">
                <AnimatePresence mode="popLayout" initial={false}>
                  {categories.map((cat) => {
                    const catVendors = vendors.filter((v) => v.category === cat);
                    const isAllBooked =
                      catVendors.length > 0 &&
                      catVendors.every((v) => v.status === "Booked");
                    const isEditing = editingCategory === cat;

                    return (
                      <motion.div
                        key={cat}
                        layout="position"
                        variants={listItemVariants}
                        initial="initial"
                        animate="animate"
                        exit="exit"
                        transition={{ layout: MOTION_SPRINGS.snappy }}
                      >
                        {isEditing ? (
                          <form
                            onSubmit={(e) => handleRenameSubmit(e, cat)}
                            className="flex items-center gap-2 rounded-2xl border border-primary bg-surface-subtle p-4"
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
                            onClick={() => {
                              selectCategory(cat);
                              setDetailModalOpen(false);
                            }}
                            onKeyDown={(e) => {
                              if (e.key === "Enter" || e.key === " ") {
                                e.preventDefault();
                                selectCategory(cat);
                                setDetailModalOpen(false);
                              }
                            }}
                            whileHover={{
                              y: -2,
                              transition: MOTION_TRANSITIONS.micro,
                            }}
                            whileTap={{ scale: 0.99 }}
                            className={`flex w-full min-w-0 cursor-pointer flex-col items-start gap-3 rounded-2xl border border-border p-3 text-left transition-colors hover:border-accent-sage sm:p-4 ${isAllBooked
                              ? "bg-status-ok-soft/35"
                              : "bg-surface-subtle hover:bg-surface-muted/50"
                              }`}
                          >
                            <div className="min-w-0">
                              <h3
                                className={`truncate text-xs font-bold tracking-wide uppercase ${isAllBooked
                                  ? "text-muted-foreground line-through"
                                  : "text-foreground"
                                  }`}
                              >
                                {cat}
                              </h3>

                              <p className="mt-1 text-[11px] text-secondary-foreground">
                                {isAllBooked
                                  ? "Semua vendor telah Booked"
                                  : "Klik untuk lihat daftar & tambah detail"}
                              </p>
                            </div>

                            <div className="flex w-full min-w-0 flex-wrap items-center gap-1.5">
                              <StatusPill tone={isAllBooked ? "ok" : "warning"}>
                                {isAllBooked
                                  ? `✓ ${catVendors.length} vendor`
                                  : `${catVendors.length} vendor`}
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
                                aria-label={`Edit kolom ${cat}`}
                                title="Edit nama kolom"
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
                                  onDeleteCategory(cat);
                                }}
                                aria-label={`Hapus kolom ${cat}`}
                                title="Hapus kolom"
                                className="flex h-7 w-7 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-accent-rose-soft hover:text-accent-rose"
                              >
                                <TrashIcon className="h-3.5 w-3.5" />
                              </motion.button>

                              <span className="pl-0.5 text-xs text-secondary-foreground">
                                ›
                              </span>
                            </div>
                          </motion.div>
                        )}
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
              </div>
            )}
          </SectionPanel>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* ---------------- TAMU ---------------- */
type TamuViewProps = {
  guests: GuestItem[];
  onAddGuest: (guest: Omit<GuestItem, "id">) => void;
  onCycleRsvp: (id: string) => void;
  onDeleteGuest: (id: string) => void;
};

export function TamuView({
  guests,
  onAddGuest,
  onCycleRsvp,
  onDeleteGuest,
}: TamuViewProps) {

  const [filter, setFilter] = useState<string>("Semua");
  const [showGuestSearch, setShowGuestSearch] = useState(false);
  const [search, setSearch] = useState("");

  const [showAdd, setShowAdd] = useState(false);

  const [name, setName] = useState("");
  const [category, setCategory] = useState<GuestItem["category"]>("Tamu CPP");
  const [type, setType] = useState<GuestItem["type"]>("Regular");
  const [pax, setPax] = useState("2");

  const sumPax = (list: GuestItem[]) => list.reduce((s, g) => s + g.pax, 0);
  const regularPax = sumPax(guests.filter((g) => g.type === "Regular"));
  const vipPax = sumPax(guests.filter((g) => g.type === "VIP"));
  const cpwPax = sumPax(guests.filter((g) => g.category === "Tamu CPW"));
  const cppPax = sumPax(guests.filter((g) => g.category === "Tamu CPP"));
  const totalPax = sumPax(guests);

  const filtered = guests.filter((g) => {
    if (!g.name.toLowerCase().includes(search.toLowerCase())) return false;
    if (filter === "Semua") return true;
    if (filter === "Regular") return g.type === "Regular";
    if (filter === "VIP") return g.type === "VIP";
    if (filter === "Tamu CPP") return g.category === "Tamu CPP";
    if (filter === "Tamu CPW") return g.category === "Tamu CPW";
    return true;
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    onAddGuest({
      name: name.trim(),
      category,
      type,
      pax: Math.max(1, Number(pax) || 1),
      rsvp: "Menunggu",
    });

    setName("");
    setPax("2");
    setShowAdd(false);
  };

  return (
    <div className="space-y-5">
      {/* Top 5 Summary Cards */}
      <div className="grid w-full min-w-0 grid-cols-2 gap-2 sm:grid-cols-5 sm:gap-3">
        {[
          { label: "Tamu Regular", value: regularPax },
          { label: "Tamu VIP", value: vipPax },
          { label: "Tamu CPW", value: cpwPax },
          { label: "Tamu CPP", value: cppPax },
          { label: "Total Tamu", value: totalPax, total: true },
        ].map((card) => (
          <div
            key={card.label}
            className={`flex min-h-[76px] min-w-0 flex-col justify-center rounded-2xl border p-3 sm:min-h-[100px] sm:p-4 ${card.total
              ? "col-span-2 border-accent-sage bg-status-ok-soft sm:col-span-1"
              : "border-border bg-surface"
              }`}
          >
            <p className="text-xs font-semibold leading-tight text-secondary-foreground">
              {card.label}
            </p>

            <p className="mt-2 font-serif text-xl font-medium leading-none text-foreground tabular-nums-wedding sm:text-2xl">
              {card.value}
            </p>
          </div>
        ))}
      </div>

      {/* HEADER DAFTAR TAMU & FORM TAMBAH */}
      <div>
        <div className="space-y-3">
          {!showGuestSearch ? (
            <motion.div
              key="guest-header"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={MOTION_TRANSITIONS.micro}
              className="space-y-3"
            >
              {/* HEADER JUDUL + AKSI */}
              <div className="flex w-full min-w-0 items-center justify-between gap-2">
                <h2 className="shrink-0 font-serif text-lg font-medium text-foreground">
                  Daftar Tamu
                </h2>

                {/* PENCARIAN */}
                <div className="flex shrink-0 items-center gap-1.5">
                  <motion.button
                    type="button"
                    onClick={() => setShowGuestSearch(true)}
                    whileTap={{ scale: 0.92 }}
                    transition={MOTION_TRANSITIONS.micro}
                    aria-label="Cari tamu"
                    title="Cari tamu"
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-secondary-foreground transition hover:bg-surface-muted hover:text-foreground"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      className="h-5 w-5"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <circle cx="11" cy="11" r="8" />
                      <path d="m21 21-4.3-4.3" />
                    </svg>
                  </motion.button>
                </div>
              </div>

              {/* FILTER TAMU */}
              <div className="w-full min-w-0 pb-1">
                <div className="flex w-full min-w-0 flex-nowrap items-center gap-2 overflow-x-auto whitespace-nowrap pb-2">
                  {["Semua", "Regular", "VIP", "Tamu CPP", "Tamu CPW"].map((tab) => {
                    const isFilterActive = filter === tab;
                    return (
                      <motion.button
                        key={tab}
                        type="button"
                        onClick={() => setFilter(tab)}
                        whileTap={{ scale: 0.97 }}
                        transition={MOTION_TRANSITIONS.micro}
                        className={`relative shrink-0 whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${isFilterActive
                          ? "text-primary-foreground"
                          : "border border-border bg-surface text-secondary-foreground hover:border-accent-sage hover:text-foreground"
                          }`}
                      >
                        {isFilterActive && (
                          <motion.span
                            layoutId="tamu-filter-pill"
                            transition={MOTION_SPRINGS.snappy}
                            className="absolute inset-0 rounded-full bg-primary"
                            aria-hidden="true"
                          />
                        )}
                        <span className="relative z-10">
                          {tab === "Semua" ? "Semua Tamu" : tab}
                        </span>
                      </motion.button>
                    );
                  })}
                </div>
              </div>
            </motion.div>
          ) : (
            /* MODE PENCARIAN */
            <motion.div
              key="guest-search"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={MOTION_TRANSITIONS.micro}
              className="flex w-full min-w-0 items-center gap-2.5 rounded-full border border-primary/40 bg-surface px-4 py-2"
            >
              <svg
                viewBox="0 0 24 24"
                className="h-4 w-4 shrink-0 text-accent-sage"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="11" cy="11" r="8" />
                <path d="m21 21-4.3-4.3" />
              </svg>

              <input
                type="text"
                autoFocus
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari nama tamu..."
                className="w-full min-w-0 bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground"
              />

              <motion.button
                type="button"
                onClick={() => {
                  setSearch("");
                  setShowGuestSearch(false);
                }}
                whileTap={{ scale: 0.9 }}
                transition={MOTION_TRANSITIONS.micro}
                aria-label="Tutup pencarian"
                title="Tutup pencarian"
                className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs text-secondary-foreground transition hover:bg-surface-muted"
              >
                ✕
              </motion.button>
            </motion.div>
          )}
        </div>

        <AnimatedCollapse isOpen={showAdd}>
          <div className="pt-5">
            <form
              onSubmit={handleSubmit}
              className="grid gap-3 rounded-2xl border border-border bg-surface p-5 sm:grid-cols-12"
            >
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Nama tamu / keluarga"
                className="rounded-xl border border-border bg-surface-subtle px-3 py-2 text-xs text-foreground outline-none focus:border-primary sm:col-span-4"
              />

              <select
                value={category}
                onChange={(e) =>
                  setCategory(e.target.value as GuestItem["category"])
                }
                className="rounded-xl border border-border bg-surface-subtle px-3 py-2 text-xs text-foreground outline-none focus:border-primary sm:col-span-3"
              >
                <option value="Tamu CPP">Tamu CPP</option>
                <option value="Tamu CPW">Tamu CPW</option>
              </select>

              <select
                value={type}
                onChange={(e) => setType(e.target.value as GuestItem["type"])}
                className="rounded-xl border border-border bg-surface-subtle px-3 py-2 text-xs text-foreground outline-none focus:border-primary sm:col-span-2"
              >
                <option value="Regular">Regular</option>
                <option value="VIP">VIP</option>
                <option value="Keluarga">Keluarga</option>
              </select>

              <input
                type="number"
                min={1}
                value={pax}
                onChange={(e) => setPax(e.target.value)}
                placeholder="Pax"
                className="rounded-xl border border-border bg-surface-subtle px-3 py-2 text-xs text-foreground outline-none focus:border-primary sm:col-span-1"
              />

              <motion.button
                type="submit"
                whileTap={{ scale: 0.97 }}
                transition={MOTION_TRANSITIONS.micro}
                className="rounded-xl bg-primary py-2 text-xs font-semibold text-primary-foreground hover:bg-primary-hover sm:col-span-2"
              >
                Simpan
              </motion.button>
            </form>
          </div>
        </AnimatedCollapse>
      </div>

      {/* Guest Table */}
      <SectionPanel className="overflow-hidden !p-0">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="border-b border-border bg-surface-subtle text-[11px] font-semibold tracking-wider text-secondary-foreground uppercase">
              <tr>
                <th className="px-6 py-3.5">Nama Tamu / Keluarga</th>
                <th className="px-6 py-3.5">Kategori</th>
                <th className="px-6 py-3.5">Tipe Tamu</th>
                <th className="px-6 py-3.5">Pax</th>
                <th className="px-6 py-3.5">RSVP</th>
                <th className="px-6 py-3.5 text-right">Aksi</th>
              </tr>
            </thead>

            <AnimatePresence mode="wait" initial={false}>
              {filtered.length > 0 ? (
                <motion.tbody
                  key={`guest-rows-${filter}`}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1, transition: MOTION_TRANSITIONS.backdrop }}
                  exit={{ opacity: 0, transition: MOTION_TRANSITIONS.micro }}
                  className="divide-y divide-divider"
                >
                  <AnimatePresence initial={false}>
                    {filtered.map((g) => (
                      <motion.tr
                        key={g.id}
                        variants={fadeVariants}
                        initial="initial"
                        animate="animate"
                        exit="exit"
                        className="transition-colors hover:bg-surface-subtle/70"
                      >
                        <td className="min-w-[210px] px-6 py-3.5 font-medium text-foreground">
                          <div className="flex items-center gap-2.5">
                            <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-accent-gold bg-accent-gold-soft font-serif text-xs italic font-semibold text-[#5C4212] dark:text-[#F4E9D0]">
                              {g.name.charAt(0).toUpperCase()}
                            </span>
                            <span className="min-w-0 whitespace-normal break-words">
                              {g.name}
                            </span>
                          </div>
                        </td>

                        <td className="px-6 py-3.5 text-xs text-secondary-foreground">
                          {g.category}
                        </td>

                        <td className="px-6 py-3.5">
                          <StatusPill tone="muted">{g.type}</StatusPill>
                        </td>

                        <td className="px-6 py-3.5 font-semibold text-foreground tabular-nums-wedding">
                          {g.pax}
                        </td>

                        <td className="px-6 py-3.5">
                          <motion.button
                            type="button"
                            onClick={() => onCycleRsvp(g.id)}
                            whileTap={{ scale: 0.94 }}
                            transition={MOTION_TRANSITIONS.micro}
                            className={`rounded-full px-2.5 py-0.5 text-xs font-semibold transition-colors ${g.rsvp === "Hadir"
                              ? "bg-primary text-primary-foreground"
                              : g.rsvp === "Menunggu"
                                ? "bg-accent-gold-soft text-[#5C4212] dark:text-[#F4E9D0]"
                                : "bg-surface-muted text-secondary-foreground"
                              }`}
                          >
                            {g.rsvp}
                          </motion.button>
                        </td>

                        <td className="px-6 py-3.5 text-right">
                          <motion.button
                            type="button"
                            onClick={() => onDeleteGuest(g.id)}
                            whileTap={{ scale: 0.94 }}
                            transition={MOTION_TRANSITIONS.micro}
                            className="text-xs text-muted-foreground transition-colors hover:text-accent-rose"
                          >
                            Hapus
                          </motion.button>
                        </td>
                      </motion.tr>
                    ))}
                  </AnimatePresence>
                </motion.tbody>
              ) : (
                <motion.tbody
                  key="guest-empty"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1, transition: MOTION_TRANSITIONS.backdrop }}
                  exit={{ opacity: 0, transition: MOTION_TRANSITIONS.micro }}
                  className="divide-y divide-divider"
                >
                  <tr>
                    <td
                      colSpan={6}
                      className="px-6 py-8 text-center text-xs text-muted-foreground"
                    >
                      Tidak ada data tamu yang sesuai.
                    </td>
                  </tr>
                </motion.tbody>
              )}
            </AnimatePresence>
          </table>
        </div>
      </SectionPanel>
    </div>
  );
}

/* ---------------- PENGATURAN ---------------- */
type PengaturanViewProps = {
  coupleName: string;
  targetBudget: number;
  collectedFund: number;

  weddingDate: string;
  akadTime: string;
  receptionTime: string;
  venueName: string;
  venueAddress: string;

  onSaveSettings: (
    coupleName: string,
    targetBudget: number,
    collectedFund: number,
    weddingDate: string,
    akadTime: string,
    receptionTime: string,
    venueName: string,
    venueAddress: string
  ) => void;

  onResetDemo: () => void;
};


export function PengaturanView({
  coupleName,
  targetBudget,
  collectedFund,
  weddingDate,
  akadTime,
  receptionTime,
  venueName,
  venueAddress,
  onSaveSettings,
  onResetDemo,
}: PengaturanViewProps) {
  const { theme, setTheme, resolvedTheme } = useTheme();

  const [nameInput, setNameInput] = useState(coupleName);
  const [budgetInput, setBudgetInput] = useState(
    formatRupiah(targetBudget)
  );
  const [fundInput, setFundInput] = useState(
    formatRupiah(collectedFund)
  );

  const parseRupiah = (value: string) => {
    return Number(value.replace(/\D/g, "")) || 0;
  };

  const handleRupiahChange = (
    value: string,
    setter: (value: string) => void
  ) => {
    const numericValue = value.replace(/\D/g, "");

    if (!numericValue) {
      setter("");
      return;
    }

    setter(formatRupiah(Number(numericValue)));
  };
  const [dateInput, setDateInput] = useState(weddingDate);
  const [akadInput, setAkadInput] = useState(akadTime);
  const [receptionInput, setReceptionInput] = useState(receptionTime);
  const [venueInput, setVenueInput] = useState(venueName);
  const [addressInput, setAddressInput] = useState(venueAddress);

  const [saved, setSaved] = useState(false);
  const [showCalendar, setShowCalendar] = useState(false);
  const [notifySchedule, setNotifySchedule] = useState(true);
  const [notifyBudget, setNotifyBudget] = useState(true);
  const [exportStatus, setExportStatus] = useState<"idle" | "exported">("idle");
  const [confirmReset, setConfirmReset] = useState(false);
  const [showHelpGuide, setShowHelpGuide] = useState(false);
  const [contactCopied, setContactCopied] = useState(false);

  const [calendarMode, setCalendarMode] = useState<
    "days" | "months" | "years"
  >("days");

  const monthNames = [
    "Januari", "Februari", "Maret", "April",
    "Mei", "Juni", "Juli", "Agustus",
    "September", "Oktober", "November", "Desember",
  ];

  const today = new Date();

  const formatDateValue = (date: Date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
  };

  const selectedDate = dateInput
    ? new Date(`${dateInput}T00:00:00`)
    : null;

  const [calendarMonth, setCalendarMonth] = useState(() => {
    const initialDate = weddingDate
      ? new Date(`${weddingDate}T00:00:00`)
      : new Date();

    return new Date(
      initialDate.getFullYear(),
      initialDate.getMonth(),
      1
    );
  });

  const firstDay = new Date(
    calendarMonth.getFullYear(),
    calendarMonth.getMonth(),
    1
  ).getDay();

  const daysInMonth = new Date(
    calendarMonth.getFullYear(),
    calendarMonth.getMonth() + 1,
    0
  ).getDate();

  const selectWeddingDate = (day: number) => {
    const date = new Date(
      calendarMonth.getFullYear(),
      calendarMonth.getMonth(),
      day
    );

    setDateInput(formatDateValue(date));
    setShowCalendar(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    onSaveSettings(
      nameInput.trim() || "Adam & Hawa",
      parseRupiah(budgetInput),
      parseRupiah(fundInput),
      dateInput,
      akadInput,
      receptionInput,
      (venueInput ?? "").trim(),
      (addressInput ?? "").trim()
    );

    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  const handleExportData = () => {
    try {
      const rawState = window.localStorage.getItem("wedding-planner-state-v1");
      const payload = {
        exportedAt: new Date().toISOString(),
        theme,
        data: rawState ? JSON.parse(rawState) : null,
      };
      const blob = new Blob([JSON.stringify(payload, null, 2)], {
        type: "application/json",
      });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = `wedding-planner-backup-${formatDateValue(new Date())}.json`;
      document.body.appendChild(anchor);
      anchor.click();
      document.body.removeChild(anchor);
      URL.revokeObjectURL(url);
      setExportStatus("exported");
      setTimeout(() => setExportStatus("idle"), 2500);
    } catch {
      // Abaikan jika unduhan atau storage diblokir lingkungan
    }
  };

  const handleCopyContact = async () => {
    const email = "support@kliniktools.id";
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(email);
      }
    } catch {
      // Fallback tetap tampilkan feedback visual
    }
    setContactCopied(true);
    setTimeout(() => setContactCopied(false), 2500);
  };

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      {/* 1. Header Pengaturan */}
      <PageHeader
        title="Pengaturan"
        subtitle="Kelola profil pasangan, tampilan aplikasi, notifikasi, dan data pernikahan"
      />

      {/* 2. Profil Pasangan & Informasi Pernikahan */}
      <SectionPanel className="!p-4 sm:!p-5">
        <div className="flex items-start gap-3">
          <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-surface-muted text-primary">
            <HeartIcon className="h-4 w-4" strokeWidth={1.8} />
          </span>
          <div className="min-w-0 flex-1">
            <h2 className="font-serif text-lg font-medium text-foreground">
              Profil Pasangan &amp; Pernikahan
            </h2>
            <p className="mt-0.5 text-xs text-secondary-foreground">
              Perubahan di sini akan langsung memperbarui ringkasan dan countdown di Beranda.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div className="space-y-3 border-t border-divider pt-4">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-foreground">
                Nama Pasangan
              </label>

              <input
                type="text"
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                placeholder="Contoh: Adam & Hawa"
                className="w-full rounded-xl border border-border bg-surface-subtle px-3.5 py-2.5 text-sm text-foreground outline-none focus:border-primary"
              />
            </div>

            {/* Tanggal Pernikahan */}
            <div className="relative">
              <label className="mb-1.5 block text-xs font-medium text-foreground">
                Tanggal Pernikahan
              </label>

              <button
                type="button"
                onClick={() => {
                  if (!showCalendar && dateInput) {
                    const date = new Date(`${dateInput}T00:00:00`);

                    setCalendarMonth(
                      new Date(date.getFullYear(), date.getMonth(), 1)
                    );
                  }

                  setShowCalendar((prev) => !prev);
                }}
                className="flex w-full items-center justify-between gap-2 rounded-xl border border-border bg-surface-subtle px-3.5 py-2.5 text-left text-sm transition hover:border-accent-sage"
              >
                <span className={`min-w-0 flex-1 break-words ${dateInput ? "text-foreground" : "text-muted-foreground"}`}>
                  {selectedDate
                    ? selectedDate.toLocaleDateString("id-ID", {
                      weekday: "long",
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                    })
                    : "Pilih tanggal pernikahan"}
                </span>

                <CalendarDays className="h-4 w-4 shrink-0 text-accent-sage" strokeWidth={1.8} />
              </button>

              {showCalendar && (
                <div className="absolute left-0 top-full z-50 mt-2 w-full max-w-[340px] rounded-2xl border border-border bg-surface p-4 shadow-xl">
                  {/* HEADER KALENDER */}
                  <div className="mb-4 flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => {
                        if (calendarMode === "days") {
                          setCalendarMonth(
                            new Date(
                              calendarMonth.getFullYear(),
                              calendarMonth.getMonth() - 1,
                              1
                            )
                          );
                        } else if (calendarMode === "months") {
                          setCalendarMonth(
                            new Date(calendarMonth.getFullYear() - 1, 0, 1)
                          );
                        } else {
                          setCalendarMonth(
                            new Date(calendarMonth.getFullYear() - 12, 0, 1)
                          );
                        }
                      }}
                      className="flex h-8 w-8 items-center justify-center rounded-lg text-lg text-foreground hover:bg-surface-muted"
                    >
                      ‹
                    </button>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() =>
                          setCalendarMode(
                            calendarMode === "months" ? "days" : "months"
                          )
                        }
                        className="rounded-lg px-2 py-1 text-sm font-bold text-foreground hover:bg-surface-muted"
                      >
                        {monthNames[calendarMonth.getMonth()]}
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          setCalendarMode(
                            calendarMode === "years" ? "days" : "years"
                          )
                        }
                        className="rounded-lg px-2 py-1 text-sm font-bold text-foreground hover:bg-surface-muted"
                      >
                        {calendarMonth.getFullYear()}
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        if (calendarMode === "days") {
                          setCalendarMonth(
                            new Date(
                              calendarMonth.getFullYear(),
                              calendarMonth.getMonth() + 1,
                              1
                            )
                          );
                        } else if (calendarMode === "months") {
                          setCalendarMonth(
                            new Date(calendarMonth.getFullYear() + 1, 0, 1)
                          );
                        } else {
                          setCalendarMonth(
                            new Date(calendarMonth.getFullYear() + 12, 0, 1)
                          );
                        }
                      }}
                      className="flex h-8 w-8 items-center justify-center rounded-lg text-lg text-foreground hover:bg-surface-muted"
                    >
                      ›
                    </button>
                  </div>

                  {/* PILIH BULAN */}
                  {calendarMode === "months" && (
                    <div className="grid grid-cols-3 gap-2">
                      {monthNames.map((month, index) => (
                        <button
                          key={month}
                          type="button"
                          onClick={() => {
                            setCalendarMonth(
                              new Date(calendarMonth.getFullYear(), index, 1)
                            );
                            setCalendarMode("days");
                          }}
                          className={`rounded-xl px-2 py-3 text-xs font-medium transition ${calendarMonth.getMonth() === index
                            ? "bg-primary text-primary-foreground"
                            : "text-foreground hover:bg-surface-muted"
                            }`}
                        >
                          {month}
                        </button>
                      ))}
                    </div>
                  )}

                  {/* PILIH TAHUN */}
                  {calendarMode === "years" && (
                    <div className="grid max-h-56 grid-cols-3 gap-2 overflow-y-auto">
                      {Array.from({ length: 101 }, (_, index) => {
                        const year = today.getFullYear() - 50 + index;

                        return (
                          <button
                            key={year}
                            type="button"
                            onClick={() => {
                              setCalendarMonth(
                                new Date(year, calendarMonth.getMonth(), 1)
                              );
                              setCalendarMode("days");
                            }}
                            className={`rounded-xl px-2 py-3 text-xs font-medium transition ${calendarMonth.getFullYear() === year
                              ? "bg-primary text-primary-foreground"
                              : "text-foreground hover:bg-surface-muted"
                              }`}
                          >
                            {year}
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {/* PILIH TANGGAL */}
                  {calendarMode === "days" && (
                    <>
                      <div className="mb-2 grid grid-cols-7 text-center">
                        {["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"].map(
                          (day) => (
                            <div
                              key={day}
                              className="py-2 text-[10px] font-semibold text-muted-foreground"
                            >
                              {day}
                            </div>
                          )
                        )}
                      </div>

                      <div className="grid grid-cols-7 gap-y-1">
                        {Array.from({ length: firstDay }).map((_, index) => (
                          <div key={`empty-${index}`} />
                        ))}

                        {Array.from({ length: daysInMonth }, (_, index) => {
                          const day = index + 1;

                          const currentDate = new Date(
                            calendarMonth.getFullYear(),
                            calendarMonth.getMonth(),
                            day
                          );

                          const isSelected =
                            dateInput === formatDateValue(currentDate);

                          const isToday =
                            formatDateValue(currentDate) === formatDateValue(today);

                          return (
                            <button
                              key={day}
                              type="button"
                              onClick={() => selectWeddingDate(day)}
                              className={`mx-auto flex h-9 w-9 items-center justify-center rounded-xl text-xs font-medium transition ${isSelected
                                ? "bg-primary text-primary-foreground shadow-sm"
                                : isToday
                                  ? "border border-accent-sage text-primary"
                                  : "text-foreground hover:bg-surface-muted"
                                }`}
                            >
                              {day}
                            </button>
                          );
                        })}
                      </div>
                    </>
                  )}

                  {/* FOOTER */}
                  <div className="mt-4 flex items-center justify-between border-t border-divider pt-3">
                    <button
                      type="button"
                      onClick={() => {
                        setCalendarMonth(
                          new Date(today.getFullYear(), today.getMonth(), 1)
                        );

                        setDateInput(formatDateValue(today));
                        setShowCalendar(false);
                      }}
                      className="text-xs font-semibold text-secondary-foreground hover:text-foreground"
                    >
                      Hari Ini
                    </button>

                    <button
                      type="button"
                      onClick={() => setShowCalendar(false)}
                      className="text-xs font-semibold text-primary"
                    >
                      Tutup
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* WAKTU AKAD & RESEPSI */}
            <div className="grid w-full min-w-0 grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="min-w-0">
                <label className="mb-1.5 block text-xs font-medium text-foreground">
                  Waktu Akad
                </label>

                <input
                  type="time"
                  value={akadInput}
                  onChange={(e) => setAkadInput(e.target.value)}
                  className="block w-full min-w-0 max-w-full box-border rounded-xl border border-border bg-surface-subtle px-3 py-2.5 text-sm text-foreground outline-none focus:border-primary"
                />
              </div>

              <div className="min-w-0">
                <label className="mb-1.5 block text-xs font-medium text-foreground">
                  Waktu Resepsi
                </label>

                <input
                  type="time"
                  value={receptionInput}
                  onChange={(e) => setReceptionInput(e.target.value)}
                  className="block w-full min-w-0 max-w-full box-border rounded-xl border border-border bg-surface-subtle px-3 py-2.5 text-sm text-foreground outline-none focus:border-primary"
                />
              </div>
            </div>

            {/* VENUE */}
            <div>
              <label className="mb-1.5 block text-xs font-medium text-foreground">
                Nama Tempat / Venue
              </label>

              <input
                type="text"
                value={venueInput}
                onChange={(e) => setVenueInput(e.target.value)}
                placeholder="Contoh: Gedung Serbaguna"
                className="w-full rounded-xl border border-border bg-surface-subtle px-3.5 py-2.5 text-sm text-foreground outline-none placeholder:text-muted-foreground focus:border-primary"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-foreground">
                Alamat Lengkap Venue
              </label>

              <textarea
                value={addressInput}
                onChange={(e) => setAddressInput(e.target.value)}
                rows={2}
                placeholder="Masukkan alamat lengkap lokasi pernikahan..."
                className="w-full resize-none rounded-xl border border-border bg-surface-subtle px-3.5 py-2.5 text-sm text-foreground outline-none placeholder:text-muted-foreground focus:border-primary"
              />
            </div>
          </div>

          <div className="space-y-3 border-t border-divider pt-4">
            <h3 className="text-xs font-semibold uppercase tracking-wide text-secondary-foreground">
              Target &amp; Anggaran
            </h3>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="min-w-0">
                <label className="mb-1.5 block text-xs font-medium text-foreground">
                  Target Anggaran (Rp)
                </label>

                <input
                  type="text"
                  inputMode="numeric"
                  value={budgetInput}
                  onChange={(e) =>
                    handleRupiahChange(e.target.value, setBudgetInput)
                  }
                  placeholder="Rp0"
                  className="w-full rounded-xl border border-border bg-surface-subtle px-3.5 py-2.5 text-sm text-foreground outline-none focus:border-primary tabular-nums-wedding"
                />
              </div>

              <div className="min-w-0">
                <label className="mb-1.5 block text-xs font-medium text-foreground">
                  Dana Terkumpul (Rp)
                </label>

                <input
                  type="text"
                  inputMode="numeric"
                  value={fundInput}
                  onChange={(e) =>
                    handleRupiahChange(e.target.value, setFundInput)
                  }
                  placeholder="Rp0"
                  className="w-full rounded-xl border border-border bg-surface-subtle px-3.5 py-2.5 text-sm text-foreground outline-none focus:border-primary tabular-nums-wedding"
                />
              </div>
            </div>

            <p className="text-xs text-secondary-foreground">
              Countdown menuju hari pernikahan dihitung otomatis dari tanggal yang dipilih.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 border-t border-divider pt-4">
            <motion.button
              type="submit"
              whileTap={{ scale: 0.97 }}
              transition={MOTION_TRANSITIONS.micro}
              className="rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition hover:bg-primary-hover"
            >
              Simpan Pengaturan
            </motion.button>

            {saved && (
              <StatusPill tone="ok">✓ Tersimpan</StatusPill>
            )}
          </div>
        </form>
      </SectionPanel>

      {/* 3. Tampilan / Theme Selector (Light Mode & Dark Mode saja, 2 kolom sejajar) */}
      <SectionPanel className="!p-4 sm:!p-5" ariaLabel="Pengaturan tampilan aplikasi">
        <div className="flex items-start gap-3">
          <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-surface-muted text-primary">
            <Palette className="h-4 w-4" strokeWidth={1.8} />
          </span>
          <div className="min-w-0 flex-1">
            <h2 className="font-serif text-lg font-medium text-foreground">
              Tampilan
            </h2>
            <p className="mt-0.5 text-xs text-secondary-foreground">
              Pilih mode warna yang paling nyaman untuk digunakan.
            </p>
          </div>
        </div>

        <div
          role="radiogroup"
          aria-label="Mode Tampilan"
          className="mt-3.5 grid grid-cols-2 gap-2.5 sm:gap-3"
        >
          {(
            [
              {
                value: "light" as const,
                label: "Light Mode",
                description: "Tema terang & segar",
                Icon: Sun,
              },
              {
                value: "dark" as const,
                label: "Dark Mode",
                description: "Tema gelap nyaman di mata",
                Icon: Moon,
              },
            ] as const
          ).map(({ value, label, description, Icon }) => {
            const isActive = theme === value;

            return (
              <motion.button
                key={value}
                type="button"
                role="radio"
                aria-checked={isActive}
                onClick={() => setTheme(value)}
                whileTap={{ scale: 0.98 }}
                transition={MOTION_TRANSITIONS.micro}
                className={`relative flex h-full min-w-0 flex-col justify-between overflow-hidden rounded-2xl border p-3 text-left transition-colors sm:p-4 ${isActive
                  ? "border-primary bg-surface-muted/80"
                  : "border-border bg-surface hover:border-accent-sage"
                  }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="pengaturan-theme-highlight"
                    transition={MOTION_SPRINGS.snappy}
                    className="pointer-events-none absolute inset-0 rounded-2xl ring-1 ring-inset ring-primary/40"
                    aria-hidden="true"
                  />
                )}

                <div className="relative z-10 flex w-full items-center justify-between gap-2">
                  <span
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl transition-colors ${isActive
                      ? "bg-primary text-primary-foreground"
                      : "bg-surface-muted text-secondary-foreground"
                      }`}
                  >
                    <Icon className="h-4 w-4" strokeWidth={1.8} />
                  </span>

                  <span
                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-all ${isActive
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-transparent text-transparent"
                      }`}
                    aria-hidden="true"
                  >
                    <Check className="h-3 w-3" strokeWidth={2.5} />
                  </span>
                </div>

                <div className="relative z-10 mt-3 min-w-0">
                  <p className="text-xs font-semibold text-foreground sm:text-sm">
                    {label}
                  </p>
                  <p className="mt-0.5 text-[11px] leading-snug text-secondary-foreground">
                    {description}
                  </p>
                </div>
              </motion.button>
            );
          })}
        </div>

        <p className="mt-3 text-xs text-secondary-foreground">
          Tema aktif:{" "}
          <span className="font-semibold text-foreground">
            {resolvedTheme === "dark" ? "Dark Mode" : "Light Mode"}
          </span>
        </p>
      </SectionPanel>

      {/* 4. Notifikasi */}
      <SectionPanel className="!p-4 sm:!p-5" ariaLabel="Pengaturan notifikasi">
        <div className="flex items-start gap-3 pb-3">
          <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-surface-muted text-primary">
            <Bell className="h-4 w-4" strokeWidth={1.8} />
          </span>
          <div className="min-w-0 flex-1">
            <h2 className="font-serif text-lg font-medium text-foreground">
              Notifikasi
            </h2>
            <p className="mt-0.5 text-xs text-secondary-foreground">
              Atur ringkasan pengingat persiapan langsung di dalam aplikasi.
            </p>
          </div>
        </div>

        <div className="divide-y divide-divider border-t border-divider">
          <div className="flex items-center justify-between gap-3 py-3">
            <div className="flex min-w-0 flex-1 items-start gap-3">
              <Bell className="mt-0.5 h-4 w-4 shrink-0 text-secondary-foreground" strokeWidth={1.75} />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium text-foreground">
                  Pengingat Jadwal &amp; Tugas
                </p>
                <p className="text-xs leading-relaxed text-secondary-foreground">
                  Tampilkan sorotan agenda terdekat dan tugas prioritas di Beranda.
                </p>
              </div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={notifySchedule}
              aria-label="Aktifkan pengingat jadwal dan tugas"
              onClick={() => setNotifySchedule((prev) => !prev)}
              className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full p-0.5 transition-colors ${notifySchedule ? "bg-primary" : "bg-border"
                }`}
            >
              <span
                className={`inline-block h-5 w-5 rounded-full bg-surface shadow-sm transition-transform ${notifySchedule ? "translate-x-5" : "translate-x-0"
                  }`}
              />
            </button>
          </div>

          <div className="flex items-center justify-between gap-3 pt-3">
            <div className="flex min-w-0 flex-1 items-start gap-3">
              <Bell className="mt-0.5 h-4 w-4 shrink-0 text-secondary-foreground" strokeWidth={1.75} />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium text-foreground">
                  Pengingat Pembayaran &amp; Tabungan
                </p>
                <p className="text-xs leading-relaxed text-secondary-foreground">
                  Pantau target setoran mingguan serta pos anggaran yang belum lunas.
                </p>
              </div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={notifyBudget}
              aria-label="Aktifkan pengingat pembayaran dan tabungan"
              onClick={() => setNotifyBudget((prev) => !prev)}
              className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full p-0.5 transition-colors ${notifyBudget ? "bg-primary" : "bg-border"
                }`}
            >
              <span
                className={`inline-block h-5 w-5 rounded-full bg-surface shadow-sm transition-transform ${notifyBudget ? "translate-x-5" : "translate-x-0"
                  }`}
              />
            </button>
          </div>
        </div>
      </SectionPanel>

      {/* 5. Data & Penyimpanan */}
      <SectionPanel className="!p-4 sm:!p-5" ariaLabel="Data dan penyimpanan">
        <div className="flex items-start gap-3 pb-3">
          <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-surface-muted text-primary">
            <Database className="h-4 w-4" strokeWidth={1.8} />
          </span>
          <div className="min-w-0 flex-1">
            <h2 className="font-serif text-lg font-medium text-foreground">
              Data &amp; Penyimpanan
            </h2>
            <p className="mt-0.5 text-xs text-secondary-foreground">
              Seluruh catatan rencana pernikahan tersimpan aman di perangkat Anda.
            </p>
          </div>
        </div>

        <div className="divide-y divide-divider border-t border-divider">
          <div className="flex flex-wrap items-center justify-between gap-3 py-3">
            <div className="flex min-w-0 flex-1 items-start gap-3">
              <Database className="mt-0.5 h-4 w-4 shrink-0 text-secondary-foreground" strokeWidth={1.75} />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium text-foreground">
                  Penyimpanan Lokal
                </p>
                <p className="text-xs leading-relaxed text-secondary-foreground">
                  Data tersinkron otomatis ke penyimpanan browser tanpa memerlukan akun.
                </p>
              </div>
            </div>
            <StatusPill tone="ok">Aktif</StatusPill>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 py-3">
            <div className="flex min-w-0 flex-1 items-start gap-3">
              <Download className="mt-0.5 h-4 w-4 shrink-0 text-secondary-foreground" strokeWidth={1.75} />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium text-foreground">
                  Ekspor Data
                </p>
                <p className="text-xs leading-relaxed text-secondary-foreground">
                  Unduh salinan cadangan data rencana pernikahan dalam format JSON.
                </p>
              </div>
            </div>
            <motion.button
              type="button"
              onClick={handleExportData}
              whileTap={{ scale: 0.97 }}
              transition={MOTION_TRANSITIONS.micro}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-border bg-surface-subtle px-3.5 py-2 text-xs font-semibold text-foreground transition hover:border-accent-sage hover:bg-surface-muted"
            >
              <Download className="h-3.5 w-3.5" strokeWidth={1.8} />
              <span>{exportStatus === "exported" ? "Terunduh" : "Ekspor"}</span>
            </motion.button>
          </div>

          <div className="space-y-2.5 pt-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex min-w-0 flex-1 items-start gap-3">
                <TrashIcon className="mt-0.5 h-4 w-4 shrink-0 text-accent-rose" strokeWidth={1.75} />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-foreground">
                    Hapus Data
                  </p>
                  <p className="text-xs leading-relaxed text-secondary-foreground">
                    Kembalikan seluruh data aplikasi ke kondisi contoh awal.
                  </p>
                </div>
              </div>

              {!confirmReset && (
                <motion.button
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  whileTap={{ scale: 0.97 }}
                  transition={MOTION_TRANSITIONS.micro}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-accent-rose/30 bg-accent-rose-soft/60 px-3.5 py-2 text-xs font-semibold text-accent-rose transition hover:bg-accent-rose-soft"
                >
                  <TrashIcon className="h-3.5 w-3.5" strokeWidth={1.8} />
                  <span>Reset Data</span>
                </motion.button>
              )}
            </div>

            <AnimatedCollapse isOpen={confirmReset}>
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-accent-rose/30 bg-accent-rose-soft/40 px-3.5 py-2.5">
                <p className="min-w-0 flex-1 text-xs font-medium text-foreground">
                  Yakin ingin mengembalikan semua data ke data awal?
                </p>
                <div className="flex shrink-0 items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className="rounded-lg border border-border bg-surface px-3 py-1.5 text-xs font-semibold text-secondary-foreground transition hover:bg-surface-muted"
                  >
                    Batal
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onResetDemo();
                      setConfirmReset(false);
                    }}
                    className="rounded-lg bg-accent-rose px-3 py-1.5 text-xs font-semibold text-white transition hover:opacity-90"
                  >
                    Ya, Reset
                  </button>
                </div>
              </div>
            </AnimatedCollapse>
          </div>
        </div>
      </SectionPanel>

      {/* 6. Tentang Aplikasi */}
      <SectionPanel className="!p-4 sm:!p-5" ariaLabel="Tentang aplikasi">
        <div className="flex items-start gap-3 pb-3">
          <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-surface-muted text-primary">
            <Info className="h-4 w-4" strokeWidth={1.8} />
          </span>
          <div className="min-w-0 flex-1">
            <h2 className="font-serif text-lg font-medium text-foreground">
              Tentang Aplikasi
            </h2>
            <p className="mt-0.5 text-xs text-secondary-foreground">
              Wedding Planner membantu Anda merencanakan persiapan pernikahan bersama pasangan dengan tenang dan terstruktur.
            </p>
          </div>
        </div>

        <div className="divide-y divide-divider border-t border-divider">
          <div className="flex items-center justify-between gap-3 py-3">
            <div className="flex min-w-0 flex-1 items-center gap-3">
              <BadgeCheck className="h-4 w-4 shrink-0 text-primary" strokeWidth={1.8} />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium text-foreground">
                  Versi Aplikasi
                </p>
                <p className="text-xs text-secondary-foreground">
                  Wedding Planner by KlinikTools
                </p>
              </div>
            </div>
            <StatusPill tone="muted">v0.1.0</StatusPill>
          </div>

          <div className="pt-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex min-w-0 flex-1 items-start gap-3">
                <BookOpen className="mt-0.5 h-4 w-4 shrink-0 text-secondary-foreground" strokeWidth={1.75} />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-foreground">
                    Bantuan &amp; Panduan Singkat
                  </p>
                  <p className="text-xs text-secondary-foreground">
                    Tips menggunakan tombol (+) cepat, kategori tugas, dan sinkronisasi anggaran.
                  </p>
                </div>
              </div>
              <button
                type="button"
                aria-expanded={showHelpGuide}
                onClick={() => setShowHelpGuide((prev) => !prev)}
                className="shrink-0 rounded-full border border-border bg-surface-subtle px-3.5 py-1.5 text-xs font-semibold text-foreground transition hover:border-accent-sage hover:bg-surface-muted"
              >
                {showHelpGuide ? "Tutup" : "Lihat Panduan"}
              </button>
            </div>

            <AnimatedCollapse isOpen={showHelpGuide}>
              <ul className="mt-3 space-y-1.5 rounded-xl border border-border bg-surface-subtle p-3.5 text-xs leading-relaxed text-secondary-foreground">
                <li>
                  • Gunakan tombol <strong className="text-foreground">(+)</strong> di bilah navigasi untuk menambah data sesuai halaman yang aktif.
                </li>
                <li>
                  • Rekap item <strong className="text-foreground">Seserahan</strong> terhubung otomatis ke estimasi Budget Plan A.
                </li>
                <li>
                  • Catat transaksi di <strong className="text-foreground">Anggaran → Pembayaran</strong> agar realisasi vendor dan seserahan terhitung akurat.
                </li>
              </ul>
            </AnimatedCollapse>
          </div>
        </div>
      </SectionPanel>

      {/* 7. Hubungi Kami */}
      <SectionPanel className="!p-4 sm:!p-5" ariaLabel="Hubungi kami">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex min-w-0 flex-1 items-start gap-3">
            <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-surface-muted text-primary">
              <MessageCircle className="h-4 w-4" strokeWidth={1.8} />
            </span>
            <div className="min-w-0 flex-1">
              <h2 className="font-serif text-lg font-medium text-foreground">
                Hubungi Kami
              </h2>
              <p className="mt-0.5 text-xs leading-relaxed text-secondary-foreground">
                Punya masukan atau kendala? Hubungi tim KlinikTools di{" "}
                <span className="font-medium text-foreground">
                  support@kliniktools.id
                </span>
              </p>
            </div>
          </div>

          <motion.button
            type="button"
            onClick={handleCopyContact}
            whileTap={{ scale: 0.97 }}
            transition={MOTION_TRANSITIONS.micro}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-border bg-surface-subtle px-4 py-2 text-xs font-semibold text-foreground transition hover:border-accent-sage hover:bg-surface-muted"
          >
            <MessageCircle className="h-3.5 w-3.5" strokeWidth={1.8} />
            <span>{contactCopied ? "Email Disalin" : "Salin Email"}</span>
          </motion.button>
        </div>
      </SectionPanel>
    </div>
  );
}
