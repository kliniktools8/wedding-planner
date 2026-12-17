"use client";

import { useState } from "react";
import { VendorItem, VendorStatus } from "../../data/planner";
import {
  AnimatedCollapse,
  MOTION_TRANSITIONS,
  motion,
} from "../motion";

const VENDOR_STATUS_OPTIONS: VendorStatus[] = ["Pending", "Survey", "Booked"];

function formatRupiahInput(rawDigits: string): string {
  const digits = rawDigits.replace(/\D/g, "");
  if (!digits) return "";
  const formatted = new Intl.NumberFormat("id-ID").format(Number(digits));
  return `Rp ${formatted}`;
}

function parseRupiahInput(formatted: string): number {
  const digits = formatted.replace(/\D/g, "");
  return digits ? Number(digits) : 0;
}

type VendorDetailFormProps = {
  categoryName: string;
  categories?: string[];
  allowCategorySelect?: boolean;
  initialData?: VendorItem | null;
  onCancel: () => void;
  onCreateCategory?: (name: string) => void;
  onSave: (item: Omit<VendorItem, "id">) => void;
};

const CREATE_NEW_VENDOR_CATEGORY_VALUE = "__create_new_vendor_category__";

export default function VendorDetailForm({
  categoryName,
  categories = [],
  allowCategorySelect = false,
  initialData,
  onCancel,
  onCreateCategory,
  onSave,
}: VendorDetailFormProps) {
  const initialCategory =
    initialData?.category || categoryName || categories[0] || "";
  const [selectedCategory, setSelectedCategory] = useState(
    categories.length === 0 && allowCategorySelect && !initialCategory
      ? CREATE_NEW_VENDOR_CATEGORY_VALUE
      : initialCategory
  );
  const [newCategoryName, setNewCategoryName] = useState("");
  const [name, setName] = useState(initialData?.name ?? "");
  const [contact, setContact] = useState(
    initialData?.contact && initialData.contact !== "-"
      ? initialData.contact
      : ""
  );
  const [rating, setRating] = useState(
    initialData?.rating ? String(initialData.rating) : "4.8"
  );
  const [packageDetail, setPackageDetail] = useState(
    initialData?.packageDetail ?? ""
  );
  const [notes, setNotes] = useState(initialData?.notes ?? "");
  const [priceText, setPriceText] = useState(
    initialData?.price ? formatRupiahInput(String(initialData.price)) : ""
  );
  const [status, setStatus] = useState<VendorStatus>(
    initialData?.status ?? "Pending"
  );
  const [favorite, setFavorite] = useState(initialData?.favorite ?? false);
  const [inBudget, setInBudget] = useState(initialData?.inBudget ?? false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const isCreatingNewCategory =
    allowCategorySelect &&
    selectedCategory === CREATE_NEW_VENDOR_CATEGORY_VALUE;
  const activeCategoryLabel = isCreatingNewCategory
    ? newCategoryName.trim() || "Kategori Baru"
    : selectedCategory || categoryName || "Vendor";

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const resolvedCategory = isCreatingNewCategory
      ? newCategoryName.trim()
      : (selectedCategory || categoryName).trim();

    if (allowCategorySelect && !resolvedCategory) {
      setErrorMsg("Kategori vendor wajib dipilih atau dibuat.");
      return;
    }

    if (!name.trim()) {
      setErrorMsg("Nama Vendor wajib diisi.");
      return;
    }

    if (
      onCreateCategory &&
      resolvedCategory &&
      !categories.some(
        (cat) => cat.toLowerCase() === resolvedCategory.toLowerCase()
      )
    ) {
      onCreateCategory(resolvedCategory);
    }

    setErrorMsg(null);
    onSave({
      name: name.trim(),
      category: resolvedCategory,
      contact: contact.trim() || "-",
      rating: Math.min(5, Math.max(1, Number(rating) || 4.8)),
      packageDetail: packageDetail.trim() || "Paket standar pernikahan",
      notes: notes.trim() || "Belum ada catatan tambahan",
      price: parseRupiahInput(priceText),
      status,
      favorite,
      inBudget,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div>
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-surface p-4 sm:p-5">
          <div>
            <h2 className="font-serif text-xl font-medium text-foreground">
              {initialData ? "Edit Vendor" : "Tambah Vendor"} – {activeCategoryLabel}
            </h2>
            <p className="mt-1 text-xs text-secondary-foreground">
              Catat informasi vendor, detail paket, harga, dan status pemesanan.
            </p>
          </div>

          <span className="rounded-full bg-status-ok-soft px-3.5 py-1.5 text-xs font-semibold text-status-ok">
            {activeCategoryLabel}
          </span>
        </div>

        <AnimatedCollapse isOpen={Boolean(errorMsg)}>
          <div className="pt-5">
            <div className="rounded-2xl border border-accent-gold bg-accent-gold-soft px-4 py-3 text-xs font-semibold text-[#5C4212] dark:text-[#F4E9D0]">
              {errorMsg}
            </div>
          </div>
        </AnimatedCollapse>
      </div>

      {/* Informasi Vendor */}
      <div className="rounded-2xl border border-border bg-surface p-5 sm:p-6">
        <div className="mb-5 border-b border-divider pb-3">
          <h3 className="font-serif text-base font-medium text-foreground">
            Informasi Vendor
          </h3>
        </div>

        <div className="grid gap-4">
          {allowCategorySelect && (
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-foreground">
                  Kategori Vendor <span className="text-accent-gold">*</span>
                </label>
                <select
                  value={selectedCategory}
                  onChange={(e) => {
                    setSelectedCategory(e.target.value);
                    if (errorMsg) setErrorMsg(null);
                  }}
                  className="w-full rounded-xl border border-border bg-surface-subtle px-4 py-2.5 text-sm text-foreground outline-none focus:border-primary"
                >
                  {categories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                  <option value={CREATE_NEW_VENDOR_CATEGORY_VALUE}>
                    + Buat Kategori Baru...
                  </option>
                </select>
              </div>
              {isCreatingNewCategory && (
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-foreground">
                    Nama Kategori Baru <span className="text-accent-gold">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={newCategoryName}
                    onChange={(e) => {
                      setNewCategoryName(e.target.value);
                      if (errorMsg) setErrorMsg(null);
                    }}
                    placeholder="Contoh: Dekorasi & Lighting"
                    className="w-full rounded-xl border border-border bg-surface-subtle px-4 py-2.5 text-sm text-foreground outline-none placeholder:text-muted-foreground focus:border-primary"
                  />
                </div>
              )}
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-xs font-semibold text-foreground">
                Nama Vendor <span className="text-accent-gold">*</span>
              </label>
              <input
                type="text"
                required
                autoFocus
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (errorMsg) setErrorMsg(null);
                }}
                placeholder={`Contoh: Vendor ${activeCategoryLabel} Pilihan`}
                className="w-full rounded-xl border border-border bg-surface-subtle px-4 py-2.5 text-sm text-foreground outline-none placeholder:text-muted-foreground focus:border-primary"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-foreground">
                Rating (1 - 5)
              </label>
              <input
                type="number"
                step="0.1"
                min={1}
                max={5}
                value={rating}
                onChange={(e) => setRating(e.target.value)}
                className="w-full rounded-xl border border-border bg-surface-subtle px-4 py-2.5 text-sm text-foreground outline-none focus:border-primary"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-foreground">
              Kontak / WhatsApp
            </label>
            <input
              type="text"
              value={contact}
              onChange={(e) => setContact(e.target.value)}
              placeholder="Contoh: 0812-3456-7890"
              className="w-full rounded-xl border border-border bg-surface-subtle px-4 py-2.5 text-sm text-foreground outline-none placeholder:text-muted-foreground focus:border-primary"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-foreground">
              Detail Paket
            </label>
            <textarea
              rows={3}
              value={packageDetail}
              onChange={(e) => setPackageDetail(e.target.value)}
              placeholder="Rincian fasilitas atau paket yang ditawarkan..."
              className="w-full rounded-xl border border-border bg-surface-subtle px-4 py-2.5 text-sm text-foreground outline-none placeholder:text-muted-foreground focus:border-primary"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-foreground">
              Catatan Tambahan
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Contoh: Bonus free test food / jadwal DP..."
              className="w-full rounded-xl border border-border bg-surface-subtle px-4 py-2.5 text-sm text-foreground outline-none placeholder:text-muted-foreground focus:border-primary"
            />
          </div>
        </div>
      </div>

      {/* Biaya & Status */}
      <div className="rounded-2xl border border-border bg-surface p-5 sm:p-6">
        <div className="mb-5 border-b border-divider pb-3">
          <h3 className="font-serif text-base font-medium text-foreground">
            Biaya &amp; Status Pemesanan
          </h3>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-foreground">
              Harga Paket
            </label>
            <input
              type="text"
              inputMode="numeric"
              value={priceText}
              onChange={(e) => setPriceText(formatRupiahInput(e.target.value))}
              placeholder="Rp 15.000.000"
              className="w-full rounded-xl border border-border bg-surface-subtle px-4 py-2.5 text-sm text-foreground outline-none placeholder:text-muted-foreground focus:border-primary tabular-nums-wedding"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-foreground">
              Status
            </label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as VendorStatus)}
              className="w-full rounded-xl border border-border bg-surface-subtle px-4 py-2.5 text-sm text-foreground outline-none focus:border-primary"
            >
              {VENDOR_STATUS_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-5 text-xs font-medium text-foreground">
          <label className="flex cursor-pointer items-center gap-2">
            <input
              type="checkbox"
              checked={favorite}
              onChange={(e) => setFavorite(e.target.checked)}
              className="h-4 w-4 accent-primary"
            />
            Tandai sebagai Vendor Favorit
          </label>
          <label className="flex cursor-pointer items-center gap-2">
            <input
              type="checkbox"
              checked={inBudget}
              onChange={(e) => setInBudget(e.target.checked)}
              className="h-4 w-4 accent-primary"
            />
            Masukkan ke Budgeting
          </label>
        </div>
      </div>

      <div className="flex flex-wrap justify-end gap-3">
        <motion.button
          type="button"
          onClick={onCancel}
          whileTap={{ scale: 0.97 }}
          transition={MOTION_TRANSITIONS.micro}
          className="rounded-full border border-border bg-surface px-6 py-2.5 text-sm font-medium text-secondary-foreground transition hover:bg-surface-muted hover:text-foreground"
        >
          Batal
        </motion.button>
        <motion.button
          type="submit"
          whileTap={{ scale: 0.97 }}
          transition={MOTION_TRANSITIONS.micro}
          className="rounded-full bg-primary px-6 py-2.5 text-sm font-medium text-primary-foreground transition hover:bg-primary-hover"
        >
          Simpan Vendor
        </motion.button>
      </div>
    </form>
  );
}
