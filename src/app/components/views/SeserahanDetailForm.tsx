"use client";

import { useState } from "react";
import {
  SeserahanItem,
  SeserahanStatus,
  SeserahanUnit,
} from "../../data/planner";
import { ChevronLeftIcon } from "../IosIcons";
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
  initialData?: SeserahanItem | null;
  computedRealisasi?: number;
  onCancel: () => void;
  onSave: (item: Omit<SeserahanItem, "id">) => void;
};

export default function SeserahanDetailForm({
  categoryName,
  initialData,
  computedRealisasi = 0,
  onCancel,
  onSave,
}: SeserahanDetailFormProps) {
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

  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const placeholders = CATEGORY_PLACEHOLDERS[categoryName] ?? {
    title: `Contoh: Barang ${categoryName}`,
    brand: "Contoh: Nama brand produk",
    store: "Contoh: Nama toko / marketplace",
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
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

    setErrorMsg(null);
    onSave({
      title: title.trim(),
      brand: brand.trim() || "-",
      category: categoryName,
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
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        {/* Header Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-[#DCE6DA] bg-white p-6 shadow-xs">
          <div>
            <motion.button
              type="button"
              onClick={onCancel}
              whileTap={{ scale: 0.97 }}
              transition={MOTION_TRANSITIONS.micro}
              className="mb-2 inline-flex items-center gap-1.5 text-xs font-semibold text-[#6B8F71] transition hover:text-[#0F3D2E]"
            >
              <ChevronLeftIcon className="h-3.5 w-3.5" />
              Kembali ke Daftar Seserahan
            </motion.button>
            <h2 className="text-xl font-bold text-[#0F3D2E]">
              {initialData ? "Edit Seserahan" : "Tambah Seserahan"} – Detail{" "}
              {categoryName}
            </h2>
            <p className="mt-1 text-xs text-[#556B5C]">
              Lengkapi informasi barang, anggaran pembelian, dan status persiapan
              seserahan.
            </p>
          </div>

          <span className="rounded-full bg-[#E8EFE6] px-3.5 py-1.5 text-xs font-semibold text-[#0F3D2E]">
            {categoryName}
          </span>
        </div>

        <AnimatedCollapse isOpen={Boolean(errorMsg)}>
          <div className="pt-6">
            <div className="rounded-2xl border border-[#D4AF37] bg-[#FAF9F6] px-4 py-3 text-xs font-semibold text-[#0F3D2E]">
              {errorMsg}
            </div>
          </div>
        </AnimatedCollapse>
      </div>

      {/* Section 1: Informasi Barang */}
      <div className="rounded-3xl border border-[#DCE6DA] bg-white p-6 shadow-xs">
        <div className="mb-5 border-b border-[#E8EFE6] pb-3">
          <h3 className="text-base font-bold text-[#0F3D2E]">
            Informasi Barang
          </h3>
          <p className="mt-0.5 text-xs text-[#6B8F71]">
            Detail utama barang seserahan yang akan disiapkan.
          </p>
        </div>

        <div className="grid gap-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#0F3D2E]">
                Nama Barang <span className="text-[#D4AF37]">*</span>
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  if (errorMsg) setErrorMsg(null);
                }}
                placeholder={placeholders.title}
                className="w-full rounded-xl border border-[#DCE6DA] bg-[#FAF9F6] px-4 py-2.5 text-sm text-[#0F3D2E] outline-none placeholder:text-[#6B8F71]/70 focus:border-[#0F3D2E]"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#0F3D2E]">
                Brand
              </label>
              <input
                type="text"
                value={brand}
                onChange={(e) => setBrand(e.target.value)}
                placeholder={placeholders.brand}
                className="w-full rounded-xl border border-[#DCE6DA] bg-[#FAF9F6] px-4 py-2.5 text-sm text-[#0F3D2E] outline-none placeholder:text-[#6B8F71]/70 focus:border-[#0F3D2E]"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#0F3D2E]">
              Deskripsi
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Catatan warna, motif, ukuran, atau detail tambahan lainnya..."
              className="w-full rounded-xl border border-[#DCE6DA] bg-[#FAF9F6] px-4 py-2.5 text-sm text-[#0F3D2E] outline-none placeholder:text-[#6B8F71]/70 focus:border-[#0F3D2E]"
            />
          </div>

          {/* Jumlah & Satuan berdampingan dalam satu baris */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#0F3D2E]">
                Jumlah
              </label>
              <input
                type="number"
                min={1}
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                placeholder="1"
                className="w-full rounded-xl border border-[#DCE6DA] bg-[#FAF9F6] px-4 py-2.5 text-sm text-[#0F3D2E] outline-none placeholder:text-[#6B8F71]/70 focus:border-[#0F3D2E]"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#0F3D2E]">
                Satuan
              </label>
              <select
                value={unit}
                onChange={(e) => setUnit(e.target.value as SeserahanUnit)}
                className="w-full rounded-xl border border-[#DCE6DA] bg-[#FAF9F6] px-4 py-2.5 text-sm text-[#0F3D2E] outline-none focus:border-[#0F3D2E]"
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
      <div className="rounded-3xl border border-[#DCE6DA] bg-white p-6 shadow-xs">
        <div className="mb-5 border-b border-[#E8EFE6] pb-3">
          <h3 className="text-base font-bold text-[#0F3D2E]">
            Informasi Pembelian
          </h3>
          <p className="mt-0.5 text-xs text-[#6B8F71]">
            Perencanaan budget, realisasi biaya aktual, dan referensi toko.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#0F3D2E]">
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
              className="w-full rounded-xl border border-[#DCE6DA] bg-[#FAF9F6] px-4 py-2.5 text-sm text-[#0F3D2E] outline-none placeholder:text-[#6B8F71]/70 focus:border-[#0F3D2E]"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#0F3D2E]">
              Realisasi (Otomatis dari Pembayaran)
            </label>
            <input
              type="text"
              readOnly
              value={formatRupiahInput(String(computedRealisasi)) || "Rp 0"}
              className="w-full cursor-not-allowed rounded-xl border border-[#DCE6DA] bg-[#E8EFE6]/60 px-4 py-2.5 text-sm font-semibold text-[#0F3D2E] outline-none"
            />
            <p className="mt-1 text-[11px] text-[#6B8F71]">
              Dihitung otomatis dari transaksi di Anggaran → Pembayaran.
            </p>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#0F3D2E]">
              Toko / Tempat Pembelian
            </label>
            <input
              type="text"
              value={store}
              onChange={(e) => setStore(e.target.value)}
              placeholder={placeholders.store}
              className="w-full rounded-xl border border-[#DCE6DA] bg-[#FAF9F6] px-4 py-2.5 text-sm text-[#0F3D2E] outline-none placeholder:text-[#6B8F71]/70 focus:border-[#0F3D2E]"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#0F3D2E]">
              Link Produk <span className="font-normal text-[#6B8F71]">(opsional)</span>
            </label>
            <input
              type="url"
              value={productUrl}
              onChange={(e) => setProductUrl(e.target.value)}
              placeholder="https://shopee.co.id/..."
              className="w-full rounded-xl border border-[#DCE6DA] bg-[#FAF9F6] px-4 py-2.5 text-sm text-[#0F3D2E] outline-none placeholder:text-[#6B8F71]/70 focus:border-[#0F3D2E]"
            />
          </div>
        </div>
      </div>

      {/* Section 3: Persiapan */}
      <div className="rounded-3xl border border-[#DCE6DA] bg-white p-6 shadow-xs">
        <div className="mb-5 border-b border-[#E8EFE6] pb-3">
          <h3 className="text-base font-bold text-[#0F3D2E]">Persiapan</h3>
          <p className="mt-0.5 text-xs text-[#6B8F71]">
            Status pengadaan dan penanggung jawab pengurusan seserahan.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#0F3D2E]">
              Status
            </label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as SeserahanStatus)}
              className="w-full rounded-xl border border-[#DCE6DA] bg-[#FAF9F6] px-4 py-2.5 text-sm text-[#0F3D2E] outline-none focus:border-[#0F3D2E]"
            >
              {STATUS_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#0F3D2E]">
              Penanggung Jawab
            </label>
            <input
              type="text"
              value={pic}
              onChange={(e) => setPic(e.target.value)}
              placeholder="Contoh: Adam / Hawa / Ibu"
              className="w-full rounded-xl border border-[#DCE6DA] bg-[#FAF9F6] px-4 py-2.5 text-sm text-[#0F3D2E] outline-none placeholder:text-[#6B8F71]/70 focus:border-[#0F3D2E]"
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
          className="rounded-xl border border-[#DCE6DA] bg-white px-6 py-2.5 text-sm font-semibold text-[#556B5C] transition hover:bg-[#E8EFE6] hover:text-[#0F3D2E]"
        >
          Batal
        </motion.button>
        <motion.button
          type="submit"
          whileTap={{ scale: 0.97 }}
          transition={MOTION_TRANSITIONS.micro}
          className="rounded-xl bg-[#0F3D2E] px-6 py-2.5 text-sm font-semibold text-[#FAF9F6] transition hover:bg-[#184F3C]"
        >
          Simpan Seserahan
        </motion.button>
      </div>
    </form>
  );
}
