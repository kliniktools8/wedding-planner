"use client";

import { useState, type ReactNode } from "react";
import {
  BudgetItem,
  BudgetPlan,
  PaymentMethod,
  PaymentTransaction,
  SeserahanItem,
  SeserahanStatus,
  TaskItem,
  TransactionSourceType,
  VendorItem,
  formatRupiah,
} from "../../data/planner";
import {
  BagIcon,
  CheckCircleIcon,
  CubeIcon,
  DashedCircleIcon,
  EditIcon,
  PackageCheckIcon,
  TrashIcon,
} from "../IosIcons";
import SeserahanDetailForm from "./SeserahanDetailForm";

const PAYMENT_METHODS: PaymentMethod[] = [
  "Transfer Bank",
  "QRIS",
  "E-Wallet",
  "Cash",
  "Kartu Kredit",
];

function getTodayDateString() {
  return new Date().toISOString().slice(0, 10);
}

const SOURCE_FILTERS: {
  id: "all" | TransactionSourceType;
  label: string;
}[] = [
  { id: "all", label: "Semua" },
  { id: "vendor", label: "Vendor" },
  { id: "seserahan", label: "Seserahan" },
  { id: "activity", label: "Aktivitas" },
  { id: "other", label: "Lainnya" },
];

/* ---------------- ANGGARAN ---------------- */
type AnggaranViewProps = {
  targetBudget: number;
  collectedFund: number;
  onUpdateTargetBudget: (amount: number) => void;
  onUpdateCollectedFund: (amount: number) => void;
  budgets: BudgetItem[];
  seserahanItems: SeserahanItem[];
  payments: PaymentTransaction[];
  tasks: TaskItem[];
  vendors: VendorItem[];
  vendorCategories: string[];
  seserahanCategories: string[];
  taskCategories: string[];
  onAddBudget: (item: Omit<BudgetItem, "id">) => void;
  onUpdateBudget: (id: string, item: Omit<BudgetItem, "id">) => void;
  onTogglePaid: (id: string) => void;
  onDeleteBudget: (id: string) => void;
  onAddPayment: (
    tx: Omit<PaymentTransaction, "id" | "createdAt" | "updatedAt">
  ) => void;
  onUpdatePayment: (
    id: string,
    tx: Omit<PaymentTransaction, "id" | "createdAt" | "updatedAt">
  ) => void;
  onDeletePayment: (id: string) => void;
  onGoToSeserahan: () => void;
};

export function AnggaranView({
  targetBudget,
  collectedFund,
  onUpdateTargetBudget,
  onUpdateCollectedFund,
  budgets,
  seserahanItems,
  payments,
  tasks,
  vendors,
  vendorCategories,
  seserahanCategories,
  taskCategories,
  onAddBudget,
  onUpdateBudget,
  onTogglePaid,
  onDeleteBudget,
  onAddPayment,
  onUpdatePayment,
  onDeletePayment,
  onGoToSeserahan,
}: AnggaranViewProps) {
  const [subTab, setSubTab] = useState<"budgeting" | "dana" | "pembayaran">(
    "budgeting"
  );
  const [activePlan, setActivePlan] = useState<BudgetPlan>("Plan A");
  const [search, setSearch] = useState("");
  const [editingTarget, setEditingTarget] = useState(false);
  const [targetInput, setTargetInput] = useState(String(targetBudget));
  const [fundInput, setFundInput] = useState(String(collectedFund));

  const [showAdd, setShowAdd] = useState(false);
  const [title, setTitle] = useState("");
  const [vendor, setVendor] = useState("");
  const [amount, setAmount] = useState("");

  const [editingBudgetId, setEditingBudgetId] = useState<string | null>(null);
  const [editBudgetTitle, setEditBudgetTitle] = useState("");
  const [editBudgetVendor, setEditBudgetVendor] = useState("");
  const [editBudgetAmount, setEditBudgetAmount] = useState("");

  // Payment Transaction Form & Filter State
  const [sourceFilter, setSourceFilter] = useState<
    "all" | TransactionSourceType
  >("all");
  const [editingTxId, setEditingTxId] = useState<string | null>(null);
  const [txSourceType, setTxSourceType] =
    useState<TransactionSourceType>("vendor");
  const [txRelatedCategory, setTxRelatedCategory] = useState("");
  const [txVendorId, setTxVendorId] = useState("");
  const [txSeserahanId, setTxSeserahanId] = useState("");
  const [txActivityId, setTxActivityId] = useState("");
  const [txTitle, setTxTitle] = useState("");
  const [txAmount, setTxAmount] = useState("");
  const [txDate, setTxDate] = useState(getTodayDateString);
  const [txMethod, setTxMethod] = useState<PaymentMethod>("Transfer Bank");
  const [txNotes, setTxNotes] = useState("");
  const [autoFilledTitle, setAutoFilledTitle] = useState(false);
  const [autoFilledAmount, setAutoFilledAmount] = useState(false);
  const [txError, setTxError] = useState<string | null>(null);

  // Automatic Seserahan Budget Rollup
  const seserahanTotalBudget = seserahanItems.reduce(
    (sum, item) => sum + item.estimate,
    0
  );
  const showSeserahanRow =
    activePlan === "Plan A" &&
    ("seserahan".includes(search.toLowerCase()) ||
      "otomatis".includes(search.toLowerCase()) ||
      !search.trim());

  const planItems = budgets.filter(
    (b) =>
      b.plan === activePlan &&
      (b.title.toLowerCase().includes(search.toLowerCase()) ||
        b.vendor.toLowerCase().includes(search.toLowerCase()))
  );

  const manualPlanTotal = budgets
    .filter((b) => b.plan === activePlan)
    .reduce((sum, b) => sum + b.amount, 0);

  // Include Seserahan rollup in Plan A total estimation
  const planTotal =
    activePlan === "Plan A"
      ? manualPlanTotal + seserahanTotalBudget
      : manualPlanTotal;

  const totalRealisasi = payments.reduce((sum, p) => sum + p.amount, 0);
  const vendorRealisasi = payments
    .filter((p) => p.sourceType === "vendor")
    .reduce((sum, p) => sum + p.amount, 0);
  const seserahanRealisasi = payments
    .filter((p) => p.sourceType === "seserahan" || Boolean(p.seserahanItemId))
    .reduce((sum, p) => sum + p.amount, 0);
  const activityRealisasi = payments
    .filter((p) => p.sourceType === "activity")
    .reduce((sum, p) => sum + p.amount, 0);
  const otherRealisasi = payments
    .filter((p) => p.sourceType === "other")
    .reduce((sum, p) => sum + p.amount, 0);

  const filteredPayments =
    sourceFilter === "all"
      ? payments
      : payments.filter((p) => p.sourceType === sourceFilter);

  const usedPct =
    targetBudget > 0
      ? Math.min(100, Math.round((planTotal / targetBudget) * 100))
      : 0;
  const remainingTarget = targetBudget - planTotal;
  const remainingAfterRealisasi = targetBudget - totalRealisasi;

  const shortageFund = Math.max(0, targetBudget - collectedFund);
  const fundPct =
    targetBudget > 0
      ? Math.min(100, Math.round((collectedFund / targetBudget) * 100))
      : 0;

  const handleSaveTarget = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateTargetBudget(Math.max(0, Number(targetInput) || 0));
    setEditingTarget(false);
  };

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const num = Number(amount);
    if (!title.trim() || !num || num <= 0) return;
    onAddBudget({
      title: title.trim(),
      vendor: vendor.trim() || "-",
      category: title.trim(),
      amount: num,
      plan: activePlan,
      paid: false,
    });
    setTitle("");
    setVendor("");
    setAmount("");
    setShowAdd(false);
  };

  const resetTxForm = () => {
    setEditingTxId(null);
    setTxSourceType("vendor");
    setTxRelatedCategory("");
    setTxVendorId("");
    setTxSeserahanId("");
    setTxActivityId("");
    setTxTitle("");
    setTxAmount("");
    setTxDate(getTodayDateString());
    setTxMethod("Transfer Bank");
    setTxNotes("");
    setAutoFilledTitle(false);
    setAutoFilledAmount(false);
    setTxError(null);
  };

  const handleSourceChange = (next: TransactionSourceType) => {
    setTxSourceType(next);
    setTxRelatedCategory("");
    setTxVendorId("");
    setTxSeserahanId("");
    setTxActivityId("");
    if (autoFilledTitle) setTxTitle("");
    if (autoFilledAmount) setTxAmount("");
    setAutoFilledTitle(false);
    setAutoFilledAmount(false);
    setTxError(null);
  };

  const handleRelatedCategoryChange = (cat: string) => {
    setTxRelatedCategory(cat);
    setTxVendorId("");
    setTxSeserahanId("");
    setTxActivityId("");
    if (autoFilledTitle) setTxTitle("");
    if (autoFilledAmount) setTxAmount("");
    setAutoFilledTitle(false);
    setAutoFilledAmount(false);
    setTxError(null);
  };

  const handleSelectVendor = (vendorId: string) => {
    setTxVendorId(vendorId);
    const v = vendors.find((item) => item.id === vendorId);
    if (!v) return;
    const paidSoFar = payments
      .filter((p) => p.vendorId === v.id && p.id !== editingTxId)
      .reduce((sum, p) => sum + p.amount, 0);
    const remaining = Math.max(0, v.price - paidSoFar);
    setTxTitle(v.name);
    setAutoFilledTitle(true);
    if (remaining > 0) {
      setTxAmount(String(remaining));
      setAutoFilledAmount(true);
    } else {
      setTxAmount("");
      setAutoFilledAmount(false);
    }
    setTxError(null);
  };

  const handleSelectSeserahan = (itemId: string) => {
    setTxSeserahanId(itemId);
    const s = seserahanItems.find((item) => item.id === itemId);
    if (!s) return;
    const paidSoFar = payments
      .filter((p) => p.seserahanItemId === s.id && p.id !== editingTxId)
      .reduce((sum, p) => sum + p.amount, 0);
    const remaining = Math.max(0, s.estimate - paidSoFar);
    setTxTitle(s.title);
    setAutoFilledTitle(true);
    if (remaining > 0) {
      setTxAmount(String(remaining));
      setAutoFilledAmount(true);
    } else {
      setTxAmount("");
      setAutoFilledAmount(false);
    }
    setTxError(null);
  };

  const handleSelectActivity = (activityId: string) => {
    setTxActivityId(activityId);
    const t = tasks.find((item) => item.id === activityId);
    if (!t) return;
    setTxTitle(t.title);
    setAutoFilledTitle(true);

    const linkedBudget = t.budgetItemId
      ? budgets.find((b) => b.id === t.budgetItemId)
      : undefined;
    if (linkedBudget) {
      const paidSoFar = payments
        .filter(
          (p) => p.budgetItemId === linkedBudget.id && p.id !== editingTxId
        )
        .reduce((sum, p) => sum + p.amount, 0);
      const remaining = Math.max(0, linkedBudget.amount - paidSoFar);
      if (remaining > 0) {
        setTxAmount(String(remaining));
        setAutoFilledAmount(true);
      } else {
        setTxAmount("");
        setAutoFilledAmount(false);
      }
    } else {
      setTxAmount("");
      setAutoFilledAmount(false);
    }
    setTxError(null);
  };

  const handleTxSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const num = Number(txAmount);
    if (!txTitle.trim()) {
      setTxError("Nama pembayaran wajib diisi.");
      return;
    }
    if (!num || num <= 0) {
      setTxError("Nominal pembayaran harus lebih dari 0.");
      return;
    }
    if (txSourceType === "vendor" && (!txRelatedCategory || !txVendorId)) {
      setTxError("Pilih kategori dan vendor terkait terlebih dahulu.");
      return;
    }
    if (
      txSourceType === "seserahan" &&
      (!txRelatedCategory || !txSeserahanId)
    ) {
      setTxError("Pilih kategori dan barang seserahan terkait terlebih dahulu.");
      return;
    }
    if (txSourceType === "activity" && (!txRelatedCategory || !txActivityId)) {
      setTxError("Pilih kategori dan aktivitas terkait terlebih dahulu.");
      return;
    }

    let resolvedCategory = "Lainnya";
    let resolvedBudgetItemId: string | undefined;

    if (txSourceType === "vendor") {
      const v = vendors.find((item) => item.id === txVendorId);
      resolvedCategory = v?.category ?? txRelatedCategory ?? "Vendor";
      const linkedBudget = budgets.find((b) => b.id === `bud-ven-${txVendorId}`);
      resolvedBudgetItemId = linkedBudget?.id;
    } else if (txSourceType === "seserahan") {
      resolvedCategory = "Seserahan";
    } else if (txSourceType === "activity") {
      const act = tasks.find((t) => t.id === txActivityId);
      resolvedCategory = act?.category ?? txRelatedCategory ?? "Aktivitas";
      resolvedBudgetItemId = act?.budgetItemId;
    }

    const payload: Omit<PaymentTransaction, "id" | "createdAt" | "updatedAt"> =
      {
        sourceType: txSourceType,
        category: resolvedCategory,
        vendorId: txSourceType === "vendor" ? txVendorId : undefined,
        seserahanItemId:
          txSourceType === "seserahan" ? txSeserahanId : undefined,
        activityId: txSourceType === "activity" ? txActivityId : undefined,
        budgetItemId: resolvedBudgetItemId,
        title: txTitle.trim(),
        amount: num,
        date: txDate || getTodayDateString(),
        method: txMethod,
        notes: txNotes.trim() || undefined,
      };

    if (editingTxId) {
      onUpdatePayment(editingTxId, payload);
    } else {
      onAddPayment(payload);
    }
    resetTxForm();
  };

  const startEditTx = (tx: PaymentTransaction) => {
    const src = tx.sourceType ?? "other";
    setEditingTxId(tx.id);
    setTxSourceType(src);

    if (src === "vendor") {
      const v = vendors.find((item) => item.id === tx.vendorId);
      setTxRelatedCategory(v?.category ?? tx.category);
    } else if (src === "seserahan") {
      const s = seserahanItems.find((item) => item.id === tx.seserahanItemId);
      setTxRelatedCategory(s?.category ?? "");
    } else if (src === "activity") {
      const a = tasks.find((item) => item.id === tx.activityId);
      setTxRelatedCategory(a?.category ?? tx.category);
    } else {
      setTxRelatedCategory("");
    }

    setTxVendorId(tx.vendorId ?? "");
    setTxSeserahanId(tx.seserahanItemId ?? "");
    setTxActivityId(tx.activityId ?? "");
    setTxTitle(tx.title);
    setTxAmount(String(tx.amount));
    setTxDate(tx.date);
    setTxMethod(tx.method);
    setTxNotes(tx.notes ?? "");
    setAutoFilledTitle(false);
    setAutoFilledAmount(false);
    setTxError(null);
  };

  return (
    <div className="space-y-6">
      {/* Sub-tabs */}
      <div className="flex flex-wrap gap-2 border-b border-[#DCE6DA] pb-3">
        {(
          [
            { id: "budgeting", label: "BUDGETING" },
            { id: "dana", label: "DANA NIKAH" },
            { id: "pembayaran", label: "PEMBAYARAN" },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setSubTab(tab.id)}
            className={`rounded-xl px-4 py-2 text-xs font-semibold tracking-wide transition ${
              subTab === tab.id
                ? "bg-[#0F3D2E] text-white"
                : "text-[#556B5C] hover:bg-[#E8EFE6]"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {subTab === "budgeting" && (
        <>
          

{/* Top 2 Summary Cards */}
<div className="grid w-full min-w-0 grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4">
  {/* Target Budget Card */}
  <div className="flex min-w-0 flex-col rounded-3xl bg-gradient-to-br from-[#0F3D2E] via-[#184F3C] to-[#0F3D2E] p-2.5 text-white shadow-sm sm:p-4">
    <div className="flex min-w-0 flex-wrap items-center justify-between gap-1">
      <p className="text-[9px] font-semibold uppercase tracking-wide text-[#E8EFE6]/85 sm:text-[11px]">
        Target Budget
      </p>
      <button
        type="button"
        onClick={() => {
          setTargetInput(String(targetBudget));
          setEditingTarget((p) => !p);
        }}
        className="shrink-0 rounded-full bg-white/15 px-2 py-1 text-[9px] font-semibold hover:bg-white/25 sm:px-3 sm:py-1.5 sm:text-[11px]"
      >
        Atur ✎
      </button>
    </div>

    {editingTarget ? (
      <form onSubmit={handleSaveTarget} className="mt-3 flex min-w-0 flex-col gap-2">
        <input
          type="number"
          value={targetInput}
          onChange={(e) => setTargetInput(e.target.value)}
          className="w-full min-w-0 rounded-lg bg-white/15 px-2 py-2 text-xs text-white outline-none sm:text-sm"
        />
        <button
          type="submit"
          className="rounded-lg bg-white px-2 py-2 text-[10px] font-semibold text-[#0F3D2E] sm:text-xs"
        >
          Simpan
        </button>
      </form>
    ) : (
      <p className="mt-3 break-all text-base font-bold leading-tight sm:text-2xl">
        {formatRupiah(targetBudget)}
      </p>
    )}

    <div className="mt-auto pt-4">
      <div className="h-1.5 overflow-hidden rounded-full bg-white/20">
        <div
          className="h-full rounded-full bg-white transition-all"
          style={{ width: `${usedPct}%` }}
        />
      </div>
      <p className="mt-2 text-[9px] font-semibold text-[#E8EFE6]/90 sm:text-[11px]">
        {usedPct}% DIALOKASIKAN
      </p>
      <p className="mt-1 break-words text-[9px] leading-relaxed text-[#E8EFE6]/90 sm:text-xs">
        Realisasi: {formatRupiah(totalRealisasi)}
      </p>
      <p className="break-words text-[9px] leading-relaxed text-[#E8EFE6]/90 sm:text-xs">
        Sisa: {formatRupiah(Math.max(0, remainingAfterRealisasi))}
      </p>
    </div>
  </div>

 {/* Estimasi Biaya Card */}
<div className="flex min-w-0 flex-col justify-between rounded-3xl border border-[#DCE6DA] bg-white p-2.5 shadow-xs sm:p-4">
  <p className="break-words text-[9px] font-semibold uppercase tracking-wide text-[#6B8F71] sm:text-[11px]">
    Estimasi Biaya ({activePlan})
  </p>

    <span className="mt-2 w-fit max-w-full break-words rounded-full bg-[#E8EFE6] px-2 py-1 text-[9px] font-semibold text-[#0F3D2E] sm:text-xs">
      {remainingTarget >= 0
        ? `Sisa ${formatRupiah(remainingTarget)}`
        : `Over ${formatRupiah(Math.abs(remainingTarget))}`}
    </span>

    <p className="mt-3 break-all text-base font-bold leading-tight text-[#0F3D2E] sm:text-2xl">
      {formatRupiah(planTotal)}
    </p>

    <div className="mt-auto border-t border-[#E8EFE6] pt-3">
      <p className="break-words text-[9px] leading-relaxed text-[#6B8F71] sm:text-xs">
        Termasuk Rekap Seserahan:
      </p>
      <p className="mt-1 break-all text-[10px] font-bold text-[#0F3D2E] sm:text-sm">
        {activePlan === "Plan A"
          ? formatRupiah(seserahanTotalBudget)
          : formatRupiah(0)}
      </p>
      <span className="mt-2 inline-block max-w-full break-words rounded-full bg-[#E8EFE6] px-2 py-1 text-[9px] font-semibold text-[#0F3D2E] sm:text-xs">
        {remainingTarget >= 0 ? "Surplus Aman" : "Perlu Penyesuaian"}
      </span>
    </div>
  </div>
</div>

          {/* Plan Tabs & Search */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex gap-2">
              {(["Plan A", "Plan B"] as const).map((plan) => (
                <button
                  key={plan}
                  type="button"
                  onClick={() => setActivePlan(plan)}
                  className={`rounded-xl px-4 py-2 text-xs font-semibold transition ${
                    activePlan === plan
                      ? "bg-[#0F3D2E] text-white"
                      : "border border-[#DCE6DA] bg-white text-[#556B5C] hover:bg-[#E8EFE6]"
                  }`}
                >
                  {plan === "Plan B" ? "Plan B (Grand Ballroom)" : "Plan A"}
                </button>
              ))}
            </div>

            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari kebutuhan..."
              className="w-full rounded-xl border border-[#DCE6DA] bg-white px-4 py-2 text-xs outline-none focus:border-[#0F3D2E] sm:w-64"
            />
          </div>

          {/* Budget Table */}
          <div className="min-w-0 overflow-hidden rounded-3xl border border-[#DCE6DA] bg-white shadow-xs">
  <div className="w-full overflow-x-auto">
    <table className="w-full min-w-[760px] text-left text-sm">
                <thead className="border-b border-[#DCE6DA] bg-[#FAF9F6] text-[11px] font-semibold tracking-wider text-[#6B8F71] uppercase">
                  <tr>
                    <th className="px-6 py-3.5">Kebutuhan</th>
                    <th className="px-6 py-3.5">Vendor / Sumber</th>
                    <th className="px-6 py-3.5 text-right">Budget</th>
                    <th className="px-6 py-3.5 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E8EFE6]">
                  {/* Single Automatic Rollup Row for Seserahan */}
                  {showSeserahanRow && (
                    <tr className="bg-[#FAF9F6]/70 hover:bg-[#E8EFE6]/40">
                      <td className="px-6 py-3.5 font-semibold text-[#0F3D2E]">
                        <div className="flex shrink-0 items-center gap-1 sm:gap-2">
                          <span>Seserahan</span>
                          <span className="rounded-full bg-[#E8EFE6] px-2 py-0.5 text-[10px] font-semibold text-[#0F3D2E]">
                            Otomatis
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-3.5 text-xs text-[#556B5C]">
                        Rekap {seserahanItems.length} barang seserahan
                        (Realisasi: {formatRupiah(seserahanRealisasi)})
                      </td>
                      <td className="px-6 py-3.5 text-right font-semibold text-[#0F3D2E]">
                        {formatRupiah(seserahanTotalBudget)}
                      </td>
                      <td className="px-6 py-3.5 text-right">
                        <button
                          type="button"
                          onClick={onGoToSeserahan}
                          className="text-xs font-semibold text-[#0F3D2E] underline hover:text-[#184F3C]"
                        >
                          Kelola →
                        </button>
                      </td>
                    </tr>
                  )}

                  {planItems.map((item) => {
                    const linkedTasks = tasks.filter(
                      (t) => t.budgetItemId === item.id
                    );

                    if (editingBudgetId === item.id) {
                      return (
                        <tr key={item.id} className="bg-[#FAF9F6]">
                          <td className="px-4 py-3">
                            <input
                              type="text"
                              autoFocus
                              value={editBudgetTitle}
                              onChange={(e) =>
                                setEditBudgetTitle(e.target.value)
                              }
                              className="w-full rounded-xl border border-[#DCE6DA] bg-white px-3 py-1.5 text-xs text-[#0F3D2E] outline-none focus:border-[#0F3D2E]"
                            />
                          </td>
                          <td className="px-4 py-3">
                            <input
                              type="text"
                              value={editBudgetVendor}
                              onChange={(e) =>
                                setEditBudgetVendor(e.target.value)
                              }
                              className="w-full rounded-xl border border-[#DCE6DA] bg-white px-3 py-1.5 text-xs text-[#0F3D2E] outline-none focus:border-[#0F3D2E]"
                            />
                          </td>
                          <td className="px-4 py-3 text-right">
                            <input
                              type="number"
                              min={0}
                              value={editBudgetAmount}
                              onChange={(e) =>
                                setEditBudgetAmount(e.target.value)
                              }
                              className="w-32 rounded-xl border border-[#DCE6DA] bg-white px-3 py-1.5 text-right text-xs font-semibold text-[#0F3D2E] outline-none focus:border-[#0F3D2E]"
                            />
                          </td>
                          <td className="px-4 py-3 text-right">
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => {
                                  const num = Number(editBudgetAmount);
                                  if (!editBudgetTitle.trim() || num <= 0)
                                    return;
                                  onUpdateBudget(item.id, {
                                    title: editBudgetTitle.trim(),
                                    vendor: editBudgetVendor.trim() || "-",
                                    category: item.category,
                                    amount: num,
                                    plan: item.plan,
                                    paid: item.paid,
                                  });
                                  setEditingBudgetId(null);
                                }}
                                className="rounded-lg bg-[#0F3D2E] px-2.5 py-1 text-xs font-semibold text-white hover:bg-[#184F3C]"
                              >
                                ✓
                              </button>
                              <button
                                type="button"
                                onClick={() => setEditingBudgetId(null)}
                                className="rounded-lg border border-[#DCE6DA] bg-white px-2.5 py-1 text-xs font-semibold text-[#556B5C]"
                              >
                                ✕
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    }

                    return (
                      <tr key={item.id} className="hover:bg-[#FAF9F6]">
                        <td className="px-6 py-3.5 align-top">
                          <p className="font-medium text-[#0F3D2E]">
                            {item.title}
                          </p>
                          {linkedTasks.length > 0 && (
                            <div className="mt-1.5 space-y-1">
                              <span className="inline-block rounded-full bg-[#E8EFE6] px-2 py-0.5 text-[10px] font-semibold text-[#0F3D2E]">
                                {linkedTasks.length} aktivitas terkait
                              </span>
                              <ul className="space-y-0.5 pl-1 text-[11px] text-[#556B5C]">
                                {linkedTasks.map((lt) => (
                                  <li
                                    key={lt.id}
                                    className={
                                      lt.status === "Selesai"
                                        ? "text-[#6B8F71] line-through"
                                        : ""
                                    }
                                  >
                                    • {lt.title}
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}
                        </td>
                        <td className="px-6 py-3.5 align-top text-[#556B5C]">
                          {item.vendor}
                        </td>
                        <td className="px-6 py-3.5 text-right align-top font-semibold text-[#0F3D2E]">
                          {formatRupiah(item.amount)}
                        </td>
                        <td className="px-6 py-3.5 text-right align-top">
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => {
                                setEditingBudgetId(item.id);
                                setEditBudgetTitle(item.title);
                                setEditBudgetVendor(item.vendor);
                                setEditBudgetAmount(String(item.amount));
                              }}
                              aria-label="Ubah kebutuhan anggaran"
                              title="Ubah"
                              className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-[#556B5C] transition hover:bg-[#E8EFE6] hover:text-[#0F3D2E]"
                            >
                              <EditIcon className="h-3.5 w-3.5" />
                              <span>Ubah</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => onDeleteBudget(item.id)}
                              aria-label="Hapus kebutuhan anggaran"
                              title="Hapus"
                              className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-[#6B8F71] transition hover:bg-red-50 hover:text-red-600"
                            >
                              <TrashIcon className="h-3.5 w-3.5" />
                              <span>Hapus</span>
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                  {planItems.length === 0 && !showSeserahanRow && (
                    <tr>
                      <td
                        colSpan={4}
                        className="px-6 py-8 text-center text-xs text-[#6B8F71]"
                      >
                        Belum ada pos pengeluaran di {activePlan}.
                      </td>
                    </tr>
                  )}
                </tbody>
                <tfoot className="border-t border-[#DCE6DA] bg-[#E8EFE6]/60 text-sm font-semibold">
                  <tr>
                    <td className="px-6 py-3.5 text-[#0F3D2E]">TOTAL BUDGET</td>
                    <td className="px-6 py-3.5 text-xs font-normal text-[#6B8F71]">
                      {planItems.length + (showSeserahanRow ? 1 : 0)} pos
                    </td>
                    <td className="px-6 py-3.5 text-right text-[#0F3D2E]">
                      {formatRupiah(planTotal)}
                    </td>
                    <td />
                  </tr>
                </tfoot>
              </table>
            </div>

            {showAdd && (
              <form
                onSubmit={handleAddSubmit}
                className="grid gap-3 border-t border-[#DCE6DA] bg-[#FAF9F6] p-4 sm:grid-cols-12"
              >
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Kebutuhan (cth: Dokumentasi)"
                  className="rounded-xl border border-[#DCE6DA] bg-white px-3 py-2 text-xs outline-none focus:border-[#0F3D2E] sm:col-span-4"
                />
                <input
                  type="text"
                  value={vendor}
                  onChange={(e) => setVendor(e.target.value)}
                  placeholder="Nama vendor"
                  className="rounded-xl border border-[#DCE6DA] bg-white px-3 py-2 text-xs outline-none focus:border-[#0F3D2E] sm:col-span-4"
                />
                <input
                  type="number"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="Nominal (Rp)"
                  className="col-span-1 min-w-0 rounded-xl border border-[#DCE6DA] bg-white px-3 py-2 text-xs outline-none focus:border-[#0F3D2E] sm:col-span-2"
                />
                <button
                  type="submit"
                  className="col-span-1 rounded-xl bg-[#0F3D2E] py-2 text-xs font-semibold text-white hover:bg-[#184F3C] sm:col-span-2"
                >
                  Simpan
                </button>
              </form>
            )}

            <button
              type="button"
              onClick={() => setShowAdd((p) => !p)}
              className="w-full border-t border-[#DCE6DA] py-3.5 text-xs font-semibold text-[#0F3D2E] transition hover:bg-[#E8EFE6]"
            >
              + Tambah Pengeluaran
            </button>
          </div>
        </>
      )}

      {subTab === "dana" && (
        <div className="space-y-6">
       <div className="grid min-w-0 grid-cols-3 gap-2 sm:gap-4">
  <div className="min-w-0 overflow-hidden rounded-2xl border border-[#DCE6DA] bg-white p-2 sm:p-5">
    <p className="text-[10px] leading-tight text-[#556B5C] sm:text-xs">
      Target Anggaran
    </p>
    <p className="mt-2 break-all text-xs font-semibold leading-tight text-[#0F3D2E] sm:text-2xl">
      {formatRupiah(targetBudget)}
    </p>
  </div>

  <div className="min-w-0 overflow-hidden rounded-2xl border border-[#DCE6DA] bg-white p-2 sm:p-5">
    <p className="text-[10px] leading-tight text-[#556B5C] sm:text-xs">
      Dana Terkumpul ({fundPct}%)
    </p>
    <p className="mt-2 break-all text-xs font-semibold leading-tight text-[#0F3D2E] sm:text-2xl">
      {formatRupiah(collectedFund)}
    </p>
  </div>

  <div className="min-w-0 overflow-hidden rounded-2xl border border-[#DCE6DA] bg-white p-2 sm:p-5">
    <p className="text-[10px] leading-tight text-[#556B5C] sm:text-xs">
      Kekurangan Dana
    </p>
    <p className="mt-2 break-all text-xs font-semibold leading-tight text-[#0F3D2E] sm:text-2xl">
      {`- ${formatRupiah(Math.max(0, targetBudget - collectedFund))}`}
    </p>
  </div>
</div>
          <div className="min-w-0 rounded-3xl border border-[#DCE6DA] bg-white p-3 shadow-xs sm:p-6">
            <h3 className="text-base font-semibold text-[#0F3D2E]">
              Perbarui Dana Terkumpul
            </h3>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                onUpdateCollectedFund(Math.max(0, Number(fundInput) || 0));
              }}
              className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-center"
            >
              <input
  type="text"
  inputMode="numeric"
  value={`Rp ${Number(fundInput || 0).toLocaleString("id-ID")}`}
  onChange={(e) =>
    setFundInput(e.target.value.replace(/\D/g, ""))
  }
  className="w-full max-w-xs rounded-xl border border-[#DCE6DA] bg-[#FAF9F6] px-4 py-2 text-sm outline-none focus:border-[#0F3D2E]"
/>
              <button
                type="submit"
                className="w-full rounded-xl bg-[#0F3D2E] px-4 py-2 text-sm font-semibold text-white hover:bg-[#184F3C] sm:w-auto"
              >
                Simpan Dana
              </button>
            </form>
          </div>
        </div>
      )}

      {subTab === "pembayaran" && (
        <div className="space-y-6">

          {/* Consistent Summary Cards (unaffected by active filter) */}
          <div className="space-y-4">
            {/* Tiga kartu sejajar */}
            <div className="grid grid-cols-3 gap-2 sm:gap-4">
              <div className="min-w-0 overflow-hidden rounded-2xl border border-[#DCE6DA] bg-white p-2 sm:p-5">
                <p className="break-words text-[10px] leading-tight text-[#556B5C] sm:text-xs">
                  Total Vendor
                </p>
                <p className="mt-2 break-all text-xs font-bold leading-tight text-[#0F3D2E] sm:text-xl">
                  {formatRupiah(vendorRealisasi)}
                </p>
              </div>

              <div className="min-w-0 overflow-hidden rounded-2xl border border-[#DCE6DA] bg-white p-2 sm:p-5">
                <p className="break-words text-[10px] leading-tight text-[#556B5C] sm:text-xs">
                  Total Seserahan
                </p>
                <p className="mt-2 break-all text-xs font-bold leading-tight text-[#0F3D2E] sm:text-xl">
                  {formatRupiah(seserahanRealisasi)}
                </p>
              </div>

              <div className="min-w-0 overflow-hidden rounded-2xl border border-[#DCE6DA] bg-white p-2 sm:p-5">
                <p className="break-words text-[10px] leading-tight text-[#556B5C] sm:text-xs">
                  Total Aktivitas
                </p>
                <p className="mt-2 break-all text-xs font-bold leading-tight text-[#0F3D2E] sm:text-xl">
                  {formatRupiah(activityRealisasi)}
                </p>
              </div>
            </div>

            {/* Total Pengeluaran di bawah, sejajar kolom pertama */}
            <div className="grid grid-cols-3 gap-2 sm:gap-4">
              <div className="col-span-3 min-w-0 overflow-hidden rounded-2xl border border-[#DCE6DA] bg-white p-2 sm:p-5">
                <p className="break-words text-[10px] leading-tight text-[#556B5C] sm:text-xs">
                  Total Pengeluaran ({payments.length} transaksi)
                </p>
                <p className="mt-2 break-all text-xs font-bold leading-tight text-[#0F3D2E] sm:text-xl">
                  {formatRupiah(totalRealisasi)}
                </p>
              </div>
            </div>
          </div>

          {/* Centralized Payment Form */}
          <div className="min-w-0 rounded-3xl border border-[#DCE6DA] bg-white p-3 shadow-xs sm:p-6">
            <div className="mb-4 border-b border-[#E8EFE6] pb-3">
              <h3 className="text-base font-bold text-[#0F3D2E]">
                {editingTxId ? "Edit Transaksi Pembayaran" : "Catat Pembayaran"}
              </h3>
              <p className="mt-0.5 text-xs text-[#6B8F71]">
                Pilih sumber transaksi (Vendor, Seserahan, Aktivitas, atau
                Lainnya) agar seluruh pengeluaran tercatat terpusat.
              </p>
            </div>

            {txError && (
              <div className="mb-4 rounded-xl border border-[#D4AF37] bg-[#FAF9F6] px-4 py-2.5 text-xs font-semibold text-[#0F3D2E]">
                {txError}
              </div>
            )}

            <form onSubmit={handleTxSubmit} className="grid grid-cols-2 gap-3 sm:gap-4">
              {/* Baris 1: Sumber Transaksi & Kategori Terkait */}
              <div className={txSourceType === "other" ? "col-span-2" : ""}>
                <label className="mb-1.5 block text-xs font-semibold text-[#0F3D2E]">
                  Sumber Transaksi
                </label>
                <select
                  value={txSourceType}
                  onChange={(e) =>
                    handleSourceChange(e.target.value as TransactionSourceType)
                  }
                  className="w-full rounded-xl border border-[#DCE6DA] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#0F3D2E] outline-none focus:border-[#0F3D2E]"
                >
                  <option value="vendor">Vendor</option>
                  <option value="seserahan">Seserahan</option>
                  <option value="activity">Aktivitas</option>
                  <option value="other">Lainnya</option>
                </select>
              </div>

              {txSourceType !== "other" && (
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-[#0F3D2E]">
                    Kategori Terkait <span className="text-[#D4AF37]">*</span>
                  </label>
                  <select
                    value={txRelatedCategory}
                    onChange={(e) => handleRelatedCategoryChange(e.target.value)}
                    className="w-full rounded-xl border border-[#DCE6DA] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#0F3D2E] outline-none focus:border-[#0F3D2E]"
                  >
                    <option value="">-- Pilih kategori --</option>
                    {(txSourceType === "vendor"
                      ? vendorCategories
                      : txSourceType === "seserahan"
                        ? seserahanCategories
                        : taskCategories
                    ).map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {/* Baris 2: Pilih Data Terkait sesuai Kategori */}
              {txSourceType === "vendor" && (
                <div className="col-span-2">
                  <label className="mb-1.5 block text-xs font-semibold text-[#0F3D2E]">
                    Pilih Vendor Terkait <span className="text-[#D4AF37]">*</span>
                  </label>
                  <select
                    value={txVendorId}
                    disabled={!txRelatedCategory}
                    onChange={(e) => handleSelectVendor(e.target.value)}
                    className="w-full rounded-xl border border-[#DCE6DA] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#0F3D2E] outline-none focus:border-[#0F3D2E] disabled:opacity-60"
                  >
                    <option value="">
                      {txRelatedCategory
                        ? "-- Pilih vendor terdaftar --"
                        : "-- Pilih kategori terlebih dahulu --"}
                    </option>
                    {vendors
                      .filter((v) => v.category === txRelatedCategory)
                      .map((v) => (
                        <option key={v.id} value={v.id}>
                          {v.name} — {formatRupiah(v.price)}
                        </option>
                      ))}
                  </select>
                </div>
              )}

              {txSourceType === "seserahan" && (
                <div className="col-span-2">
                  <label className="mb-1.5 block text-xs font-semibold text-[#0F3D2E]">
                    Pilih Barang Seserahan{" "}
                    <span className="text-[#D4AF37]">*</span>
                  </label>
                  <select
                    value={txSeserahanId}
                    disabled={!txRelatedCategory}
                    onChange={(e) => handleSelectSeserahan(e.target.value)}
                    className="w-full rounded-xl border border-[#DCE6DA] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#0F3D2E] outline-none focus:border-[#0F3D2E] disabled:opacity-60"
                  >
                    <option value="">
                      {txRelatedCategory
                        ? "-- Pilih barang seserahan --"
                        : "-- Pilih kategori terlebih dahulu --"}
                    </option>
                    {seserahanItems
                      .filter((item) => item.category === txRelatedCategory)
                      .map((item) => (
                        <option key={item.id} value={item.id}>
                          {item.title} — {formatRupiah(item.estimate)}
                        </option>
                      ))}
                  </select>
                </div>
              )}

              {txSourceType === "activity" && (
                <div className="col-span-2">
                  <label className="mb-1.5 block text-xs font-semibold text-[#0F3D2E]">
                    Pilih Aktivitas Terkait{" "}
                    <span className="text-[#D4AF37]">*</span>
                  </label>
                  <select
                    value={txActivityId}
                    disabled={!txRelatedCategory}
                    onChange={(e) => handleSelectActivity(e.target.value)}
                    className="w-full rounded-xl border border-[#DCE6DA] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#0F3D2E] outline-none focus:border-[#0F3D2E] disabled:opacity-60"
                  >
                    <option value="">
                      {txRelatedCategory
                        ? "-- Pilih aktivitas --"
                        : "-- Pilih kategori terlebih dahulu --"}
                    </option>
                    {tasks
                      .filter((t) => t.category === txRelatedCategory)
                      .map((t) => (
                        <option key={t.id} value={t.id}>
                          {t.title}
                        </option>
                      ))}
                  </select>
                </div>
              )}

              {/* Baris 3: Nama Pembayaran & Nominal Pembayaran */}
              <div>
                <div className="mb-1.5 flex items-center justify-between gap-2">
                  <label className="text-xs font-semibold text-[#0F3D2E]">
                    Nama Pembayaran <span className="text-[#D4AF37]">*</span>
                  </label>
                  {autoFilledTitle && (
                    <span className="rounded-full bg-[#E8EFE6] px-2 py-0.5 text-[10px] font-semibold text-[#0F3D2E]">
                      Terisi otomatis
                    </span>
                  )}
                </div>
                <input
                  type="text"
                  value={txTitle}
                  onChange={(e) => {
                    setTxTitle(e.target.value);
                    setAutoFilledTitle(false);
                  }}
                  placeholder="Contoh: DP Gedung / Pelunasan Mukena"
                  className="w-full rounded-xl border border-[#DCE6DA] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#0F3D2E] outline-none focus:border-[#0F3D2E]"
                />
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between gap-2">
                  <label className="text-xs font-semibold text-[#0F3D2E]">
                    Nominal Pembayaran (Rp){" "}
                    <span className="text-[#D4AF37]">*</span>
                  </label>
                  {autoFilledAmount && (
                    <span className="rounded-full bg-[#E8EFE6] px-2 py-0.5 text-[10px] font-semibold text-[#0F3D2E]">
                      Terisi otomatis
                    </span>
                  )}
                </div>
                <input
                  type="number"
                  min={1}
                  value={txAmount}
                  onChange={(e) => {
                    setTxAmount(e.target.value);
                    setAutoFilledAmount(false);
                  }}
                  placeholder="Contoh: 500000"
                  className="w-full rounded-xl border border-[#DCE6DA] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#0F3D2E] outline-none focus:border-[#0F3D2E]"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#0F3D2E]">
                  Tanggal Pembayaran
                </label>
                <input
                  type="date"
                  value={txDate}
                  onChange={(e) => setTxDate(e.target.value)}
                  className="w-full rounded-xl border border-[#DCE6DA] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#0F3D2E] outline-none focus:border-[#0F3D2E]"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#0F3D2E]">
                  Metode Pembayaran
                </label>
                <select
                  value={txMethod}
                  onChange={(e) =>
                    setTxMethod(e.target.value as PaymentMethod)
                  }
                  className="w-full rounded-xl border border-[#DCE6DA] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#0F3D2E] outline-none focus:border-[#0F3D2E]"
                >
                  {PAYMENT_METHODS.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
              </div>

              <div className="col-span-2">
                <label className="mb-1.5 block text-xs font-semibold text-[#0F3D2E]">
                  Catatan{" "}
                  <span className="font-normal text-[#6B8F71]">(opsional)</span>
                </label>
                <input
                  type="text"
                  value={txNotes}
                  onChange={(e) => setTxNotes(e.target.value)}
                  placeholder="Contoh: Transfer via BCA / Bukti nota tersimpan"
                  className="w-full rounded-xl border border-[#DCE6DA] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#0F3D2E] outline-none focus:border-[#0F3D2E]"
                />
              </div>

              <div className="flex justify-end gap-2 col-span-2">
                {editingTxId && (
                  <button
                    type="button"
                    onClick={resetTxForm}
                    className="rounded-xl border border-[#DCE6DA] bg-white px-5 py-2.5 text-xs font-semibold text-[#556B5C] hover:bg-[#E8EFE6]"
                  >
                    Batal Edit
                  </button>
                )}
                <button
                  type="submit"
                  className="rounded-xl bg-[#0F3D2E] px-5 py-2.5 text-xs font-semibold text-[#FAF9F6] transition hover:bg-[#184F3C]"
                >
                  {editingTxId ? "Simpan Perubahan" : "+ Simpan Pembayaran"}
                </button>
              </div>
            </form>
          </div>

          {/* Transaction History + Source Filter Tabs */}
          <div className="min-w-0 rounded-3xl border border-[#DCE6DA] bg-white p-3 shadow-xs sm:p-6">
            <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <h3 className="text-base font-semibold text-[#0F3D2E]">
                Riwayat Transaksi Pembayaran ({filteredPayments.length})
              </h3>

              {/* Segmented Control Filter */}
              <div className="flex w-full flex-nowrap gap-1 overflow-x-auto rounded-xl bg-[#E8EFE6] p-1 sm:w-auto">
                {SOURCE_FILTERS.map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setSourceFilter(f.id)}
                    className={`shrink-0 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                      sourceFilter === f.id
                        ? "bg-[#0F3D2E] text-white"
                        : "text-[#556B5C] hover:text-[#0F3D2E]"
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            {filteredPayments.length > 0 ? (
              <div className="space-y-2.5">
                {filteredPayments.map((tx) => {
                  const linkedVendor = tx.vendorId
                    ? vendors.find((v) => v.id === tx.vendorId)
                    : undefined;
                  const linkedSeserahan = tx.seserahanItemId
                    ? seserahanItems.find((s) => s.id === tx.seserahanItemId)
                    : undefined;
                  const linkedActivity = tx.activityId
                    ? tasks.find((t) => t.id === tx.activityId)
                    : undefined;

                  const sourceLabel =
                    tx.sourceType === "vendor"
                      ? "Vendor"
                      : tx.sourceType === "seserahan"
                        ? "Seserahan"
                        : tx.sourceType === "activity"
                          ? "Aktivitas"
                          : "Lainnya";

                  return (
                    <div
                      key={tx.id}
                      className="flex min-w-0 items-center justify-between gap-2 rounded-2xl border border-[#DCE6DA] bg-[#FAF9F6] px-2 py-3 sm:gap-3 sm:px-4"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="text-sm font-semibold text-[#0F3D2E]">
                            {tx.title}
                          </p>
                          <span className="rounded-full bg-[#0F3D2E] px-2.5 py-0.5 text-[10px] font-semibold text-[#FAF9F6]">
                            {sourceLabel}
                          </span>
                          <span className="rounded-full bg-[#E8EFE6] px-2.5 py-0.5 text-[10px] font-semibold text-[#0F3D2E]">
                            {tx.category}
                          </span>

                          {tx.sourceType === "vendor" && tx.vendorId && (
                            <span className="rounded-full bg-white px-2.5 py-0.5 text-[10px] font-medium text-[#556B5C]">
                              {linkedVendor
                                ? `${linkedVendor.name} (${linkedVendor.status})`
                                : "Vendor telah dihapus"}
                            </span>
                          )}
                          {tx.sourceType === "seserahan" &&
                            tx.seserahanItemId && (
                              <span className="rounded-full bg-white px-2.5 py-0.5 text-[10px] font-medium text-[#556B5C]">
                                {linkedSeserahan
                                  ? `${linkedSeserahan.title} (${linkedSeserahan.category})`
                                  : "Barang telah dihapus"}
                              </span>
                            )}
                          {tx.sourceType === "activity" && tx.activityId && (
                            <span className="rounded-full bg-white px-2.5 py-0.5 text-[10px] font-medium text-[#556B5C]">
                              {linkedActivity
                                ? linkedActivity.title
                                : "Aktivitas telah dihapus"}
                            </span>
                          )}
                        </div>
                        <p className="mt-1 text-xs text-[#6B8F71]">
                          {tx.date} • {tx.method}
                          {tx.notes ? ` • ${tx.notes}` : ""}
                        </p>
                      </div>

                      <div className="flex shrink-0 items-center gap-1 sm:gap-2">
                        <span className="text-sm font-bold text-[#0F3D2E]">
                          {formatRupiah(tx.amount)}
                        </span>
                        <button
                          type="button"
                          onClick={() => startEditTx(tx)}
                          aria-label="Edit pembayaran"
                          className="flex h-7 w-7 items-center justify-center rounded-lg text-[#556B5C] hover:bg-white hover:text-[#0F3D2E]"
                        >
                          <EditIcon className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeletePayment(tx.id)}
                          aria-label="Hapus pembayaran"
                          className="flex h-7 w-7 items-center justify-center rounded-lg text-[#6B8F71] hover:bg-red-50 hover:text-red-600"
                        >
                          <TrashIcon className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="py-6 text-center text-xs text-[#6B8F71]">
                Belum ada transaksi pembayaran pada filter ini.
              </p>
            )}
          </div>

          {/* Existing Pos Budgeting Payment Status */}
          <div className="min-w-0 rounded-3xl border border-[#DCE6DA] bg-white p-3 shadow-xs sm:p-6">
            <h3 className="mb-4 text-base font-semibold text-[#0F3D2E]">
              Status Pembayaran Pos Budgeting
            </h3>
            <div className="space-y-2.5">
              {budgets.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#DCE6DA] px-4 py-3"
                >
                  <div>
                    <p className="text-sm font-semibold text-[#0F3D2E]">
                      {item.title} — {item.vendor}
                    </p>
                    <p className="text-xs text-[#6B8F71]">{item.plan}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-semibold text-[#0F3D2E]">
                      {formatRupiah(item.amount)}
                    </span>
                    <button
                      type="button"
                      onClick={() => onTogglePaid(item.id)}
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${
                        item.paid
                          ? "bg-[#0F3D2E] text-white"
                          : "bg-[#E8EFE6] text-[#556B5C]"
                      }`}
                    >
                      {item.paid ? "Lunas" : "DP / Belum"}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

const STATUS_STEPS: {
  status: SeserahanStatus;
  icon: ReactNode;
  activeClass: string;
}[] = [
  {
    status: "Belum Dibeli",
    icon: <DashedCircleIcon className="h-3.5 w-3.5" />,
    activeClass: "bg-[#E8EFE6] text-[#0F3D2E] ring-1 ring-[#6B8F71]/40",
  },
  {
    status: "Sudah Dibeli",
    icon: <BagIcon className="h-3.5 w-3.5" />,
    activeClass: "bg-blue-50 text-blue-600 ring-1 ring-blue-300",
  },
  {
    status: "Sedang Diproses",
    icon: <CubeIcon className="h-3.5 w-3.5" />,
    activeClass: "bg-orange-50 text-orange-600 ring-1 ring-orange-300",
  },
  {
    status: "Sudah Dikemas",
    icon: <PackageCheckIcon className="h-3.5 w-3.5" />,
    activeClass: "bg-purple-50 text-purple-600 ring-1 ring-purple-300",
  },
  {
    status: "Siap Diserahkan",
    icon: <CheckCircleIcon className="h-3.5 w-3.5" />,
    activeClass: "bg-emerald-50 text-emerald-600 ring-1 ring-emerald-300",
  },
];

/* ---------------- SESERAHAN ---------------- */
type SeserahanViewProps = {
  categories: string[];
  items: SeserahanItem[];
  payments: PaymentTransaction[];
  onAddCategory: (name: string) => void;
  onRenameCategory: (oldName: string, newName: string) => void;
  onDeleteCategory: (name: string) => void;
  onChangeStatus: (id: string, status: SeserahanStatus) => void;
  onAddItem: (item: Omit<SeserahanItem, "id">) => void;
  onUpdateItem: (id: string, item: Omit<SeserahanItem, "id">) => void;
  onDeleteItem: (id: string) => void;
};

export function SeserahanView({
  categories,
  items,
  payments,
  onAddCategory,
  onRenameCategory,
  onDeleteCategory,
  onChangeStatus,
  onAddItem,
  onUpdateItem,
  onDeleteItem,
}: SeserahanViewProps) {
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [showDetailForm, setShowDetailForm] = useState(false);
  const [editingItem, setEditingItem] = useState<SeserahanItem | null>(null);

  // Category column management
  const [showAddCategory, setShowAddCategory] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState("");
  const [editingCategory, setEditingCategory] = useState<string | null>(null);
  const [editingCategoryInput, setEditingCategoryInput] = useState("");

  const getItemRealisasi = (itemId: string) =>
    payments
      .filter((p) => p.seserahanItemId === itemId)
      .reduce((sum, p) => sum + p.amount, 0);

  if (selectedCategory && (showDetailForm || editingItem)) {
    return (
      <SeserahanDetailForm
        categoryName={selectedCategory}
        initialData={editingItem}
        computedRealisasi={editingItem ? getItemRealisasi(editingItem.id) : 0}
        onCancel={() => {
          setShowDetailForm(false);
          setEditingItem(null);
        }}
        onSave={(item) => {
          if (editingItem) {
            onUpdateItem(editingItem.id, item);
          } else {
            onAddItem(item);
          }
          setShowDetailForm(false);
          setEditingItem(null);
        }}
      />
    );
  }

  const boughtCount = items.filter((i) => i.bought).length;
  const totalCount = items.length;
  const pct =
    totalCount > 0 ? Math.round((boughtCount / totalCount) * 100) : 0;

  if (selectedCategory) {
    const catItems = items.filter(
      (item) => item.category === selectedCategory
    );
    return (
      <div className="space-y-6">
        {/* Category Page Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-[#DCE6DA] bg-white p-6 shadow-xs">
          <div>
            <button
              type="button"
              onClick={() => setSelectedCategory(null)}
              className="mb-2 inline-flex items-center gap-1 text-xs font-semibold text-[#6B8F71] transition hover:text-[#0F3D2E]"
            >
              ‹ Kembali ke Daftar Seserahan
            </button>
            <h2 className="text-xl font-bold text-[#0F3D2E]">
              {selectedCategory}
            </h2>
            <p className="mt-1 text-xs text-[#556B5C]">
              {catItems.length} item dalam kategori ini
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

        {/* Category Product List */}
        <div className="min-w-0 rounded-3xl border border-[#DCE6DA] bg-white p-3 shadow-xs sm:p-6">
          {catItems.length > 0 ? (
            <div className="space-y-3">
              {catItems.map((item) => {
                const itemStatus: SeserahanStatus =
                  item.status ??
                  (item.bought ? "Siap Diserahkan" : "Belum Dibeli");
                const isFinished = itemStatus === "Siap Diserahkan";
                const realisasi = getItemRealisasi(item.id);

                return (
                  <div
                    key={item.id}
                    className="flex flex-col justify-between gap-4 rounded-2xl border border-[#DCE6DA] bg-[#FAF9F6] px-4 py-3.5 sm:flex-row sm:items-start"
                  >
                    <div className="min-w-0 flex-1">
                      <p
                        className={`text-sm font-semibold ${
                          isFinished
                            ? "text-[#6B8F71] line-through"
                            : "text-[#0F3D2E]"
                        }`}
                      >
                        {item.title}
                        {item.quantity && item.unit
                          ? ` (${item.quantity} ${item.unit})`
                          : ""}
                      </p>
                      <div className="mt-1 flex flex-wrap items-center gap-2 text-xs">
                        <span className="font-bold text-[#0F3D2E]">
                          Budget: {formatRupiah(item.estimate)}
                        </span>
                        <span className="text-[#556B5C]">
                          • Realisasi: {formatRupiah(realisasi)}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-[#556B5C]">
                        Brand: {item.brand}
                        {item.store ? ` • Toko: ${item.store}` : ""}
                        {item.pic ? ` • PJ: ${item.pic}` : ""}
                      </p>
                      {item.description && (
                        <p className="mt-1 text-xs text-[#6B8F71]">
                          {item.description}
                        </p>
                      )}
                    </div>

                    <div className="flex shrink-0 flex-col items-start gap-2 sm:items-end">
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => setEditingItem(item)}
                          aria-label="Edit barang"
                          title="Edit barang"
                          className="flex h-7 w-7 items-center justify-center rounded-lg text-[#556B5C] transition hover:bg-[#E8EFE6] hover:text-[#0F3D2E]"
                        >
                          <EditIcon className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteItem(item.id)}
                          aria-label="Hapus barang"
                          title="Hapus barang"
                          className="flex h-7 w-7 items-center justify-center rounded-lg text-[#6B8F71] transition hover:bg-red-50 hover:text-red-600"
                        >
                          <TrashIcon className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      {item.productUrl && (
                        <a
                          href={item.productUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="text-xs font-semibold text-[#0F3D2E] underline hover:text-[#184F3C]"
                        >
                          Link Produk
                        </a>
                      )}

                      {/* 5 Clickable Status Icons */}
                      <div className="flex flex-wrap items-center gap-1.5">
                        {STATUS_STEPS.map((step) => {
                          const isActive = itemStatus === step.status;
                          return (
                            <button
                              key={step.status}
                              type="button"
                              onClick={() => onChangeStatus(item.id, step.status)}
                              title={step.status}
                              aria-label={step.status}
                              className={`flex h-7 w-7 items-center justify-center rounded-full transition ${
                                isActive
                                  ? step.activeClass
                                  : "bg-white text-[#6B8F71]/60 hover:bg-[#E8EFE6] hover:text-[#0F3D2E]"
                              }`}
                            >
                              {step.icon}
                            </button>
                          );
                        })}
                      </div>
                      <span className="text-[11px] font-medium text-[#556B5C]">
                        {itemStatus}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="py-10 text-center">
              <p className="text-sm text-[#556B5C]">
                Belum ada barang seserahan di kategori {selectedCategory}.
              </p>
              <button
                type="button"
                onClick={() => setShowDetailForm(true)}
                className="mt-4 rounded-xl bg-[#0F3D2E] px-4 py-2 text-xs font-semibold text-[#FAF9F6] hover:bg-[#184F3C]"
              >
                + Tambah Barang Pertama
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

  return (
    <div className="space-y-6">
      {/* Progress Seserahan */}
      <div className="min-w-0 rounded-3xl border border-[#DCE6DA] bg-white p-3 shadow-xs sm:p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs text-[#6B8F71]">Progress Seserahan</p>
            <p className="mt-1 text-3xl font-bold text-[#0F3D2E]">{pct}%</p>
          </div>
          <p className="text-xs font-medium text-[#556B5C]">
            {boughtCount} dari {totalCount} item telah dibeli
          </p>
        </div>
        <div className="mt-4 h-2.5 overflow-hidden rounded-full bg-[#E8EFE6]">
          <div
            className="h-full rounded-full bg-[#0F3D2E] transition-all duration-300"
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>

      {/* Daftar Seserahan (Full Width) */}
      <div className="min-w-0 rounded-3xl border border-[#DCE6DA] bg-white p-3 shadow-xs sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-[#0F3D2E]">
              Daftar Seserahan
            </h2>
            <p className="text-xs text-[#6B8F71]">
              {categories.length} kolom kategori • {totalCount} item terdaftar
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
              placeholder="Nama kolom kategori baru (cth: Elektronik / Oleh-oleh)"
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

        {/* Multi-column Category Grid */}
        <div className="mt-5 grid w-full min-w-0 grid-cols-1 gap-3 md:grid-cols-2 md:gap-4">
          {categories.map((cat) => {
            const catItems = items.filter((item) => item.category === cat);
            const isAllCompleted =
              catItems.length > 0 &&
              catItems.every(
                (item) =>
                  (item.status ??
                    (item.bought ? "Siap Diserahkan" : "Belum Dibeli")) ===
                  "Siap Diserahkan"
              );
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
                className="flex w-full min-w-0 flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#DCE6DA] bg-[#FAF9F6] p-3 text-left transition hover:border-[#0F3D2E] hover:bg-[#E8EFE6]/60 sm:flex-nowrap sm:gap-3 sm:p-4"
              >
                <div className="min-w-0">
                  <h3
                    className={`truncate text-xs font-bold tracking-wide uppercase ${
                      isAllCompleted
                        ? "text-[#6B8F71] line-through"
                        : "text-[#0F3D2E]"
                    }`}
                  >
                    {cat}
                  </h3>
                  <p className="mt-1 text-[11px] text-[#6B8F71]">
                    {isAllCompleted
                      ? "Semua barang telah selesai"
                      : "Klik untuk lihat daftar & tambah detail"}
                  </p>
                </div>

                <div className="flex max-w-full shrink-0 flex-wrap items-center gap-1.5">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                      isAllCompleted
                        ? "bg-[#0F3D2E] text-[#FAF9F6]"
                        : "bg-[#E8EFE6] text-[#0F3D2E]"
                    }`}
                  >
                    {isAllCompleted
                      ? `✓ ${catItems.length} item`
                      : `${catItems.length} item`}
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
