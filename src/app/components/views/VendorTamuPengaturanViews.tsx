"use client";

import { useState } from "react";
import {
  GuestItem,
  VendorItem,
  VendorStatus,
  formatRupiah,
} from "../../data/planner";
import { EditIcon, HeartIcon, TrashIcon } from "../IosIcons";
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

  if (selectedCategory && (showDetailForm || editingVendor)) {
    return (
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
    );
  }

  const bookedCount = vendors.filter((v) => v.status === "Booked").length;
  const totalCount = vendors.length;
  const bookedPct =
    totalCount > 0 ? Math.round((bookedCount / totalCount) * 100) : 0;

  // Level 2: Category Vendor Detail Page
  if (selectedCategory) {
    const catVendors = vendors.filter((v) => v.category === selectedCategory);
    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-[#DCE6DA] bg-white p-6 shadow-xs">
          <div>
            <button
              type="button"
              onClick={() => setSelectedCategory(null)}
              className="mb-2 inline-flex items-center gap-1 text-xs font-semibold text-[#6B8F71] transition hover:text-[#0F3D2E]"
            >
              ‹ Kembali ke Daftar Vendor
            </button>
            <h2 className="text-xl font-bold text-[#0F3D2E]">
              {selectedCategory}
            </h2>
            <p className="mt-1 text-xs text-[#556B5C]">
              {catVendors.length} vendor dalam kategori ini
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowDetailForm(true)}
            className="rounded-xl bg-[#0F3D2E] px-4 py-2.5 text-xs font-semibold text-[#FAF9F6] transition hover:bg-[#184F3C]"
          >
            + Detail
          </button>
        </div>

        <div className="rounded-3xl border border-[#DCE6DA] bg-white p-6 shadow-xs">
          {catVendors.length > 0 ? (
            <div className="grid gap-5 lg:grid-cols-2">
              {catVendors.map((v) => {
                const isBooked = v.status === "Booked";
                return (
                  <div
                    key={v.id}
                    className="flex flex-col justify-between rounded-3xl border border-[#DCE6DA] bg-[#FAF9F6] p-5"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3
                              className={`text-base font-bold ${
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
                          <button
                            type="button"
                            onClick={() => onToggleFavorite(v.id)}
                            title="Tandai Favorit"
                            className={`flex h-7 w-7 items-center justify-center rounded-lg transition hover:bg-white ${
                              v.favorite ? "text-[#D4AF37]" : "text-[#C5D4C2]"
                            }`}
                          >
                            <HeartIcon className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingVendor(v)}
                            aria-label="Edit vendor"
                            title="Edit vendor"
                            className="flex h-7 w-7 items-center justify-center rounded-lg text-[#556B5C] transition hover:bg-white hover:text-[#0F3D2E]"
                          >
                            <EditIcon className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteVendor(v.id)}
                            aria-label="Hapus vendor"
                            title="Hapus vendor"
                            className="flex h-7 w-7 items-center justify-center rounded-lg text-[#6B8F71] transition hover:bg-red-50 hover:text-red-600"
                          >
                            <TrashIcon className="h-3.5 w-3.5" />
                          </button>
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
                        <button
                          type="button"
                          onClick={() => onToggleBudget(v.id)}
                          className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                            v.inBudget
                              ? "bg-[#E8EFE6] text-[#0F3D2E]"
                              : "bg-[#0F3D2E] text-white hover:bg-[#184F3C]"
                          }`}
                        >
                          {v.inBudget
                            ? "✓ Di Budgeting"
                            : "+ Tambah ke Budgeting"}
                        </button>
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-[11px] text-[#6B8F71]">
                          Status:
                        </span>
                        {VENDOR_STATUS_PILLS.map((pill) => (
                          <button
                            key={pill.status}
                            type="button"
                            onClick={() => onChangeStatus(v.id, pill.status)}
                            className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold transition ${
                              v.status === pill.status
                                ? pill.activeClass
                                : "bg-white text-[#6B8F71] hover:bg-[#E8EFE6]"
                            }`}
                          >
                            {pill.status}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="py-10 text-center">
              <p className="text-sm text-[#556B5C]">
                Belum ada vendor di kategori {selectedCategory}.
              </p>
              <button
                type="button"
                onClick={() => setShowDetailForm(true)}
                className="mt-4 rounded-xl bg-[#0F3D2E] px-4 py-2 text-xs font-semibold text-[#FAF9F6] hover:bg-[#184F3C]"
              >
                + Tambah Vendor Pertama
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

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

  // Level 1: Progress + Multi-Column Category Grid
  return (
    <div className="space-y-6">
      <div className="rounded-3xl border border-[#DCE6DA] bg-white p-6 shadow-xs">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs text-[#6B8F71]">Progress Vendor</p>
            <p className="mt-1 text-3xl font-bold text-[#0F3D2E]">
              {bookedPct}%
            </p>
          </div>
          <p className="text-xs font-medium text-[#556B5C]">
            {bookedCount} dari {totalCount} vendor sudah Booked
          </p>
        </div>
        <div className="mt-4 h-2.5 overflow-hidden rounded-full bg-[#E8EFE6]">
          <div
            className="h-full rounded-full bg-[#0F3D2E] transition-all duration-300"
            style={{ width: `${bookedPct}%` }}
          />
        </div>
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
          <button
            type="button"
            onClick={() => setShowAddCategory((p) => !p)}
            className="rounded-xl bg-[#0F3D2E] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#184F3C]"
          >
            + Tambah Kolom
          </button>
        </div>

        {showAddCategory && (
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
            <button
              type="submit"
              className="rounded-xl bg-[#0F3D2E] px-4 py-2 text-xs font-semibold text-white hover:bg-[#184F3C]"
            >
              Simpan Kolom
            </button>
            <button
              type="button"
              onClick={() => {
                setShowAddCategory(false);
                setNewCategoryName("");
              }}
              className="rounded-xl border border-[#DCE6DA] bg-white px-4 py-2 text-xs font-semibold text-[#556B5C] hover:bg-[#E8EFE6]"
            >
              Batal
            </button>
          </form>
        )}

        <div className="mt-5 grid gap-4 md:grid-cols-2">
          {categories.map((cat) => {
            const catVendors = vendors.filter((v) => v.category === cat);
            const isAllBooked =
              catVendors.length > 0 &&
              catVendors.every((v) => v.status === "Booked");
            const isEditing = editingCategory === cat;

            if (isEditing) {
              return (
                <form
                  key={cat}
                  onSubmit={(e) => handleRenameSubmit(e, cat)}
                  className="flex items-center gap-2 rounded-2xl border border-[#0F3D2E] bg-[#FAF9F6] p-4"
                >
                  <input
                    type="text"
                    autoFocus
                    value={editingCategoryInput}
                    onChange={(e) => setEditingCategoryInput(e.target.value)}
                    className="min-w-0 flex-1 rounded-xl border border-[#DCE6DA] bg-white px-3 py-1.5 text-xs font-semibold text-[#0F3D2E] outline-none focus:border-[#0F3D2E]"
                  />
                  <button
                    type="submit"
                    className="rounded-lg bg-[#0F3D2E] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#184F3C]"
                  >
                    ✓
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingCategory(null);
                      setEditingCategoryInput("");
                    }}
                    className="rounded-lg border border-[#DCE6DA] bg-white px-3 py-1.5 text-xs font-semibold text-[#556B5C]"
                  >
                    ✕
                  </button>
                </form>
              );
            }

            return (
              <div
                key={cat}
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
                className="flex cursor-pointer items-center justify-between gap-3 rounded-2xl border border-[#DCE6DA] bg-[#FAF9F6] p-4 text-left transition hover:border-[#0F3D2E] hover:bg-[#E8EFE6]/60"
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

                <div className="flex shrink-0 items-center gap-1.5">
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
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setEditingCategory(cat);
                      setEditingCategoryInput(cat);
                    }}
                    aria-label={`Edit kolom ${cat}`}
                    title="Edit nama kolom"
                    className="flex h-7 w-7 items-center justify-center rounded-lg text-[#556B5C] transition hover:bg-white hover:text-[#0F3D2E]"
                  >
                    <EditIcon className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onDeleteCategory(cat);
                    }}
                    aria-label={`Hapus kolom ${cat}`}
                    title="Hapus kolom"
                    className="flex h-7 w-7 items-center justify-center rounded-lg text-[#6B8F71] transition hover:bg-red-50 hover:text-red-600"
                  >
                    <TrashIcon className="h-3.5 w-3.5" />
                  </button>
                  <span className="pl-0.5 text-xs text-[#6B8F71]">›</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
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
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {[
          { label: "Tamu Regular", value: regularPax },
          { label: "Tamu VIP", value: vipPax },
          { label: "Tamu CPW", value: cpwPax },
          { label: "Tamu CPP", value: cppPax },
        ].map((card) => (
          <div
            key={card.label}
            className="rounded-2xl border border-[#DCE6DA] bg-white p-4 shadow-xs"
          >
            <p className="text-xs text-[#556B5C]">{card.label}</p>
            <p className="mt-2 text-2xl font-bold text-[#0F3D2E]">
              {card.value}
            </p>
          </div>
        ))}
        <div className="rounded-2xl border border-[#6B8F71] bg-[#E8EFE6] p-4 shadow-xs">
          <p className="text-xs font-semibold text-[#0F3D2E]">Total Tamu</p>
          <p className="mt-2 text-2xl font-bold text-[#0F3D2E]">{totalPax}</p>
        </div>
      </div>

      {/* Filter Pills + Search + Add */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {["Semua", "Regular", "VIP", "Tamu CPP", "Tamu CPW"].map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                filter === tab
                  ? "bg-[#0F3D2E] text-white"
                  : "border border-[#DCE6DA] bg-white text-[#556B5C] hover:bg-[#E8EFE6]"
              }`}
            >
              {tab === "Semua" ? "Semua Tamu" : tab}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari tamu..."
            className="rounded-xl border border-[#DCE6DA] bg-white px-3.5 py-2 text-xs outline-none focus:border-[#0F3D2E]"
          />
          <button
            type="button"
            onClick={() => setShowAdd((p) => !p)}
            className="rounded-xl bg-[#0F3D2E] px-4 py-2 text-xs font-semibold text-white hover:bg-[#184F3C]"
          >
            + Tambah Tamu
          </button>
        </div>
      </div>

      {showAdd && (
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
          <button
            type="submit"
            className="rounded-xl bg-[#0F3D2E] py-2 text-xs font-semibold text-white sm:col-span-2"
          >
            Simpan
          </button>
        </form>
      )}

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
            <tbody className="divide-y divide-[#E8EFE6]">
              {filtered.map((g) => (
                <tr key={g.id} className="hover:bg-[#FAF9F6]">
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
                    <button
                      type="button"
                      onClick={() => onCycleRsvp(g.id)}
                      className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        g.rsvp === "Hadir"
                          ? "bg-[#0F3D2E] text-white"
                          : g.rsvp === "Menunggu"
                            ? "bg-[#E8EFE6] text-[#0F3D2E]"
                            : "bg-[#E8EFE6] text-[#556B5C]"
                      }`}
                    >
                      {g.rsvp}
                    </button>
                  </td>
                  <td className="px-6 py-3.5 text-right">
                    <button
                      type="button"
                      onClick={() => onDeleteGuest(g.id)}
                      className="text-xs text-[#6B8F71] hover:text-[#0F3D2E]"
                    >
                      Hapus
                    </button>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td
                    colSpan={6}
                    className="px-6 py-8 text-center text-xs text-[#6B8F71]"
                  >
                    Tidak ada data tamu yang sesuai.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

/* ---------------- PENGATURAN ---------------- */
type PengaturanViewProps = {
  coupleName: string;
  daysRemaining: number;
  targetBudget: number;
  collectedFund: number;
  onSaveSettings: (
    coupleName: string,
    daysRemaining: number,
    targetBudget: number,
    collectedFund: number
  ) => void;
  onResetDemo: () => void;
};

export function PengaturanView({
  coupleName,
  daysRemaining,
  targetBudget,
  collectedFund,
  onSaveSettings,
  onResetDemo,
}: PengaturanViewProps) {
  const [nameInput, setNameInput] = useState(coupleName);
  const [daysInput, setDaysInput] = useState(String(daysRemaining));
  const [budgetInput, setBudgetInput] = useState(String(targetBudget));
  const [fundInput, setFundInput] = useState(String(collectedFund));
  const [saved, setSaved] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveSettings(
      nameInput.trim() || "Adam & Hawa",
      Math.max(0, Number(daysInput) || 0),
      Math.max(0, Number(budgetInput) || 0),
      Math.max(0, Number(fundInput) || 0)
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

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#0F3D2E]">
              Nama Pasangan
            </label>
            <input
              type="text"
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              className="w-full rounded-xl border border-[#DCE6DA] bg-[#FAF9F6] px-4 py-2.5 text-sm outline-none focus:border-[#0F3D2E]"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#0F3D2E]">
                Sisa Hari Menuju Acara
              </label>
              <input
                type="number"
                min={0}
                value={daysInput}
                onChange={(e) => setDaysInput(e.target.value)}
                className="w-full rounded-xl border border-[#DCE6DA] bg-[#FAF9F6] px-4 py-2.5 text-sm outline-none focus:border-[#0F3D2E]"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#0F3D2E]">
                Target Anggaran (Rp)
              </label>
              <input
                type="number"
                min={0}
                value={budgetInput}
                onChange={(e) => setBudgetInput(e.target.value)}
                className="w-full rounded-xl border border-[#DCE6DA] bg-[#FAF9F6] px-4 py-2.5 text-sm outline-none focus:border-[#0F3D2E]"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#0F3D2E]">
                Dana Terkumpul (Rp)
              </label>
              <input
                type="number"
                min={0}
                value={fundInput}
                onChange={(e) => setFundInput(e.target.value)}
                className="w-full rounded-xl border border-[#DCE6DA] bg-[#FAF9F6] px-4 py-2.5 text-sm outline-none focus:border-[#0F3D2E]"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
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
