"use client";

import { useState } from "react";
import {
  SeserahanItem,
  SeserahanStatus,
  SeserahanUnit,
} from "../../data/planner";
import {
  AnimatedCollapse,
  MOTION_TRANSITIONS,
  motion,
} from "../motion";

const UNIT_OPTIONS: SeserahanUnit[] = [
  "Pcs",
  "Set",
  "Box",
  "Pasang",
  "Buah",
  "Lusin",
  "Lainnya",
];

const STATUS_OPTIONS: SeserahanStatus[] = [
  "Belum Dibeli",
  "Sudah Dibeli",
  "Sedang Diproses",
  "Sudah Dikemas",
  "Siap Diserahkan",
];

const CATEGORY_PLACEHOLDERS: Record<
  string,
  { title: string; brand: string; store: string }
> = {
  "Perlengkapan Ibadah": {
    title: "Contoh: Set Mukena Sutra & Sajadah",
    brand: "Contoh: Buttonscarves / Rabbani",
    store: "Contoh: Tanah Abang / Official Store Shopee",
  },
  Perhiasan: {
    title: "Contoh: Set Kalung & Gelang Emas 17K",
    brand: "Contoh: Semar Nusantara / Frank & co.",
    store: "Contoh: Butik Emas / Mall",
  },
  Pakaian: {
    title: "Contoh: Kebaya / Kemeja Batik Couple",
    brand: "Contoh: Batik Keris / Desainer Lokal",
    store: "Contoh: Butik / Thamrin City",
  },
  "Skincare & Makeup": {
    title: "Contoh: Paket Skincare & Lipstik",
    brand: "Contoh: Laneige / Wardah / Somethinc",
    store: "Contoh: Sociolla / Sephora",
  },
  "Perawatan Tubuh": {
    title: "Contoh: Parfum EDP & Body Care Set",
    brand: "Contoh: Jo Malone / The Body Shop",
    store: "Contoh: Counter Resmi / Official Store",
  },
  "Tas & Sepatu": {
    title: "Contoh: Tas Pesta & Sepatu Heels",
    brand: "Contoh: Charles & Keith / Pedro",
    store: "Contoh: Store Resmi / Zalora",
  },
  Makanan: {
    title: "Contoh: Kue Kering & Hampers Buah",
    brand: "Contoh: The Harvest / Bakerzin",
    store: "Contoh: Outlet Bakery / Pasar Buah",
  },
  "Perlengkapan Rumah": {
    title: "Contoh: Set Bedcover & Sprei King Size",
    brand: "Contoh: Kintakun / King Koil",
    store: "Contoh: Informa / Tokopedia Official",
  },
  Lainnya: {
    title: "Contoh: Kotak Hantaran & Aksesori",
    brand: "Contoh: Custom / Pilihan Pasangan",
    store: "Contoh: Toko Hantaran / Marketplace",
  },
};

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

type SeserahanDetailFormProps = {
  categoryName: string;
  categories?: string[];
  allowCategorySelect?: boolean;
  initialData?: SeserahanItem | null;
  computedRealisasi?: number;
  onCancel: () => void;
  onCreateCategory?: (name: string) => void;
  onSave: (item: Omit<SeserahanItem, "id">) => void;
};

const CREATE_NEW_CATEGORY_VALUE = "__create_new_category__";

export default function SeserahanDetailForm({
  categoryName,
  categories = [],
  allowCategorySelect = false,
  initialData,
  computedRealisasi = 0,
  onCancel,
  onCreateCategory,
  onSave,
}: SeserahanDetailFormProps) {
  const initialCategory =
    initialData?.category || categoryName || categories[0] || "";
  const [selectedCategory, setSelectedCategory] = useState(
    categories.length === 0 && allowCategorySelect && !initialCategory
      ? CREATE_NEW_CATEGORY_VALUE
      : initialCategory
  );
  const [newCategoryName, setNewCategoryName] = useState("");
  // 1. Informasi Barang
  const [title, setTitle] = useState(initialData?.title ?? "");
  const [brand, setBrand] = useState(
    initialData?.brand && initialData.brand !== "-" ? initialData.brand : ""
  );
  const [description, setDescription] = useState(
    initialData?.description ?? ""
  );
  const [quantity, setQuantity] = useState(
    initialData?.quantity ? String(initialData.quantity) : "1"
  );
  const [unit, setUnit] = useState<SeserahanUnit>(initialData?.unit ?? "Set");

  // 2. Informasi Pembelian
  const [budgetText, setBudgetText] = useState(
    initialData?.estimate
      ? formatRupiahInput(String(initialData.estimate))
      : ""
  );
  const [store, setStore] = useState(initialData?.store ?? "");
  const [productUrl, setProductUrl] = useState(initialData?.productUrl ?? "");

  // 3. Persiapan
  const [status, setStatus] = useState<SeserahanStatus>(
    initialData?.status ??
      (initialData?.bought ? "Sudah Dibeli" : "Belum Dibeli")
  );
  const [pic, setPic] = useState(initialData?.pic ?? "");

  const isCreatingNewCategory =
    allowCategorySelect && selectedCategory === CREATE_NEW_CATEGORY_VALUE;
  const activeCategoryLabel = isCreatingNewCategory
    ? newCategoryName.trim() || "Kategori Baru"
    : selectedCategory || categoryName || "Seserahan";

  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const placeholders = CATEGORY_PLACEHOLDERS[activeCategoryLabel] ?? {
    title: `Contoh: Barang ${activeCategoryLabel}`,
    brand: "Contoh: Nama brand produk",
    store: "Contoh: Nama toko / marketplace",
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const resolvedCategory = isCreatingNewCategory
      ? newCategoryName.trim()
      : (selectedCategory || categoryName).trim();

    if (allowCategorySelect && !resolvedCategory) {
      setErrorMsg("Kategori seserahan wajib dipilih atau dibuat.");
      return;
    }

    if (!title.trim()) {
      setErrorMsg("Nama Barang wajib diisi.");
      return;
    }

    if (productUrl.trim()) {
      try {
        new URL(productUrl.trim());
      } catch {
        setErrorMsg("Format Link Produk harus berupa URL yang valid (contoh: https://...).");
        return;
      }
    }

    const parsedQty = Math.max(1, Number(quantity) || 1);
    const parsedBudget = parseRupiahInput(budgetText);
    const isBought =
      status === "Sudah Dibeli" ||
      status === "Sudah Dikemas" ||
      status === "Siap Diserahkan";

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
      title: title.trim(),
      brand: brand.trim() || "-",
      category: resolvedCategory,
      estimate: parsedBudget,
      bought: isBought,
      description: description.trim() || undefined,
      quantity: parsedQty,
      unit,
      store: store.trim() || undefined,
      productUrl: productUrl.trim() || undefined,
      status,
      pic: pic.trim() || undefined,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div>
        {/* Header Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-2xl border border-border bg-surface p-4 sm:p-5">
          <div className="min-w-0 flex-1">
            <h2 className="font-serif text-lg font-medium leading-snug text-foreground break-words sm:text-xl">
              {initialData ? "Edit Seserahan" : "Tambah Seserahan"} – Detail{" "}
              {activeCategoryLabel}
            </h2>
            <p className="mt-1 text-xs text-secondary-foreground">
              Lengkapi informasi barang, anggaran pembelian, dan status persiapan
              seserahan.
            </p>
          </div>

          <span className="inline-flex max-w-full shrink-0 items-center whitespace-nowrap rounded-full bg-status-ok-soft px-3 py-1 text-xs font-semibold text-status-ok">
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

      {/* Section 1: Informasi Barang */}
      <div className="rounded-2xl border border-border bg-surface p-5 sm:p-6">
        <div className="mb-5 border-b border-border pb-3">
          <h3 className="font-serif text-base font-medium text-foreground">
            Informasi Barang
          </h3>
          <p className="mt-0.5 text-xs text-secondary-foreground">
            Detail utama barang seserahan yang akan disiapkan.
          </p>
        </div>

        <div className="grid gap-4">
          {allowCategorySelect && (
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-foreground">
                  Kategori Seserahan <span className="text-accent-gold">*</span>
                </label>
                <select
                  value={selectedCategory}
                  onChange={(e) => {
                    setSelectedCategory(e.target.value);
                    if (errorMsg) setErrorMsg(null);
                  }}
                  className="w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm text-foreground outline-none focus:border-primary"
                >
                  {categories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                  <option value={CREATE_NEW_CATEGORY_VALUE}>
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
                    placeholder="Contoh: Tas & Dompet"
                    className="w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm text-foreground outline-none placeholder:text-muted-foreground focus:border-primary"
                  />
                </div>
              )}
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-foreground">
                Nama Barang <span className="text-accent-gold">*</span>
              </label>
              <input
                type="text"
                required
                autoFocus
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  if (errorMsg) setErrorMsg(null);
                }}
                placeholder={placeholders.title}
                className="w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm text-foreground outline-none placeholder:text-muted-foreground focus:border-primary"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-foreground">
                Brand
              </label>
              <input
                type="text"
                value={brand}
                onChange={(e) => setBrand(e.target.value)}
                placeholder={placeholders.brand}
                className="w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm text-foreground outline-none placeholder:text-muted-foreground focus:border-primary"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-foreground">
              Deskripsi
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Catatan warna, motif, ukuran, atau detail tambahan lainnya..."
              className="w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm text-foreground outline-none placeholder:text-muted-foreground focus:border-primary"
            />
          </div>

          {/* Jumlah & Satuan berdampingan dalam satu baris */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-foreground">
                Jumlah
              </label>
              <input
                type="number"
                min={1}
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                placeholder="1"
                className="w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm text-foreground outline-none placeholder:text-muted-foreground focus:border-primary"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-foreground">
                Satuan
              </label>
              <select
                value={unit}
                onChange={(e) => setUnit(e.target.value as SeserahanUnit)}
                className="w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm text-foreground outline-none focus:border-primary"
              >
                {UNIT_OPTIONS.map((u) => (
                  <option key={u} value={u}>
                    {u}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Section 2: Informasi Pembelian */}
      <div className="rounded-2xl border border-border bg-surface p-5 sm:p-6">
        <div className="mb-5 border-b border-border pb-3">
          <h3 className="font-serif text-base font-medium text-foreground">
            Informasi Pembelian
          </h3>
          <p className="mt-0.5 text-xs text-secondary-foreground">
            Perencanaan budget, realisasi biaya aktual, dan referensi toko.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-foreground">
              Budget (Estimasi)
            </label>
            <input
              type="text"
              inputMode="numeric"
              value={budgetText}
              onChange={(e) =>
                setBudgetText(formatRupiahInput(e.target.value))
              }
              placeholder="Rp 1.500.000"
              className="w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm text-foreground outline-none placeholder:text-muted-foreground focus:border-primary tabular-nums-wedding"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-foreground">
              Realisasi (Otomatis dari Pembayaran)
            </label>
            <input
              type="text"
              readOnly
              value={formatRupiahInput(String(computedRealisasi)) || "Rp 0"}
              className="w-full cursor-not-allowed rounded-xl border border-border bg-surface-muted px-4 py-2.5 text-sm font-semibold text-foreground outline-none tabular-nums-wedding"
            />
            <p className="mt-1 text-[11px] text-secondary-foreground">
              Dihitung otomatis dari transaksi di Anggaran → Pembayaran.
            </p>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-foreground">
              Toko / Tempat Pembelian
            </label>
            <input
              type="text"
              value={store}
              onChange={(e) => setStore(e.target.value)}
              placeholder={placeholders.store}
              className="w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm text-foreground outline-none placeholder:text-muted-foreground focus:border-primary"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-foreground">
              Link Produk <span className="font-normal text-secondary-foreground">(opsional)</span>
            </label>
            <input
              type="url"
              value={productUrl}
              onChange={(e) => setProductUrl(e.target.value)}
              placeholder="https://shopee.co.id/..."
              className="w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm text-foreground outline-none placeholder:text-muted-foreground focus:border-primary"
            />
          </div>
        </div>
      </div>

      {/* Section 3: Persiapan */}
      <div className="rounded-2xl border border-border bg-surface p-5 sm:p-6">
        <div className="mb-5 border-b border-border pb-3">
          <h3 className="font-serif text-base font-medium text-foreground">
            Persiapan
          </h3>
          <p className="mt-0.5 text-xs text-secondary-foreground">
            Status pengadaan dan penanggung jawab pengurusan seserahan.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-foreground">
              Status
            </label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as SeserahanStatus)}
              className="w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm text-foreground outline-none focus:border-primary"
            >
              {STATUS_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-foreground">
              Penanggung Jawab
            </label>
            <input
              type="text"
              value={pic}
              onChange={(e) => setPic(e.target.value)}
              placeholder="Contoh: Adam / Hawa / Ibu"
              className="w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm text-foreground outline-none placeholder:text-muted-foreground focus:border-primary"
            />
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-wrap items-center justify-end gap-3">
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
          Simpan Seserahan
        </motion.button>
      </div>
    </form>
  );
}
