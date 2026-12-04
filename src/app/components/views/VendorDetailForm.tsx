"use client";

import { useState } from "react";
import { VendorItem, VendorStatus } from "../../data/planner";
import { ChevronLeftIcon } from "../IosIcons";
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
  initialData?: VendorItem | null;
  onCancel: () => void;
  onSave: (item: Omit<VendorItem, "id">) => void;
};

export default function VendorDetailForm({
  categoryName,
  initialData,
  onCancel,
  onSave,
}: VendorDetailFormProps) {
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

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setErrorMsg("Nama Vendor wajib diisi.");
      return;
    }

    setErrorMsg(null);
    onSave({
      name: name.trim(),
      category: categoryName,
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
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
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
              Kembali ke {categoryName}
            </motion.button>
            <h2 className="text-xl font-bold text-[#0F3D2E]">
              {initialData ? "Edit Vendor" : "Tambah Vendor"} – {categoryName}
            </h2>
            <p className="mt-1 text-xs text-[#556B5C]">
              Catat informasi vendor, detail paket, harga, dan status pemesanan.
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

      {/* Informasi Vendor */}
      <div className="rounded-3xl border border-[#DCE6DA] bg-white p-6 shadow-xs">
        <div className="mb-5 border-b border-[#E8EFE6] pb-3">
          <h3 className="text-base font-bold text-[#0F3D2E]">
            Informasi Vendor
          </h3>
        </div>

        <div className="grid gap-4">
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-xs font-semibold text-[#0F3D2E]">
                Nama Vendor <span className="text-[#D4AF37]">*</span>
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (errorMsg) setErrorMsg(null);
                }}
                placeholder={`Contoh: Vendor ${categoryName} Pilihan`}
                className="w-full rounded-xl border border-[#DCE6DA] bg-[#FAF9F6] px-4 py-2.5 text-sm text-[#0F3D2E] outline-none focus:border-[#0F3D2E]"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#0F3D2E]">
                Rating (1 - 5)
              </label>
              <input
                type="number"
                step="0.1"
                min={1}
                max={5}
                value={rating}
                onChange={(e) => setRating(e.target.value)}
                className="w-full rounded-xl border border-[#DCE6DA] bg-[#FAF9F6] px-4 py-2.5 text-sm text-[#0F3D2E] outline-none focus:border-[#0F3D2E]"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#0F3D2E]">
              Kontak / WhatsApp
            </label>
            <input
              type="text"
              value={contact}
              onChange={(e) => setContact(e.target.value)}
              placeholder="Contoh: 0812-3456-7890"
              className="w-full rounded-xl border border-[#DCE6DA] bg-[#FAF9F6] px-4 py-2.5 text-sm text-[#0F3D2E] outline-none focus:border-[#0F3D2E]"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#0F3D2E]">
              Detail Paket
            </label>
            <textarea
              rows={3}
              value={packageDetail}
              onChange={(e) => setPackageDetail(e.target.value)}
              placeholder="Rincian fasilitas atau paket yang ditawarkan..."
              className="w-full rounded-xl border border-[#DCE6DA] bg-[#FAF9F6] px-4 py-2.5 text-sm text-[#0F3D2E] outline-none focus:border-[#0F3D2E]"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#0F3D2E]">
              Catatan Tambahan
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Contoh: Bonus free test food / jadwal DP..."
              className="w-full rounded-xl border border-[#DCE6DA] bg-[#FAF9F6] px-4 py-2.5 text-sm text-[#0F3D2E] outline-none focus:border-[#0F3D2E]"
            />
          </div>
        </div>
      </div>

      {/* Biaya & Status */}
      <div className="rounded-3xl border border-[#DCE6DA] bg-white p-6 shadow-xs">
        <div className="mb-5 border-b border-[#E8EFE6] pb-3">
          <h3 className="text-base font-bold text-[#0F3D2E]">
            Biaya &amp; Status Pemesanan
          </h3>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#0F3D2E]">
              Harga Paket
            </label>
            <input
              type="text"
              inputMode="numeric"
              value={priceText}
              onChange={(e) => setPriceText(formatRupiahInput(e.target.value))}
              placeholder="Rp 15.000.000"
              className="w-full rounded-xl border border-[#DCE6DA] bg-[#FAF9F6] px-4 py-2.5 text-sm text-[#0F3D2E] outline-none focus:border-[#0F3D2E]"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#0F3D2E]">
              Status
            </label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as VendorStatus)}
              className="w-full rounded-xl border border-[#DCE6DA] bg-[#FAF9F6] px-4 py-2.5 text-sm text-[#0F3D2E] outline-none focus:border-[#0F3D2E]"
            >
              {VENDOR_STATUS_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-5 text-xs font-medium text-[#0F3D2E]">
          <label className="flex cursor-pointer items-center gap-2">
            <input
              type="checkbox"
              checked={favorite}
              onChange={(e) => setFavorite(e.target.checked)}
              className="h-4 w-4 accent-[#0F3D2E]"
            />
            Tandai sebagai Vendor Favorit
          </label>
          <label className="flex cursor-pointer items-center gap-2">
            <input
              type="checkbox"
              checked={inBudget}
              onChange={(e) => setInBudget(e.target.checked)}
              className="h-4 w-4 accent-[#0F3D2E]"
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
          Simpan Vendor
        </motion.button>
      </div>
    </form>
  );
}
