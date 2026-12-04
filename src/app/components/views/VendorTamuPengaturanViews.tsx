
"use client";
import { CalendarDays } from "lucide-react";
import { useState } from "react";
import {
  GuestItem,
  VendorItem,
  VendorStatus,
  formatRupiah,
} from "../../data/planner";
import {
  CalendarIcon,
  EditIcon,
  HeartIcon,
  TrashIcon,
} from "../IosIcons";
import {
  AnimatedCollapse,
  AnimatedPercentage,
  AnimatedProgressBar,
  AnimatePresence,
  MOTION_SPRINGS,
  MOTION_TRANSITIONS,
  fadeVariants,
  listItemVariants,
  motion,
  pageVariants,
} from "../motion";
import VendorDetailForm from "./VendorDetailForm";

const VENDOR_STATUS_PILLS: {
  status: VendorStatus;
  activeClass: string;
}[] = [
  { status: "Pending", activeClass: "bg-[#E8EFE6] text-[#556B5C]" },
  { status: "Survey", activeClass: "bg-amber-50 text-amber-700" },
  { status: "Booked", activeClass: "bg-[#0F3D2E] text-[#FAF9F6]" },
];

/* ---------------- VENDOR ---------------- */
type VendorViewProps = {
  categories: string[];
  vendors: VendorItem[];
  onAddCategory: (name: string) => void;
  onRenameCategory: (oldName: string, newName: string) => void;
  onDeleteCategory: (name: string) => void;
  onAddVendor: (vendor: Omit<VendorItem, "id">) => void;
  onUpdateVendor: (id: string, vendor: Omit<VendorItem, "id">) => void;
  onChangeStatus: (id: string, status: VendorStatus) => void;
  onToggleBudget: (id: string) => void;
  onToggleFavorite: (id: string) => void;
  onDeleteVendor: (id: string) => void;
};

export function VendorView({
  categories,
  vendors,
  onAddCategory,
  onRenameCategory,
  onDeleteCategory,
  onAddVendor,
  onUpdateVendor,
  onChangeStatus,
  onToggleBudget,
  onToggleFavorite,
  onDeleteVendor,
}: VendorViewProps) {
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [showDetailForm, setShowDetailForm] = useState(false);
  const [editingVendor, setEditingVendor] = useState<VendorItem | null>(null);

  const [showAddCategory, setShowAddCategory] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState("");
  const [editingCategory, setEditingCategory] = useState<string | null>(null);
  const [editingCategoryInput, setEditingCategoryInput] = useState("");

  const bookedCount = vendors.filter((v) => v.status === "Booked").length;
  const totalCount = vendors.length;
  const bookedPct =
    totalCount > 0 ? Math.round((bookedCount / totalCount) * 100) : 0;

  const handleAddCategorySubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const trimmed = newCategoryName.trim();
    if (!trimmed) return;

    onAddCategory(trimmed);
    setNewCategoryName("");
    setShowAddCategory(false);
  };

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
    ? vendors.filter((v) => v.category === selectedCategory)
    : [];

  return (
    <AnimatePresence mode="wait" initial={false}>
      {selectedCategory && (showDetailForm || editingVendor) ? (
        <motion.div
          key={
            editingVendor
              ? `vendor-form-${editingVendor.id}`
              : `vendor-form-new-${selectedCategory}`
          }
          variants={pageVariants}
          initial="initial"
          animate="animate"
          exit="exit"
        >
          <VendorDetailForm
            categoryName={selectedCategory}
            initialData={editingVendor}
            onCancel={() => {
              setShowDetailForm(false);
              setEditingVendor(null);
            }}
            onSave={(item) => {
              if (editingVendor) {
                onUpdateVendor(editingVendor.id, item);
              } else {
                onAddVendor(item);
              }
              setShowDetailForm(false);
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
          className="space-y-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-[#DCE6DA] bg-white p-6 shadow-xs">
            <div>
              <motion.button
                type="button"
                onClick={() => setSelectedCategory(null)}
                whileTap={{ scale: 0.97 }}
                transition={MOTION_TRANSITIONS.micro}
                className="mb-2 inline-flex items-center gap-1 text-xs font-semibold text-[#6B8F71] transition hover:text-[#0F3D2E]"
              >
                ‹ Kembali ke Daftar Vendor
              </motion.button>
              <h2 className="text-xl font-bold text-[#0F3D2E]">
                {selectedCategory}
              </h2>
              <p className="mt-1 text-xs text-[#556B5C]">
                {catVendors.length} vendor dalam kategori ini
              </p>
            </div>

            <motion.button
              type="button"
              onClick={() => setShowDetailForm(true)}
              whileTap={{ scale: 0.97 }}
              transition={MOTION_TRANSITIONS.micro}
              className="rounded-xl bg-[#0F3D2E] px-4 py-2.5 text-xs font-semibold text-[#FAF9F6] transition hover:bg-[#184F3C]"
            >
              + Detail
            </motion.button>
          </div>

          <div className="rounded-3xl border border-[#DCE6DA] bg-white p-6 shadow-xs">
            {catVendors.length > 0 ? (
              <div className="relative grid gap-5 lg:grid-cols-2">
                <AnimatePresence mode="popLayout" initial={false}>
                  {catVendors.map((v) => {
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
                        className="flex flex-col justify-between rounded-3xl border border-[#DCE6DA] bg-[#FAF9F6] p-5"
                      >
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-2">
                                <h3
                                  className={`text-base font-bold transition-colors ${
                                    isBooked
                                      ? "text-[#6B8F71] line-through"
                                      : "text-[#0F3D2E]"
                                  }`}
                                >
                                  {v.name}
                                </h3>

                                {v.inBudget && (
                                  <span className="rounded-full bg-[#E8EFE6] px-2.5 py-0.5 text-[10px] font-semibold text-[#0F3D2E]">
                                    ✓ Di Budgeting
                                  </span>
                                )}
                              </div>

                              <div className="mt-1 flex items-center gap-2 text-xs">
                                <span className="font-semibold text-[#0F3D2E]">
                                  ★ {v.rating.toFixed(1)}
                                </span>
                                <span className="text-[#556B5C]">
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
                                className={`flex h-7 w-7 items-center justify-center rounded-lg transition-colors hover:bg-white ${
                                  v.favorite
                                    ? "text-[#D4AF37]"
                                    : "text-[#C5D4C2]"
                                }`}
                              >
                                <HeartIcon className="h-4 w-4" />
                              </motion.button>

                              <motion.button
                                type="button"
                                onClick={() => setEditingVendor(v)}
                                whileTap={{ scale: 0.92 }}
                                transition={MOTION_TRANSITIONS.micro}
                                aria-label="Edit vendor"
                                title="Edit vendor"
                                className="flex h-7 w-7 items-center justify-center rounded-lg text-[#556B5C] transition-colors hover:bg-white hover:text-[#0F3D2E]"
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
                                className="flex h-7 w-7 items-center justify-center rounded-lg text-[#6B8F71] transition-colors hover:bg-red-50 hover:text-red-600"
                              >
                                <TrashIcon className="h-3.5 w-3.5" />
                              </motion.button>
                            </div>
                          </div>

                          <p className="mt-3 text-[10px] font-semibold tracking-wider text-[#6B8F71] uppercase">
                            Detail Paket:
                          </p>
                          <p className="mt-1 text-xs leading-5 text-[#0F3D2E]">
                            {v.packageDetail}
                          </p>

                          <div className="mt-3 rounded-2xl bg-white p-3">
                            <p className="text-[10px] font-semibold tracking-wider text-[#0F3D2E] uppercase">
                              Catatan Tambahan:
                            </p>
                            <p className="mt-0.5 text-xs text-[#355240]">
                              {v.notes}
                            </p>
                          </div>
                        </div>

                        <div className="mt-4 space-y-3 border-t border-[#DCE6DA] pt-4">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <p className="text-lg font-bold text-[#0F3D2E]">
                              {formatRupiah(v.price)}
                            </p>

                            <motion.button
                              type="button"
                              onClick={() => onToggleBudget(v.id)}
                              whileTap={{ scale: 0.96 }}
                              transition={MOTION_TRANSITIONS.micro}
                              className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors ${
                                v.inBudget
                                  ? "bg-[#E8EFE6] text-[#0F3D2E]"
                                  : "bg-[#0F3D2E] text-white hover:bg-[#184F3C]"
                              }`}
                            >
                              {v.inBudget
                                ? "✓ Di Budgeting"
                                : "+ Tambah ke Budgeting"}
                            </motion.button>
                          </div>

                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="text-[11px] text-[#6B8F71]">
                              Status:
                            </span>

                            {VENDOR_STATUS_PILLS.map((pill) => (
                              <motion.button
                                key={pill.status}
                                type="button"
                                onClick={() =>
                                  onChangeStatus(v.id, pill.status)
                                }
                                whileTap={{ scale: 0.94 }}
                                transition={MOTION_TRANSITIONS.micro}
                                className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold transition-colors ${
                                  v.status === pill.status
                                    ? pill.activeClass
                                    : "bg-white text-[#6B8F71] hover:bg-[#E8EFE6]"
                                }`}
                              >
                                {pill.status}
                              </motion.button>
                            ))}
                          </div>
                        </div>
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
              </div>
            ) : (
              <div className="py-10 text-center">
                <p className="text-sm text-[#556B5C]">
                  Belum ada vendor di kategori {selectedCategory}.
                </p>
                <motion.button
                  type="button"
                  onClick={() => setShowDetailForm(true)}
                  whileTap={{ scale: 0.97 }}
                  transition={MOTION_TRANSITIONS.micro}
                  className="mt-4 rounded-xl bg-[#0F3D2E] px-4 py-2 text-xs font-semibold text-[#FAF9F6] hover:bg-[#184F3C]"
                >
                  + Tambah Vendor Pertama
                </motion.button>
              </div>
            )}
          </div>
        </motion.div>
      ) : (
        <motion.div
          key="vendor-level-1"
          variants={pageVariants}
          initial="initial"
          animate="animate"
          exit="exit"
          className="space-y-6"
        >
          <div className="rounded-3xl border border-[#DCE6DA] bg-white p-6 shadow-xs">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-[#6B8F71]">Progress Vendor</p>
                <p className="mt-1 text-3xl font-bold text-[#0F3D2E]">
                  <AnimatedPercentage value={bookedPct} />
                </p>
              </div>

              <p className="text-xs font-medium text-[#556B5C]">
                {bookedCount} dari {totalCount} vendor sudah Booked
              </p>
            </div>

            <AnimatedProgressBar value={bookedPct} />
          </div>

          <div className="rounded-3xl border border-[#DCE6DA] bg-white p-6 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-semibold text-[#0F3D2E]">
                  Daftar Vendor
                </h2>
                <p className="text-xs text-[#6B8F71]">
                  {categories.length} kolom kategori • {totalCount} vendor terdaftar
                </p>
              </div>

              <motion.button
                type="button"
                onClick={() => setShowAddCategory((p) => !p)}
                whileTap={{ scale: 0.97 }}
                transition={MOTION_TRANSITIONS.micro}
                className="rounded-xl bg-[#0F3D2E] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#184F3C]"
              >
                + Tambah Kolom
              </motion.button>
            </div>

            <AnimatedCollapse isOpen={showAddCategory}>
              <form
                onSubmit={handleAddCategorySubmit}
                className="mt-4 flex flex-wrap gap-3 rounded-2xl border border-[#DCE6DA] bg-[#FAF9F6] p-4"
              >
                <input
                  type="text"
                  autoFocus
                  value={newCategoryName}
                  onChange={(e) => setNewCategoryName(e.target.value)}
                  placeholder="Nama kolom kategori vendor baru..."
                  className="min-w-[220px] flex-1 rounded-xl border border-[#DCE6DA] bg-white px-3.5 py-2 text-xs text-[#0F3D2E] outline-none focus:border-[#0F3D2E]"
                />

                <motion.button
                  type="submit"
                  whileTap={{ scale: 0.97 }}
                  transition={MOTION_TRANSITIONS.micro}
                  className="rounded-xl bg-[#0F3D2E] px-4 py-2 text-xs font-semibold text-white hover:bg-[#184F3C]"
                >
                  Simpan Kolom
                </motion.button>

                <motion.button
                  type="button"
                  onClick={() => {
                    setShowAddCategory(false);
                    setNewCategoryName("");
                  }}
                  whileTap={{ scale: 0.97 }}
                  transition={MOTION_TRANSITIONS.micro}
                  className="rounded-xl border border-[#DCE6DA] bg-white px-4 py-2 text-xs font-semibold text-[#556B5C] hover:bg-[#E8EFE6]"
                >
                  Batal
                </motion.button>
              </form>
            </AnimatedCollapse>

            <div className="relative mt-5 grid w-full min-w-0 grid-cols-1 gap-3 md:grid-cols-2 md:gap-4">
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
                          className="flex items-center gap-2 rounded-2xl border border-[#0F3D2E] bg-[#FAF9F6] p-4"
                        >
                          <input
                            type="text"
                            autoFocus
                            value={editingCategoryInput}
                            onChange={(e) =>
                              setEditingCategoryInput(e.target.value)
                            }
                            className="min-w-0 flex-1 rounded-xl border border-[#DCE6DA] bg-white px-3 py-1.5 text-xs font-semibold text-[#0F3D2E] outline-none focus:border-[#0F3D2E]"
                          />

                          <motion.button
                            type="submit"
                            whileTap={{ scale: 0.94 }}
                            transition={MOTION_TRANSITIONS.micro}
                            className="rounded-lg bg-[#0F3D2E] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#184F3C]"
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
                            className="rounded-lg border border-[#DCE6DA] bg-white px-3 py-1.5 text-xs font-semibold text-[#556B5C]"
                          >
                            ✕
                          </motion.button>
                        </form>
                      ) : (
                        <motion.div
                          role="button"
                          tabIndex={0}
                          onClick={() => {
                            setSelectedCategory(cat);
                            setShowDetailForm(false);
                          }}
                          onKeyDown={(e) => {
                            if (e.key === "Enter" || e.key === " ") {
                              e.preventDefault();
                              setSelectedCategory(cat);
                              setShowDetailForm(false);
                            }
                          }}
                          whileHover={{
                            y: -2,
                            transition: MOTION_TRANSITIONS.micro,
                          }}
                          whileTap={{ scale: 0.99 }}
                          className="flex w-full min-w-0 flex-col items-start gap-3 rounded-2xl border border-[#DCE6DA] bg-[#FAF9F6] p-3 text-left transition-colors hover:border-[#0F3D2E] hover:bg-[#E8EFE6]/60 sm:p-4"
                        >
                          <div className="min-w-0">
                            <h3
                              className={`truncate text-xs font-bold tracking-wide uppercase ${
                                isAllBooked
                                  ? "text-[#6B8F71] line-through"
                                  : "text-[#0F3D2E]"
                              }`}
                            >
                              {cat}
                            </h3>

                            <p className="mt-1 text-[11px] text-[#6B8F71]">
                              {isAllBooked
                                ? "Semua vendor telah Booked"
                                : "Klik untuk lihat daftar & tambah detail"}
                            </p>
                          </div>

                          <div className="flex w-full min-w-0 flex-wrap items-center gap-1.5">
                            <span
                              className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                                isAllBooked
                                  ? "bg-[#0F3D2E] text-[#FAF9F6]"
                                  : "bg-[#E8EFE6] text-[#0F3D2E]"
                              }`}
                            >
                              {isAllBooked
                                ? `✓ ${catVendors.length} vendor`
                                : `${catVendors.length} vendor`}
                            </span>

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
                              className="flex h-7 w-7 items-center justify-center rounded-lg text-[#556B5C] transition-colors hover:bg-white hover:text-[#0F3D2E]"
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
                              className="flex h-7 w-7 items-center justify-center rounded-lg text-[#6B8F71] transition-colors hover:bg-red-50 hover:text-red-600"
                            >
                              <TrashIcon className="h-3.5 w-3.5" />
                            </motion.button>

                            <span className="pl-0.5 text-xs text-[#6B8F71]">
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
          </div>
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
    <div className="space-y-6">
            {/* Top 5 Summary Cards */}
<div
  className="grid w-full min-w-0 grid-cols-5 items-stretch gap-1.5 sm:gap-3"
  style={{
    gridTemplateColumns: "repeat(5, minmax(0, 1fr))",
  }}
>
  {[
    { label: "Tamu Regular", value: regularPax },
    { label: "Tamu VIP", value: vipPax },
    { label: "Tamu CPW", value: cpwPax },
    { label: "Tamu CPP", value: cppPax },
    { label: "Total Tamu", value: totalPax, total: true },
  ].map((card) => (
    <div
      key={card.label}
      className={`flex min-h-[76px] min-w-0 flex-col justify-center overflow-hidden rounded-xl border p-2 shadow-xs sm:min-h-[100px] sm:rounded-2xl sm:p-4 ${
        card.total
          ? "border-[#6B8F71] bg-[#E8EFE6]"
          : "border-[#DCE6DA] bg-white"
      }`}
    >
      <p className="truncate text-[9px] font-semibold leading-tight text-[#556B5C] sm:text-xs">
        {card.label}
      </p>

      <p className="mt-2 text-base font-bold leading-none text-[#0F3D2E] sm:text-2xl">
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
        <h2 className="shrink-0 text-lg font-semibold text-[#0F3D2E]">
          Daftar Tamu
        </h2>

        {/* PENCARIAN DAN TAMBAH */}
        <div className="flex shrink-0 items-center gap-1">
          <motion.button
            type="button"
            onClick={() => setShowGuestSearch(true)}
            whileTap={{ scale: 0.92 }}
            transition={MOTION_TRANSITIONS.micro}
            aria-label="Cari tamu"
            title="Cari tamu"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[#6B8F71] transition hover:bg-[#E8EFE6]"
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

          <motion.button
            type="button"
            onClick={() => setShowAdd((p) => !p)}
            whileTap={{ scale: 0.97 }}
            transition={MOTION_TRANSITIONS.micro}
            className="shrink-0 whitespace-nowrap rounded-xl bg-[#0F3D2E] px-3 py-2.5 text-[11px] font-semibold text-white transition hover:bg-[#184F3C] sm:px-4 sm:text-xs"
          >
            + Tambah Tamu
          </motion.button>
        </div>
      </div>

      {/* FILTER TAMU */}
      <div className="w-full min-w-0 overflow-x-auto overscroll-x-contain pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <div className="flex w-max min-w-full items-center gap-1.5">
          {["Semua", "Regular", "VIP", "Tamu CPP", "Tamu CPW"].map((tab) => {
            const isFilterActive = filter === tab;
            return (
              <motion.button
                key={tab}
                type="button"
                onClick={() => setFilter(tab)}
                whileTap={{ scale: 0.97 }}
                transition={MOTION_TRANSITIONS.micro}
                className={`relative shrink-0 whitespace-nowrap rounded-full px-3 py-2 text-xs font-medium transition-colors ${
                  isFilterActive
                    ? "text-white"
                    : "border border-[#DCE6DA] bg-white text-[#556B5C] hover:bg-[#E8EFE6]"
                }`}
              >
                {isFilterActive && (
                  <motion.span
                    layoutId="tamu-filter-pill"
                    transition={MOTION_SPRINGS.snappy}
                    className="absolute inset-0 rounded-full bg-[#0F3D2E]"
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
      className="flex w-full min-w-0 items-center gap-2.5 rounded-2xl border border-[#0F3D2E]/30 bg-[#FAF9F6] px-3.5 py-2.5"
    >
      <svg
        viewBox="0 0 24 24"
        className="h-4 w-4 shrink-0 text-[#6B8F71]"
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
        className="w-full min-w-0 bg-transparent text-sm text-[#0F3D2E] outline-none placeholder:text-[#6B8F71]"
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
        className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs text-[#6B8F71] transition hover:bg-[#E8EFE6]"
      >
        ✕
      </motion.button>
    </motion.div>
  )}
</div>

<AnimatedCollapse isOpen={showAdd}>
  <div className="pt-6">
    <form
      onSubmit={handleSubmit}
      className="grid gap-3 rounded-3xl border border-[#DCE6DA] bg-white p-5 shadow-xs sm:grid-cols-12"
    >
      <input
        type="text"
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="Nama tamu / keluarga"
        className="rounded-xl border border-[#DCE6DA] bg-[#FAF9F6] px-3 py-2 text-xs outline-none focus:border-[#0F3D2E] sm:col-span-4"
      />

      <select
        value={category}
        onChange={(e) =>
          setCategory(e.target.value as GuestItem["category"])
        }
        className="rounded-xl border border-[#DCE6DA] bg-[#FAF9F6] px-3 py-2 text-xs outline-none focus:border-[#0F3D2E] sm:col-span-3"
      >
        <option value="Tamu CPP">Tamu CPP</option>
        <option value="Tamu CPW">Tamu CPW</option>
      </select>

      <select
        value={type}
        onChange={(e) => setType(e.target.value as GuestItem["type"])}
        className="rounded-xl border border-[#DCE6DA] bg-[#FAF9F6] px-3 py-2 text-xs outline-none focus:border-[#0F3D2E] sm:col-span-2"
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
        className="rounded-xl border border-[#DCE6DA] bg-[#FAF9F6] px-3 py-2 text-xs outline-none focus:border-[#0F3D2E] sm:col-span-1"
      />

      <motion.button
        type="submit"
        whileTap={{ scale: 0.97 }}
        transition={MOTION_TRANSITIONS.micro}
        className="rounded-xl bg-[#0F3D2E] py-2 text-xs font-semibold text-white sm:col-span-2"
      >
        Simpan
      </motion.button>
    </form>
  </div>
</AnimatedCollapse>
</div>

      {/* Guest Table */}
      <div className="overflow-hidden rounded-3xl border border-[#DCE6DA] bg-white shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[#DCE6DA] bg-[#FAF9F6] text-[11px] font-semibold tracking-wider text-[#6B8F71] uppercase">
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
                  className="divide-y divide-[#E8EFE6]"
                >
                  <AnimatePresence initial={false}>
                    {filtered.map((g) => (
                      <motion.tr
                        key={g.id}
                        variants={fadeVariants}
                        initial="initial"
                        animate="animate"
                        exit="exit"
                        className="hover:bg-[#FAF9F6]"
                      >
                        <td className="px-6 py-3.5 font-medium text-[#0F3D2E]">
                          <span className="mr-2.5 inline-flex h-7 w-7 items-center justify-center rounded-full bg-[#E8EFE6] text-xs font-bold text-[#0F3D2E]">
                            {g.name.charAt(0).toUpperCase()}
                          </span>
                          {g.name}
                        </td>

                        <td className="px-6 py-3.5 text-xs text-[#556B5C]">
                          {g.category}
                        </td>

                        <td className="px-6 py-3.5">
                          <span className="rounded-full bg-[#E8EFE6] px-2.5 py-0.5 text-xs font-medium text-[#184F3C]">
                            {g.type}
                          </span>
                        </td>

                        <td className="px-6 py-3.5 font-semibold text-[#0F3D2E]">
                          {g.pax}
                        </td>

                        <td className="px-6 py-3.5">
                          <motion.button
                            type="button"
                            onClick={() => onCycleRsvp(g.id)}
                            whileTap={{ scale: 0.94 }}
                            transition={MOTION_TRANSITIONS.micro}
                            className={`rounded-full px-2.5 py-0.5 text-xs font-semibold transition-colors ${
                              g.rsvp === "Hadir"
                                ? "bg-[#0F3D2E] text-white"
                                : g.rsvp === "Menunggu"
                                  ? "bg-[#E8EFE6] text-[#0F3D2E]"
                                  : "bg-[#E8EFE6] text-[#556B5C]"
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
                            className="text-xs text-[#6B8F71] transition-colors hover:text-[#0F3D2E]"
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
                  className="divide-y divide-[#E8EFE6]"
                >
                  <tr>
                    <td
                      colSpan={6}
                      className="px-6 py-8 text-center text-xs text-[#6B8F71]"
                    >
                      Tidak ada data tamu yang sesuai.
                    </td>
                  </tr>
                </motion.tbody>
              )}
            </AnimatePresence>
          </table>
        </div>
      </div>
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

  return (
    <div className="max-w-2xl space-y-6">
      <div className="rounded-3xl border border-[#DCE6DA] bg-white p-6 shadow-xs">
        <h2 className="text-lg font-semibold text-[#0F3D2E]">
          Pengaturan Pernikahan
        </h2>

        <p className="mt-1 text-xs text-[#556B5C]">
          Perubahan di sini akan langsung memperbarui tampilan di Beranda.
        </p>

        <form onSubmit={handleSubmit} className="mt-5 space-y-6">

          {/* INFORMASI PASANGAN */}
          <section className="space-y-4">
            <h3 className="text-sm font-bold text-[#0F3D2E]">
              Informasi Pasangan
            </h3>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#0F3D2E]">
                Nama Pasangan
              </label>

              <input
                type="text"
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                placeholder="Contoh: Adam & Hawa"
                className="w-full rounded-xl border border-[#DCE6DA] bg-[#FAF9F6] px-4 py-2.5 text-sm outline-none focus:border-[#0F3D2E]"
              />
            </div>
          </section>

          <div className="border-t border-[#E8EFE6]" />

          {/* INFORMASI PERNIKAHAN */}
          <section className="space-y-4">
            <div>
              <h3 className="text-sm font-bold text-[#0F3D2E]">
                Informasi Pernikahan
              </h3>

              <p className="mt-1 text-xs text-[#6B8F71]">
                Informasi ini akan ditampilkan pada tombol Info Pernikahan di Beranda.
              </p>
            </div>

            {/* KALENDER TANGGAL PERNIKAHAN */}
            <div className="relative">
              <label className="mb-1.5 block text-xs font-medium text-[#0F3D2E]">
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
                className="flex w-full items-center justify-between rounded-xl border border-[#DCE6DA] bg-[#FAF9F6] px-4 py-3 text-left text-sm transition hover:border-[#0F3D2E]"
              >
                <span className={dateInput ? "text-[#0F3D2E]" : "text-[#9CA99B]"}>
                  {selectedDate
                    ? selectedDate.toLocaleDateString("id-ID", {
                        weekday: "long",
                        day: "numeric",
                        month: "long",
                        year: "numeric",
                      })
                    : "Pilih tanggal pernikahan"}
                </span>

                <CalendarDays className="h-5 w-5 shrink-0 stroke-[#0F3D2E]" />
              </button>

              {showCalendar && (
                <div className="absolute left-0 top-full z-50 mt-2 w-full max-w-[340px] rounded-2xl border border-[#DCE6DA] bg-white p-4 shadow-xl">

                  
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
    className="flex h-8 w-8 items-center justify-center rounded-lg text-lg text-[#0F3D2E] hover:bg-[#E8EFE6]"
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
      className="rounded-lg px-2 py-1 text-sm font-bold text-[#0F3D2E] hover:bg-[#E8EFE6]"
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
      className="rounded-lg px-2 py-1 text-sm font-bold text-[#0F3D2E] hover:bg-[#E8EFE6]"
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
    className="flex h-8 w-8 items-center justify-center rounded-lg text-lg text-[#0F3D2E] hover:bg-[#E8EFE6]"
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
        className={`rounded-xl px-2 py-3 text-xs font-medium transition ${
          calendarMonth.getMonth() === index
            ? "bg-[#0F3D2E] text-white"
            : "text-[#355240] hover:bg-[#E8EFE6]"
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
          className={`rounded-xl px-2 py-3 text-xs font-medium transition ${
            calendarMonth.getFullYear() === year
              ? "bg-[#0F3D2E] text-white"
              : "text-[#355240] hover:bg-[#E8EFE6]"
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
            className="py-2 text-[10px] font-semibold text-[#8A9B89]"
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
            className={`mx-auto flex h-9 w-9 items-center justify-center rounded-xl text-xs font-medium transition ${
              isSelected
                ? "bg-[#0F3D2E] text-white shadow-sm"
                : isToday
                  ? "border border-[#6B8F71] text-[#0F3D2E]"
                  : "text-[#355240] hover:bg-[#E8EFE6]"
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
                  <div className="mt-4 flex items-center justify-between border-t border-[#E8EFE6] pt-3">
                    <button
                      type="button"
                      onClick={() => {
                        setCalendarMonth(
                          new Date(today.getFullYear(), today.getMonth(), 1)
                        );

                        setDateInput(formatDateValue(today));
                        setShowCalendar(false);
                      }}
                      className="text-xs font-semibold text-[#6B8F71] hover:text-[#0F3D2E]"
                    >
                      Hari Ini
                    </button>

                    <button
                      type="button"
                      onClick={() => setShowCalendar(false)}
                      className="text-xs font-semibold text-[#0F3D2E]"
                    >
                      Tutup
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* WAKTU AKAD & RESEPSI */}
            <div className="grid w-full min-w-0 grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#0F3D2E]">
                  Waktu Akad
                </label>

                <input
                  type="time"
                  value={akadInput}
                  onChange={(e) => setAkadInput(e.target.value)}
                  className="block w-full min-w-0 max-w-full box-border rounded-xl border border-[#DCE6DA] bg-[#FAF9F6] px-3 py-2.5 text-sm outline-none focus:border-[#0F3D2E]"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#0F3D2E]">
                  Waktu Resepsi
                </label>

                <input
                  type="time"
                  value={receptionInput}
                  onChange={(e) => setReceptionInput(e.target.value)}
                  className="block w-full min-w-0 max-w-full box-border rounded-xl border border-[#DCE6DA] bg-[#FAF9F6] px-3 py-2.5 text-sm outline-none focus:border-[#0F3D2E]"
                />
              </div>
            </div>

            {/* VENUE */}
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#0F3D2E]">
                Nama Tempat / Venue
              </label>

              <input
                type="text"
                value={venueInput}
                onChange={(e) => setVenueInput(e.target.value)}
                placeholder="Contoh: Gedung Serbaguna"
                className="w-full rounded-xl border border-[#DCE6DA] bg-[#FAF9F6] px-4 py-2.5 text-sm outline-none focus:border-[#0F3D2E]"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#0F3D2E]">
                Alamat Lengkap Venue
              </label>

              <textarea
                value={addressInput}
                onChange={(e) => setAddressInput(e.target.value)}
                rows={3}
                placeholder="Masukkan alamat lengkap lokasi pernikahan..."
                className="w-full resize-none rounded-xl border border-[#DCE6DA] bg-[#FAF9F6] px-4 py-2.5 text-sm outline-none focus:border-[#0F3D2E]"
              />
            </div>
          </section>

          <div className="border-t border-[#E8EFE6]" />

          {/* TARGET DAN ANGGARAN */}
          <section className="space-y-4">
            <h3 className="text-sm font-bold text-[#0F3D2E]">
              Target dan Anggaran
            </h3>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#0F3D2E]">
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
  className="w-full rounded-xl border border-[#DCE6DA] bg-[#FAF9F6] px-4 py-2.5 text-sm outline-none focus:border-[#0F3D2E]"
/>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#0F3D2E]">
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
  className="w-full rounded-xl border border-[#DCE6DA] bg-[#FAF9F6] px-4 py-2.5 text-sm outline-none focus:border-[#0F3D2E]"
/>
              </div>
            </div>

            <p className="text-xs text-[#6B8F71]">
              Countdown menuju pernikahan akan dihitung otomatis berdasarkan tanggal pernikahan yang kamu masukkan.
            </p>
          </section>

          {/* ACTION */}
          <div className="flex flex-wrap items-center gap-3 border-t border-[#E8EFE6] pt-5">
            <button
              type="submit"
              className="rounded-xl bg-[#0F3D2E] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#184F3C]"
            >
              Simpan Pengaturan
            </button>

            <button
              type="button"
              onClick={onResetDemo}
              className="rounded-xl border border-[#DCE6DA] bg-[#FAF9F6] px-5 py-2.5 text-sm font-medium text-[#556B5C] transition hover:bg-[#E8EFE6] hover:text-[#0F3D2E]"
            >
              Reset Data Awal
            </button>

            {saved && (
              <span className="text-xs font-semibold text-[#0F3D2E]">
                ✓ Tersimpan!
              </span>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
