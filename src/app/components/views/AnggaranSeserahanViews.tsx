"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { CalendarDays } from "lucide-react";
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
import {
  AnimatedCollapse,
  AnimatedPercentage,
  AnimatedProgressBar,
  AnimatePresence,
  MOTION_SPRINGS,
  MOTION_TRANSITIONS,
  collapseVariants,
  fadeVariants,
  listItemVariants,
  modalPanelVariants,
  motion,
  pageVariants,
  staggerContainerVariants,
  staggerItemVariants,
} from "../motion";
import SeserahanDetailForm from "./SeserahanDetailForm";

const PAYMENT_METHODS: PaymentMethod[] = [
  "Transfer Bank",
  "QRIS",
  "E-Wallet",
  "Cash",
  "Kartu Kredit",
];

type ActiveTransactionSourceType = Exclude<TransactionSourceType, "other">;

function getTodayDateString() {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function toDateInputValue(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function getPaymentCalendarDays(monthDate: Date) {
  const firstDay = new Date(
    monthDate.getFullYear(),
    monthDate.getMonth(),
    1
  );
  // Kalender dimulai dari Senin.
  const mondayOffset = (firstDay.getDay() + 6) % 7;
  const startDate = new Date(
    firstDay.getFullYear(),
    firstDay.getMonth(),
    1 - mondayOffset
  );

  return Array.from({ length: 42 }, (_, index) => {
    const date = new Date(startDate);
    date.setDate(startDate.getDate() + index);
    return date;
  });
}

const SOURCE_FILTERS: {
  id: "all" | ActiveTransactionSourceType;
  label: string;
}[] = [
  { id: "all", label: "Semua" },
  { id: "vendor", label: "Vendor" },
  { id: "seserahan", label: "Seserahan" },
  { id: "activity", label: "Aktivitas" },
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
  "all" | ActiveTransactionSourceType
>("all");
  const [editingTxId, setEditingTxId] = useState<string | null>(null);
const [txSourceType, setTxSourceType] =
  useState<ActiveTransactionSourceType>("vendor");
  const [txRelatedCategory, setTxRelatedCategory] = useState("");
  const [txVendorId, setTxVendorId] = useState("");
  const [txSeserahanId, setTxSeserahanId] = useState("");
  const [txActivityId, setTxActivityId] = useState("");
  const [txTitle, setTxTitle] = useState("");
  const [txAmount, setTxAmount] = useState("");
  const [txDate, setTxDate] = useState(getTodayDateString);
  const [showTxCalendar, setShowTxCalendar] = useState(false);
  const [txCalendarMonth, setTxCalendarMonth] = useState(() => {
    const today = new Date();
    return new Date(today.getFullYear(), today.getMonth(), 1);
  });
  const [txMethod, setTxMethod] = useState<PaymentMethod>("Transfer Bank");
  const [txNotes, setTxNotes] = useState("");
  const [autoFilledTitle, setAutoFilledTitle] = useState(false);
  const [autoFilledAmount, setAutoFilledAmount] = useState(false);
  const [txError, setTxError] = useState<string | null>(null);
  const txCalendarContainerRef = useRef<HTMLDivElement>(null);
  const txCalendarTriggerRef = useRef<HTMLButtonElement>(null);
  const txCalendarDialogRef = useRef<HTMLDivElement>(null);

  const closeTxCalendar = (restoreFocus = false) => {
    setShowTxCalendar(false);
    if (restoreFocus) {
      window.requestAnimationFrame(() => {
        txCalendarTriggerRef.current?.focus();
      });
    }
  };

  useEffect(() => {
    if (!showTxCalendar) return;

    const frameId = window.requestAnimationFrame(() => {
      txCalendarDialogRef.current?.focus({ preventScroll: true });
    });

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        setShowTxCalendar(false);
        window.requestAnimationFrame(() => {
          txCalendarTriggerRef.current?.focus();
        });
      }
    };

    const handlePointerDown = (event: PointerEvent) => {
      const container = txCalendarContainerRef.current;
      if (container && !container.contains(event.target as Node)) {
        setShowTxCalendar(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    document.addEventListener("pointerdown", handlePointerDown);
    return () => {
      window.cancelAnimationFrame(frameId);
      window.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("pointerdown", handlePointerDown);
    };
  }, [showTxCalendar]);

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
    setShowTxCalendar(false);
    const today = new Date();
    setTxCalendarMonth(new Date(today.getFullYear(), today.getMonth(), 1));
    setTxMethod("Transfer Bank");
    setTxNotes("");
    setAutoFilledTitle(false);
    setAutoFilledAmount(false);
    setTxError(null);
  };

const handleSourceChange = (next: ActiveTransactionSourceType) => {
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

    let resolvedCategory = "Vendor";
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

  // Transaksi lama dari sumber "other" tidak dapat diedit melalui form baru.
  if (src === "other") return;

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
    const selectedDate = new Date(`${tx.date}T00:00:00`);
    if (!Number.isNaN(selectedDate.getTime())) {
      setTxCalendarMonth(
        new Date(selectedDate.getFullYear(), selectedDate.getMonth(), 1)
      );
    }
    setShowTxCalendar(false);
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
        ).map((tab) => {
          const isActive = subTab === tab.id;
          return (
            <motion.button
              key={tab.id}
              type="button"
              onClick={() => setSubTab(tab.id)}
              whileTap={{ scale: 0.97 }}
              transition={MOTION_TRANSITIONS.micro}
              className={`relative rounded-xl px-4 py-2 text-xs font-semibold tracking-wide transition-colors ${
                isActive ? "text-white" : "text-[#556B5C] hover:bg-[#E8EFE6]"
              }`}
            >
              {isActive && (
                <motion.span
                  layoutId="anggaran-subtab-pill"
                  transition={MOTION_SPRINGS.snappy}
                  className="absolute inset-0 rounded-xl bg-[#0F3D2E]"
                  aria-hidden="true"
                />
              )}
              <span className="relative z-10">{tab.label}</span>
            </motion.button>
          );
        })}
      </div>

      <AnimatePresence mode="wait" initial={false}>
        {subTab === "budgeting" && (
          <motion.div
            key="tab-budgeting"
            variants={pageVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            className="space-y-6"
          >
            {/* Top 2 Summary Cards */}
            <div className="grid gap-5 lg:grid-cols-2">
              {/* Target Budget Card */}
              <motion.div
                whileHover={{ y: -2, transition: MOTION_TRANSITIONS.micro }}
                className="rounded-3xl bg-gradient-to-br from-[#0F3D2E] via-[#184F3C] to-[#0F3D2E] p-6 text-white shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <p className="text-[11px] font-semibold tracking-wider text-[#E8EFE6]/85 uppercase">
                    Target Budget
                  </p>
                  <motion.button
                    type="button"
                    onClick={() => {
                      setTargetInput(String(targetBudget));
                      setEditingTarget((p) => !p);
                    }}
                    whileTap={{ scale: 0.96 }}
                    transition={MOTION_TRANSITIONS.micro}
                    className="rounded-full bg-white/15 px-3 py-1 text-[11px] font-semibold hover:bg-white/25"
                  >
                    Atur Target ✎
                  </motion.button>
                </div>

                <AnimatePresence mode="wait" initial={false}>
                  {editingTarget ? (
                    <motion.form
                      key="target-form"
                      initial={{ opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      transition={MOTION_TRANSITIONS.listItem}
                      onSubmit={handleSaveTarget}
                      className="mt-3 flex gap-2"
                    >
                      <input
                        type="number"
                        value={targetInput}
                        onChange={(e) => setTargetInput(e.target.value)}
                        className="w-full rounded-xl bg-white/15 px-3 py-2 text-sm text-white placeholder-white/60 outline-none"
                      />
                      <motion.button
                        type="submit"
                        whileTap={{ scale: 0.96 }}
                        transition={MOTION_TRANSITIONS.micro}
                        className="rounded-xl bg-white px-4 py-2 text-xs font-semibold text-[#0F3D2E]"
                      >
                        Simpan
                      </motion.button>
                    </motion.form>
                  ) : (
                    <motion.p
                      key="target-display"
                      initial={{ opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      transition={MOTION_TRANSITIONS.listItem}
                      className="mt-3 text-3xl font-bold"
                    >
                      {formatRupiah(targetBudget)}
                    </motion.p>
                  )}
                </AnimatePresence>

                <div className="mt-5 h-2 overflow-hidden rounded-full bg-white/20">
                  <motion.div
                    className="h-full rounded-full bg-white"
                    initial={false}
                    animate={{ width: `${usedPct}%` }}
                    transition={MOTION_SPRINGS.gentle}
                  />
                </div>
                <div className="mt-2 flex items-center justify-between text-[11px] font-semibold tracking-wider text-[#E8EFE6]/90">
                  <span>{usedPct}% DIALOKASIKAN</span>
                  <span>
                    Realisasi: {formatRupiah(totalRealisasi)} (Sisa{" "}
                    {formatRupiah(Math.max(0, remainingAfterRealisasi))})
                  </span>
                </div>
              </motion.div>

              {/* Estimasi Biaya Card */}
              <motion.div
                whileHover={{ y: -2, transition: MOTION_TRANSITIONS.micro }}
                className="flex flex-col justify-between rounded-3xl border border-[#DCE6DA] bg-white p-6 shadow-xs"
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="text-[11px] font-semibold tracking-wider text-[#6B8F71] uppercase">
                    Estimasi Biaya ({activePlan})
                  </p>
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${
                      remainingTarget >= 0
                        ? "bg-[#E8EFE6] text-[#0F3D2E]"
                        : "bg-[#E8EFE6] text-[#0F3D2E]"
                    }`}
                  >
                    {remainingTarget >= 0
                      ? `Sisa ${formatRupiah(remainingTarget)}`
                      : `Over ${formatRupiah(Math.abs(remainingTarget))}`}
                  </span>
                </div>

                <p className="mt-3 text-3xl font-bold text-[#0F3D2E]">
                  {formatRupiah(planTotal)}
                </p>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-[#E8EFE6] pt-3 text-xs">
                  <span className="text-[#6B8F71]">
                    Termasuk Rekap Seserahan:{" "}
                    <strong className="text-[#0F3D2E]">
                      {activePlan === "Plan A"
                        ? formatRupiah(seserahanTotalBudget)
                        : formatRupiah(0)}
                    </strong>
                  </span>
                  <span className="rounded-full bg-[#E8EFE6] px-2.5 py-1 font-semibold text-[#0F3D2E]">
                    {remainingTarget >= 0 ? "Surplus Aman" : "Perlu Penyesuaian"}
                  </span>
                </div>
              </motion.div>
            </div>

            {/* Plan Tabs & Search */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex gap-2">
                {(["Plan A", "Plan B"] as const).map((plan) => {
                  const isPlanActive = activePlan === plan;
                  return (
                    <motion.button
                      key={plan}
                      type="button"
                      onClick={() => setActivePlan(plan)}
                      whileTap={{ scale: 0.97 }}
                      transition={MOTION_TRANSITIONS.micro}
                      className={`relative rounded-xl px-4 py-2 text-xs font-semibold transition-colors ${
                        isPlanActive
                          ? "text-white"
                          : "border border-[#DCE6DA] bg-white text-[#556B5C] hover:bg-[#E8EFE6]"
                      }`}
                    >
                      {isPlanActive && (
                        <motion.span
                          layoutId="anggaran-plan-pill"
                          transition={MOTION_SPRINGS.snappy}
                          className="absolute inset-0 rounded-xl bg-[#0F3D2E]"
                          aria-hidden="true"
                        />
                      )}
                      <span className="relative z-10">
                        {plan === "Plan B" ? "Plan B (Grand Ballroom)" : "Plan A"}
                      </span>
                    </motion.button>
                  );
                })}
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
            <div className="overflow-hidden rounded-3xl border border-[#DCE6DA] bg-white shadow-xs">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-[#DCE6DA] bg-[#FAF9F6] text-[11px] font-semibold tracking-wider text-[#6B8F71] uppercase">
                    <tr>
                      <th className="px-6 py-3.5">Kebutuhan</th>
                      <th className="px-6 py-3.5">Vendor / Sumber</th>
                      <th className="px-6 py-3.5 text-right">Budget</th>
                      <th className="px-6 py-3.5 text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E8EFE6]">
                    <AnimatePresence initial={false}>
                      {/* Single Automatic Rollup Row for Seserahan */}
                      {showSeserahanRow && (
                        <motion.tr
                          key="seserahan-rollup"
                          variants={fadeVariants}
                          initial="initial"
                          animate="animate"
                          exit="exit"
                          className="bg-[#FAF9F6]/70 hover:bg-[#E8EFE6]/40"
                        >
                          <td className="px-6 font-semibold text-[#0F3D2E]">
                            <motion.div
                              variants={collapseVariants}
                              className="overflow-hidden"
                            >
                              <div className="flex items-center gap-2 py-3.5">
                                <span>Seserahan</span>
                                <span className="rounded-full bg-[#E8EFE6] px-2 py-0.5 text-[10px] font-semibold text-[#0F3D2E]">
                                  Otomatis
                                </span>
                              </div>
                            </motion.div>
                          </td>
                          <td className="px-6 text-xs text-[#556B5C]">
                            <motion.div
                              variants={collapseVariants}
                              className="overflow-hidden"
                            >
                              <div className="py-3.5">
                                Rekap {seserahanItems.length} barang seserahan
                                (Realisasi: {formatRupiah(seserahanRealisasi)})
                              </div>
                            </motion.div>
                          </td>
                          <td className="px-6 text-right font-semibold text-[#0F3D2E]">
                            <motion.div
                              variants={collapseVariants}
                              className="overflow-hidden"
                            >
                              <div className="py-3.5">
                                {formatRupiah(seserahanTotalBudget)}
                              </div>
                            </motion.div>
                          </td>
                          <td className="px-6 text-right">
                            <motion.div
                              variants={collapseVariants}
                              className="overflow-hidden"
                            >
                              <div className="py-3.5">
                                <motion.button
                                  type="button"
                                  onClick={onGoToSeserahan}
                                  whileTap={{ scale: 0.96 }}
                                  transition={MOTION_TRANSITIONS.micro}
                                  className="text-xs font-semibold text-[#0F3D2E] underline hover:text-[#184F3C]"
                                >
                                  Kelola →
                                </motion.button>
                              </div>
                            </motion.div>
                          </td>
                        </motion.tr>
                      )}

                      {planItems.map((item) => {
                        const linkedTasks = tasks.filter(
                          (t) => t.budgetItemId === item.id
                        );

                        if (editingBudgetId === item.id) {
                          return (
                            <motion.tr
                              key={item.id}
                              variants={fadeVariants}
                              initial="initial"
                              animate="animate"
                              exit="exit"
                              className="bg-[#FAF9F6]"
                            >
                              <td className="px-4">
                                <motion.div
                                  variants={collapseVariants}
                                  className="overflow-hidden"
                                >
                                  <div className="py-3">
                                    <input
                                      type="text"
                                      autoFocus
                                      value={editBudgetTitle}
                                      onChange={(e) =>
                                        setEditBudgetTitle(e.target.value)
                                      }
                                      className="w-full rounded-xl border border-[#DCE6DA] bg-white px-3 py-1.5 text-xs text-[#0F3D2E] outline-none focus:border-[#0F3D2E]"
                                    />
                                  </div>
                                </motion.div>
                              </td>
                              <td className="px-4">
                                <motion.div
                                  variants={collapseVariants}
                                  className="overflow-hidden"
                                >
                                  <div className="py-3">
                                    <input
                                      type="text"
                                      value={editBudgetVendor}
                                      onChange={(e) =>
                                        setEditBudgetVendor(e.target.value)
                                      }
                                      className="w-full rounded-xl border border-[#DCE6DA] bg-white px-3 py-1.5 text-xs text-[#0F3D2E] outline-none focus:border-[#0F3D2E]"
                                    />
                                  </div>
                                </motion.div>
                              </td>
                              <td className="px-4 text-right">
                                <motion.div
                                  variants={collapseVariants}
                                  className="overflow-hidden"
                                >
                                  <div className="py-3">
                                    <input
                                      type="number"
                                      min={0}
                                      value={editBudgetAmount}
                                      onChange={(e) =>
                                        setEditBudgetAmount(e.target.value)
                                      }
                                      className="w-32 rounded-xl border border-[#DCE6DA] bg-white px-3 py-1.5 text-right text-xs font-semibold text-[#0F3D2E] outline-none focus:border-[#0F3D2E]"
                                    />
                                  </div>
                                </motion.div>
                              </td>
                              <td className="px-4 text-right">
                                <motion.div
                                  variants={collapseVariants}
                                  className="overflow-hidden"
                                >
                                  <div className="inline-flex items-center gap-1.5 py-3">
                                    <motion.button
                                      type="button"
                                      whileTap={{ scale: 0.94 }}
                                      transition={MOTION_TRANSITIONS.micro}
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
                                    </motion.button>
                                    <motion.button
                                      type="button"
                                      whileTap={{ scale: 0.94 }}
                                      transition={MOTION_TRANSITIONS.micro}
                                      onClick={() => setEditingBudgetId(null)}
                                      className="rounded-lg border border-[#DCE6DA] bg-white px-2.5 py-1 text-xs font-semibold text-[#556B5C]"
                                    >
                                      ✕
                                    </motion.button>
                                  </div>
                                </motion.div>
                              </td>
                            </motion.tr>
                          );
                        }

                        return (
                          <motion.tr
                            key={item.id}
                            variants={fadeVariants}
                            initial="initial"
                            animate="animate"
                            exit="exit"
                            className="hover:bg-[#FAF9F6]"
                          >
                            <td className="px-6 align-top">
                              <motion.div
                                variants={collapseVariants}
                                className="overflow-hidden"
                              >
                                <div className="py-3.5">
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
                                </div>
                              </motion.div>
                            </td>
                            <td className="px-6 align-top text-[#556B5C]">
                              <motion.div
                                variants={collapseVariants}
                                className="overflow-hidden"
                              >
                                <div className="py-3.5">{item.vendor}</div>
                              </motion.div>
                            </td>
                            <td className="px-6 text-right align-top font-semibold text-[#0F3D2E]">
                              <motion.div
                                variants={collapseVariants}
                                className="overflow-hidden"
                              >
                                <div className="py-3.5">
                                  {formatRupiah(item.amount)}
                                </div>
                              </motion.div>
                            </td>
                            <td className="px-6 text-right align-top">
                              <motion.div
                                variants={collapseVariants}
                                className="overflow-hidden"
                              >
                                <div className="inline-flex items-center gap-1 py-3.5">
                                  <motion.button
                                    type="button"
                                    whileTap={{ scale: 0.95 }}
                                    transition={MOTION_TRANSITIONS.micro}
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
                                  </motion.button>
                                  <motion.button
                                    type="button"
                                    whileTap={{ scale: 0.95 }}
                                    transition={MOTION_TRANSITIONS.micro}
                                    onClick={() => onDeleteBudget(item.id)}
                                    aria-label="Hapus kebutuhan anggaran"
                                    title="Hapus"
                                    className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-[#6B8F71] transition hover:bg-red-50 hover:text-red-600"
                                  >
                                    <TrashIcon className="h-3.5 w-3.5" />
                                    <span>Hapus</span>
                                  </motion.button>
                                </div>
                              </motion.div>
                            </td>
                          </motion.tr>
                        );
                      })}
                      {planItems.length === 0 && !showSeserahanRow && (
                        <motion.tr
                          key="budget-empty"
                          variants={fadeVariants}
                          initial="initial"
                          animate="animate"
                          exit="exit"
                        >
                          <td
                            colSpan={4}
                            className="px-6 text-center text-xs text-[#6B8F71]"
                          >
                            <motion.div
                              variants={collapseVariants}
                              className="overflow-hidden"
                            >
                              <div className="py-8">
                                Belum ada pos pengeluaran di {activePlan}.
                              </div>
                            </motion.div>
                          </td>
                        </motion.tr>
                      )}
                    </AnimatePresence>
                  </tbody>
                  <tfoot className="border-t border-[#DCE6DA] bg-[#E8EFE6]/60 text-sm font-semibold">
                    <tr>
                      <td className="px-6 py-3.5 text-[#0F3D2E]">
                        TOTAL BUDGET
                      </td>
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

              <AnimatedCollapse isOpen={showAdd}>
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
                    className="rounded-xl border border-[#DCE6DA] bg-white px-3 py-2 text-xs outline-none focus:border-[#0F3D2E] sm:col-span-2"
                  />
                  <motion.button
                    type="submit"
                    whileTap={{ scale: 0.97 }}
                    transition={MOTION_TRANSITIONS.micro}
                    className="rounded-xl bg-[#0F3D2E] py-2 text-xs font-semibold text-white hover:bg-[#184F3C] sm:col-span-2"
                  >
                    Simpan
                  </motion.button>
                </form>
              </AnimatedCollapse>

              <motion.button
                type="button"
                onClick={() => setShowAdd((p) => !p)}
                whileTap={{ scale: 0.99 }}
                transition={MOTION_TRANSITIONS.micro}
                className="w-full border-t border-[#DCE6DA] py-3.5 text-xs font-semibold text-[#0F3D2E] transition hover:bg-[#E8EFE6]"
              >
                + Tambah Pengeluaran
              </motion.button>
            </div>
          </motion.div>
        )}

      


{subTab === "dana" && (
  <motion.div
    key="tab-dana"
    variants={pageVariants}
    initial="initial"
    animate="animate"
    exit="exit"
    className="space-y-6"
  >
    {/* Ringkasan Dana Nikah */}
    <motion.div
      variants={staggerContainerVariants}
      initial="initial"
      animate="animate"
      className="grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4"
    >
      {/* Target Anggaran */}
      <motion.div
        variants={staggerItemVariants}
        whileHover={{ y: -2, transition: MOTION_TRANSITIONS.micro }}
        className="flex min-w-0 flex-col justify-center rounded-2xl border border-[#DCE6DA] bg-white p-3 sm:p-5"
      >
        <p className="min-h-7 text-sm font-semibold leading-tight text-[#556B5C] sm:min-h-0">
          Target Anggaran
        </p>
        <p className="mt-2 whitespace-nowrap text-xl font-bold leading-tight text-[#0F3D2E] sm:text-2xl">
          {formatRupiah(targetBudget)}
        </p>
      </motion.div>

      {/* Dana Terkumpul */}
      <motion.div
        variants={staggerItemVariants}
        whileHover={{ y: -2, transition: MOTION_TRANSITIONS.micro }}
        className="flex min-w-0 flex-col justify-center rounded-2xl border border-[#DCE6DA] bg-white p-3 sm:p-5"
      >
        <p className="min-h-7 text-sm font-semibold leading-tight text-[#556B5C] sm:min-h-0">
          Dana Terkumpul ({fundPct}%)
        </p>
        <p className="mt-2 whitespace-nowrap text-xl font-bold leading-tight text-[#0F3D2E] sm:text-2xl">
          {formatRupiah(collectedFund)}
        </p>
      </motion.div>

      {/* Kekurangan Dana */}
      <motion.div
        variants={staggerItemVariants}
        whileHover={{ y: -2, transition: MOTION_TRANSITIONS.micro }}
        className="flex min-w-0 flex-col justify-center rounded-2xl border border-[#DCE6DA] bg-white p-3 sm:p-5"
      >
        <p className="min-h-7 text-sm font-semibold leading-tight text-[#556B5C] sm:min-h-0">
          Kekurangan Dana
        </p>
        <p className="mt-2 whitespace-nowrap text-xl font-bold leading-tight text-[#0F3D2E] sm:text-2xl">
          -{formatRupiah(shortageFund)}
        </p>
      </motion.div>
    </motion.div>

    {/* Perbarui Dana Terkumpul */}
    <div className="w-full rounded-3xl border border-[#DCE6DA] bg-white p-5 shadow-sm sm:p-6">
      <h3 className="text-base font-bold text-[#0F3D2E]">
        Perbarui Dana Terkumpul
      </h3>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          onUpdateCollectedFund(
            Math.max(0, Number(fundInput) || 0)
          );
        }}
        className="mt-4 grid grid-cols-1 items-center gap-3 sm:grid-cols-[minmax(0,385px)_auto]"
      >
        <input
          type="text"
          inputMode="numeric"
          value={
            fundInput
              ? `Rp ${Number(fundInput).toLocaleString("id-ID")}`
              : ""
          }
          onChange={(e) => {
            const value = e.target.value.replace(/\D/g, "");
            setFundInput(value);
          }}
          placeholder="Rp 0"
          className="h-[46px] w-full rounded-xl border border-[#DCE6DA] bg-[#FAF9F6] px-4 text-sm font-medium text-[#0F3D2E] outline-none transition focus:border-[#0F3D2E] focus:ring-2 focus:ring-[#0F3D2E]/10"
        />

        <motion.button
          type="submit"
          whileTap={{ scale: 0.98 }}
          transition={MOTION_TRANSITIONS.micro}
          className="h-[46px] w-fit rounded-xl bg-[#0F3D2E] px-5 text-sm font-bold text-white transition hover:bg-[#184F3C]"
        >
          Simpan Dana
        </motion.button>
      </form>
    </div>
  </motion.div>
)}

      {subTab === "pembayaran" && (
        <motion.div
          key="tab-pembayaran"
          variants={pageVariants}
          initial="initial"
          animate="animate"
          exit="exit"
          className="space-y-6"
        >
          
{/* Summary Cards */}
<motion.div
  variants={staggerContainerVariants}
  initial="initial"
  animate="animate"
  className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
>
  <motion.div
    variants={staggerItemVariants}
    whileHover={{ y: -2, transition: MOTION_TRANSITIONS.micro }}
    className="rounded-2xl border border-[#DCE6DA] bg-white p-5"
  >
    <p className="text-xs text-[#556B5C]">
      Total Pengeluaran ({payments.length} transaksi)
    </p>
    <p className="mt-2 text-xl font-bold text-[#0F3D2E]">
      {formatRupiah(totalRealisasi)}
    </p>
  </motion.div>

  <motion.div
    variants={staggerItemVariants}
    whileHover={{ y: -2, transition: MOTION_TRANSITIONS.micro }}
    className="rounded-2xl border border-[#DCE6DA] bg-white p-5"
  >
    <p className="text-xs text-[#556B5C]">
      Total Vendor
    </p>
    <p className="mt-2 text-xl font-bold text-[#0F3D2E]">
      {formatRupiah(vendorRealisasi)}
    </p>
  </motion.div>

  <motion.div
    variants={staggerItemVariants}
    whileHover={{ y: -2, transition: MOTION_TRANSITIONS.micro }}
    className="rounded-2xl border border-[#DCE6DA] bg-white p-5"
  >
    <p className="text-xs text-[#556B5C]">
      Total Seserahan
    </p>
    <p className="mt-2 text-xl font-bold text-[#0F3D2E]">
      {formatRupiah(seserahanRealisasi)}
    </p>
  </motion.div>

  <motion.div
    variants={staggerItemVariants}
    whileHover={{ y: -2, transition: MOTION_TRANSITIONS.micro }}
    className="rounded-2xl border border-[#DCE6DA] bg-white p-5"
  >
    <p className="text-xs text-[#556B5C]">
      Total Aktivitas
    </p>
    <p className="mt-2 text-xl font-bold text-[#0F3D2E]">
      {formatRupiah(activityRealisasi)}
    </p>
  </motion.div>
</motion.div>

          {/* Centralized Payment Form */}
          <div className="rounded-3xl border border-[#DCE6DA] bg-white p-6 shadow-xs">
            <div className="mb-4 border-b border-[#E8EFE6] pb-3">
              <h3 className="text-base font-bold text-[#0F3D2E]">
                {editingTxId ? "Edit Transaksi Pembayaran" : "Catat Pembayaran"}
              </h3>
              <p className="mt-0.5 text-xs text-[#6B8F71]">
                Pilih sumber transaksi (Vendor, Seserahan, atau Aktivitas) agar seluruh pengeluaran tercatat terpusat.
              </p>
            </div>

            <AnimatedCollapse isOpen={Boolean(txError)}>
              <div className="mb-4 rounded-xl border border-[#D4AF37] bg-[#FAF9F6] px-4 py-2.5 text-xs font-semibold text-[#0F3D2E]">
                {txError}
              </div>
            </AnimatedCollapse>

            <form onSubmit={handleTxSubmit} className="grid gap-4 sm:grid-cols-2">
              {/* Baris 1: Sumber Transaksi & Kategori Terkait */}
<div>
  <label className="mb-1.5 block text-xs font-semibold text-[#0F3D2E]">
    Sumber Transaksi
  </label>
  <select
    value={txSourceType}
    onChange={(e) =>
      handleSourceChange(e.target.value as ActiveTransactionSourceType)
    }
    className="w-full rounded-xl border border-[#DCE6DA] bg-[#FAF9F6] px-3.5 py-2.5"
  >
    <option value="vendor">Vendor</option>
    <option value="seserahan">Seserahan</option>
    <option value="activity">Aktivitas</option>
  </select>
</div>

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
              {/* Baris 2: Pilih Data Terkait sesuai Kategori */}
              <AnimatePresence mode="wait" initial={false}>
                {txSourceType === "vendor" && (
                  <motion.div
                    key="src-vendor"
                    variants={fadeVariants}
                    initial="initial"
                    animate="animate"
                    exit="exit"
                    className="sm:col-span-2"
                  >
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
                  </motion.div>
                )}

                {txSourceType === "seserahan" && (
                  <motion.div
                    key="src-seserahan"
                    variants={fadeVariants}
                    initial="initial"
                    animate="animate"
                    exit="exit"
                    className="sm:col-span-2"
                  >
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
                  </motion.div>
                )}

                {txSourceType === "activity" && (
                  <motion.div
                    key="src-activity"
                    variants={fadeVariants}
                    initial="initial"
                    animate="animate"
                    exit="exit"
                    className="sm:col-span-2"
                  >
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
                  </motion.div>
                )}
              </AnimatePresence>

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

              <div ref={txCalendarContainerRef} className="relative">
                <label className="mb-1.5 block text-xs font-semibold text-[#0F3D2E]">
                  Tanggal Pembayaran
                </label>
                <motion.button
                  ref={txCalendarTriggerRef}
                  type="button"
                  whileTap={{ scale: 0.99 }}
                  transition={MOTION_TRANSITIONS.micro}
                  onClick={() => {
                    const selectedDate = new Date(`${txDate}T00:00:00`);
                    const baseDate = Number.isNaN(selectedDate.getTime())
                      ? new Date()
                      : selectedDate;
                    setTxCalendarMonth(
                      new Date(baseDate.getFullYear(), baseDate.getMonth(), 1)
                    );
                    setShowTxCalendar((current) => !current);
                  }}
                  aria-haspopup="dialog"
                  aria-expanded={showTxCalendar}
                  className="flex w-full items-center justify-between rounded-xl border border-[#DCE6DA] bg-[#FAF9F6] px-3.5 py-2.5 text-left text-sm text-[#0F3D2E] outline-none transition hover:border-[#0F3D2E] focus:border-[#0F3D2E]"
                >
                  <span>
                    {txDate
                      ? new Date(`${txDate}T00:00:00`).toLocaleDateString(
                          "id-ID",
                          {
                            day: "numeric",
                            month: "long",
                            year: "numeric",
                          }
                        )
                      : "Pilih tanggal"}
                  </span>
                  <CalendarDays
                    aria-hidden="true"
                    className="h-5 w-5 shrink-0 text-[#6B8F71]"
                    strokeWidth={2}
                  />
                </motion.button>

                <AnimatePresence>
                  {showTxCalendar && (
                    <motion.div
                      ref={txCalendarDialogRef}
                      role="dialog"
                      aria-label="Pilih tanggal pembayaran"
                      tabIndex={-1}
                      variants={modalPanelVariants}
                      initial="initial"
                      animate="animate"
                      exit="exit"
                      className="absolute left-0 top-full z-30 mt-2 w-[min(20rem,calc(100vw-3rem))] rounded-2xl border border-[#DCE6DA] bg-white p-4 shadow-xl outline-none"
                    >
                      <div className="mb-4 flex items-center justify-between gap-2">
                        <motion.button
                          type="button"
                          whileTap={{ scale: 0.92 }}
                          transition={MOTION_TRANSITIONS.micro}
                          onClick={() =>
                            setTxCalendarMonth(
                              (current) =>
                                new Date(
                                  current.getFullYear(),
                                  current.getMonth() - 1,
                                  1
                                )
                            )
                          }
                          aria-label="Bulan sebelumnya"
                          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-lg text-[#0F3D2E] transition hover:bg-[#E8EFE6]"
                        >
                          ‹
                        </motion.button>

                        <div className="flex min-w-0 flex-1 items-center justify-center gap-2">
                          <select
                            aria-label="Pilih bulan"
                            value={txCalendarMonth.getMonth()}
                            onChange={(event) =>
                              setTxCalendarMonth(
                                new Date(
                                  txCalendarMonth.getFullYear(),
                                  Number(event.target.value),
                                  1
                                )
                              )
                            }
                            className="min-w-0 flex-1 rounded-lg border border-[#DCE6DA] bg-[#FAF9F6] px-2 py-2 text-xs font-bold capitalize text-[#0F3D2E] outline-none focus:border-[#6B8F71]"
                          >
                            {[
                              "Januari",
                              "Februari",
                              "Maret",
                              "April",
                              "Mei",
                              "Juni",
                              "Juli",
                              "Agustus",
                              "September",
                              "Oktober",
                              "November",
                              "Desember",
                            ].map((month, index) => (
                              <option key={month} value={index}>
                                {month}
                              </option>
                            ))}
                          </select>

                          <select
                            aria-label="Pilih tahun"
                            value={txCalendarMonth.getFullYear()}
                            onChange={(event) =>
                              setTxCalendarMonth(
                                new Date(
                                  Number(event.target.value),
                                  txCalendarMonth.getMonth(),
                                  1
                                )
                              )
                            }
                            className="w-[5.5rem] shrink-0 rounded-lg border border-[#DCE6DA] bg-[#FAF9F6] px-2 py-2 text-xs font-bold text-[#0F3D2E] outline-none focus:border-[#6B8F71]"
                          >
                            {Array.from(
                              { length: 21 },
                              (_, index) => new Date().getFullYear() - 10 + index
                            ).map((year) => (
                              <option key={year} value={year}>
                                {year}
                              </option>
                            ))}
                          </select>
                        </div>

                        <motion.button
                          type="button"
                          whileTap={{ scale: 0.92 }}
                          transition={MOTION_TRANSITIONS.micro}
                          onClick={() =>
                            setTxCalendarMonth(
                              (current) =>
                                new Date(
                                  current.getFullYear(),
                                  current.getMonth() + 1,
                                  1
                                )
                            )
                          }
                          aria-label="Bulan berikutnya"
                          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-lg text-[#0F3D2E] transition hover:bg-[#E8EFE6]"
                        >
                          ›
                        </motion.button>
                      </div>

                      <div className="mb-2 grid grid-cols-7 gap-1 text-center">
                        {["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"].map(
                          (day) => (
                            <span
                              key={day}
                              className="py-1 text-[10px] font-semibold text-[#6B8F71]"
                            >
                              {day}
                            </span>
                          )
                        )}
                      </div>

                      <AnimatePresence mode="wait" initial={false}>
                        <motion.div
                          key={`${txCalendarMonth.getFullYear()}-${txCalendarMonth.getMonth()}`}
                          initial={{ opacity: 0, y: 3 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -3 }}
                          transition={MOTION_TRANSITIONS.listItem}
                          className="grid grid-cols-7 gap-1"
                        >
                          {getPaymentCalendarDays(txCalendarMonth).map((date) => {
                            const dateValue = toDateInputValue(date);
                            const isCurrentMonth =
                              date.getMonth() === txCalendarMonth.getMonth();
                            const isSelected = dateValue === txDate;
                            const isToday = dateValue === getTodayDateString();

                            return (
                              <button
                                key={dateValue}
                                type="button"
                                onClick={() => {
                                  setTxDate(dateValue);
                                  setTxCalendarMonth(
                                    new Date(
                                      date.getFullYear(),
                                      date.getMonth(),
                                      1
                                    )
                                  );
                                  closeTxCalendar(true);
                                }}
                                aria-label={date.toLocaleDateString("id-ID", {
                                  day: "numeric",
                                  month: "long",
                                  year: "numeric",
                                })}
                                aria-pressed={isSelected}
                                className={`flex aspect-square items-center justify-center rounded-lg text-xs font-medium transition ${
                                  isSelected
                                    ? "bg-[#0F3D2E] text-white"
                                    : isToday
                                      ? "border border-[#6B8F71] bg-[#E8EFE6] font-bold text-[#0F3D2E]"
                                      : isCurrentMonth
                                        ? "text-[#0F3D2E] hover:bg-[#E8EFE6]"
                                        : "text-[#B7C4B5] hover:bg-[#FAF9F6]"
                                }`}
                              >
                                {date.getDate()}
                              </button>
                            );
                          })}
                        </motion.div>
                      </AnimatePresence>

                      <div className="mt-4 flex items-center justify-between border-t border-[#E8EFE6] pt-3">
                        <motion.button
                          type="button"
                          whileTap={{ scale: 0.96 }}
                          transition={MOTION_TRANSITIONS.micro}
                          onClick={() => {
                            const today = new Date();
                            setTxDate(getTodayDateString());
                            setTxCalendarMonth(
                              new Date(today.getFullYear(), today.getMonth(), 1)
                            );
                            closeTxCalendar(true);
                          }}
                          className="rounded-lg px-3 py-2 text-xs font-semibold text-[#0F3D2E] transition hover:bg-[#E8EFE6]"
                        >
                          Hari Ini
                        </motion.button>
                        <motion.button
                          type="button"
                          whileTap={{ scale: 0.96 }}
                          transition={MOTION_TRANSITIONS.micro}
                          onClick={() => closeTxCalendar(true)}
                          className="rounded-lg px-3 py-2 text-xs font-semibold text-[#6B8F71] transition hover:bg-[#FAF9F6]"
                        >
                          Tutup
                        </motion.button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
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

              <div className="sm:col-span-2">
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

              <div className="flex justify-end gap-2 sm:col-span-2">
                {editingTxId && (
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.97 }}
                    transition={MOTION_TRANSITIONS.micro}
                    onClick={resetTxForm}
                    className="rounded-xl border border-[#DCE6DA] bg-white px-5 py-2.5 text-xs font-semibold text-[#556B5C] hover:bg-[#E8EFE6]"
                  >
                    Batal Edit
                  </motion.button>
                )}
                <motion.button
                  type="submit"
                  whileTap={{ scale: 0.97 }}
                  transition={MOTION_TRANSITIONS.micro}
                  className="rounded-xl bg-[#0F3D2E] px-5 py-2.5 text-xs font-semibold text-[#FAF9F6] transition hover:bg-[#184F3C]"
                >
                  {editingTxId ? "Simpan Perubahan" : "+ Simpan Pembayaran"}
                </motion.button>
              </div>
            </form>
          </div>

          {/* Transaction History + Source Filter Tabs */}
          <div className="rounded-3xl border border-[#DCE6DA] bg-white p-6 shadow-xs">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <h3 className="text-base font-semibold text-[#0F3D2E]">
                Riwayat Transaksi Pembayaran ({filteredPayments.length})
              </h3>

              {/* Segmented Control Filter */}
              <div className="flex flex-wrap gap-1 rounded-xl bg-[#E8EFE6] p-1">
                {SOURCE_FILTERS.map((f) => {
                  const isFilterActive = sourceFilter === f.id;
                  return (
                    <motion.button
                      key={f.id}
                      type="button"
                      onClick={() => setSourceFilter(f.id)}
                      whileTap={{ scale: 0.97 }}
                      transition={MOTION_TRANSITIONS.micro}
                      className={`relative rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                        isFilterActive
                          ? "text-white"
                          : "text-[#556B5C] hover:text-[#0F3D2E]"
                      }`}
                    >
                      {isFilterActive && (
                        <motion.span
                          layoutId="anggaran-payment-filter-pill"
                          transition={MOTION_SPRINGS.snappy}
                          className="absolute inset-0 rounded-lg bg-[#0F3D2E]"
                          aria-hidden="true"
                        />
                      )}
                      <span className="relative z-10">{f.label}</span>
                    </motion.button>
                  );
                })}
              </div>
            </div>

            {filteredPayments.length > 0 ? (
              <div className="space-y-2.5">
                <AnimatePresence initial={false}>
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
                            : "Transaksi lama";

                    return (
                      <motion.div
                        key={tx.id}
                        variants={listItemVariants}
                        initial="initial"
                        animate="animate"
                        exit="exit"
                        className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#DCE6DA] bg-[#FAF9F6] px-4 py-3"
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

                        <div className="flex items-center gap-2">
                          <span className="text-sm font-bold text-[#0F3D2E]">
                            {formatRupiah(tx.amount)}
                          </span>
                          <motion.button
                            type="button"
                            disabled={!tx.sourceType || tx.sourceType === "other"}
                            onClick={() => startEditTx(tx)}
                            whileTap={
                              !tx.sourceType || tx.sourceType === "other"
                                ? undefined
                                : { scale: 0.92 }
                            }
                            transition={MOTION_TRANSITIONS.micro}
                            aria-label="Edit pembayaran"
                            className="flex h-7 w-7 items-center justify-center rounded-lg text-[#556B5C] hover:bg-white hover:text-[#0F3D2E] disabled:cursor-not-allowed disabled:opacity-30"
                          >
                            <EditIcon className="h-3.5 w-3.5" />
                          </motion.button>
                          <motion.button
                            type="button"
                            onClick={() => onDeletePayment(tx.id)}
                            whileTap={{ scale: 0.92 }}
                            transition={MOTION_TRANSITIONS.micro}
                            aria-label="Hapus pembayaran"
                            className="flex h-7 w-7 items-center justify-center rounded-lg text-[#6B8F71] hover:bg-red-50 hover:text-red-600"
                          >
                            <TrashIcon className="h-3.5 w-3.5" />
                          </motion.button>
                        </div>
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
              </div>
            ) : (
              <p className="py-6 text-center text-xs text-[#6B8F71]">
                Belum ada transaksi pembayaran pada filter ini.
              </p>
            )}
          </div>

          {/* Existing Pos Budgeting Payment Status */}
          <div className="rounded-3xl border border-[#DCE6DA] bg-white p-6 shadow-xs">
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
                    <motion.button
                      type="button"
                      onClick={() => onTogglePaid(item.id)}
                      whileTap={{ scale: 0.95 }}
                      transition={MOTION_TRANSITIONS.micro}
                      className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                        item.paid
                          ? "bg-[#0F3D2E] text-white"
                          : "bg-[#E8EFE6] text-[#556B5C]"
                      }`}
                    >
                      {item.paid ? "Lunas" : "DP / Belum"}
                    </motion.button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      )}
      </AnimatePresence>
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

  const boughtCount = items.filter((i) => i.bought).length;
  const totalCount = items.length;
  const pct =
    totalCount > 0 ? Math.round((boughtCount / totalCount) * 100) : 0;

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

  const catItems = selectedCategory
    ? items.filter((item) => item.category === selectedCategory)
    : [];

  return (
    <AnimatePresence mode="wait" initial={false}>
      {selectedCategory && (showDetailForm || editingItem) ? (
        <motion.div
          key={
            editingItem
              ? `seserahan-form-${editingItem.id}`
              : `seserahan-form-new-${selectedCategory}`
          }
          variants={pageVariants}
          initial="initial"
          animate="animate"
          exit="exit"
        >
          <SeserahanDetailForm
            categoryName={selectedCategory}
            initialData={editingItem}
            computedRealisasi={
              editingItem ? getItemRealisasi(editingItem.id) : 0
            }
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
        </motion.div>
      ) : selectedCategory ? (
        <motion.div
          key={`seserahan-cat-${selectedCategory}`}
          variants={pageVariants}
          initial="initial"
          animate="animate"
          exit="exit"
          className="space-y-6"
        >
          {/* Category Page Header */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-[#DCE6DA] bg-white p-6 shadow-xs">
            <div>
              <motion.button
                type="button"
                onClick={() => setSelectedCategory(null)}
                whileTap={{ scale: 0.97 }}
                transition={MOTION_TRANSITIONS.micro}
                className="mb-2 inline-flex items-center gap-1 text-xs font-semibold text-[#6B8F71] transition hover:text-[#0F3D2E]"
              >
                ‹ Kembali ke Daftar Seserahan
              </motion.button>
              <h2 className="text-xl font-bold text-[#0F3D2E]">
                {selectedCategory}
              </h2>
              <p className="mt-1 text-xs text-[#556B5C]">
                {catItems.length} item dalam kategori ini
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

          {/* Category Product List */}
          <div className="rounded-3xl border border-[#DCE6DA] bg-white p-6 shadow-xs">
            {catItems.length > 0 ? (
              <div className="space-y-3">
                <AnimatePresence initial={false}>
                  {catItems.map((item) => {
                    const itemStatus: SeserahanStatus =
                      item.status ??
                      (item.bought ? "Siap Diserahkan" : "Belum Dibeli");
                    const isFinished = itemStatus === "Siap Diserahkan";
                    const realisasi = getItemRealisasi(item.id);

                    return (
                      <motion.div
                        key={item.id}
                        variants={listItemVariants}
                        initial="initial"
                        animate="animate"
                        exit="exit"
                        className="flex flex-col justify-between gap-4 rounded-2xl border border-[#DCE6DA] bg-[#FAF9F6] px-4 py-3.5 sm:flex-row sm:items-start"
                      >
                        <div className="min-w-0 flex-1">
                          <p
                            className={`text-sm font-semibold transition-colors ${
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
                            <motion.button
                              type="button"
                              onClick={() => setEditingItem(item)}
                              whileTap={{ scale: 0.92 }}
                              transition={MOTION_TRANSITIONS.micro}
                              aria-label="Edit barang"
                              title="Edit barang"
                              className="flex h-7 w-7 items-center justify-center rounded-lg text-[#556B5C] transition hover:bg-[#E8EFE6] hover:text-[#0F3D2E]"
                            >
                              <EditIcon className="h-3.5 w-3.5" />
                            </motion.button>
                            <motion.button
                              type="button"
                              onClick={() => onDeleteItem(item.id)}
                              whileTap={{ scale: 0.92 }}
                              transition={MOTION_TRANSITIONS.micro}
                              aria-label="Hapus barang"
                              title="Hapus barang"
                              className="flex h-7 w-7 items-center justify-center rounded-lg text-[#6B8F71] transition hover:bg-red-50 hover:text-red-600"
                            >
                              <TrashIcon className="h-3.5 w-3.5" />
                            </motion.button>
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
                                <motion.button
                                  key={step.status}
                                  type="button"
                                  onClick={() =>
                                    onChangeStatus(item.id, step.status)
                                  }
                                  whileTap={{ scale: 0.88 }}
                                  animate={{ scale: isActive ? 1.06 : 1 }}
                                  transition={MOTION_SPRINGS.snappy}
                                  title={step.status}
                                  aria-label={step.status}
                                  className={`flex h-7 w-7 items-center justify-center rounded-full transition-colors ${
                                    isActive
                                      ? step.activeClass
                                      : "bg-white text-[#6B8F71]/60 hover:bg-[#E8EFE6] hover:text-[#0F3D2E]"
                                  }`}
                                >
                                  {step.icon}
                                </motion.button>
                              );
                            })}
                          </div>
                          <AnimatePresence mode="wait" initial={false}>
                            <motion.span
                              key={itemStatus}
                              initial={{ opacity: 0, y: 2 }}
                              animate={{ opacity: 1, y: 0 }}
                              exit={{ opacity: 0, y: -2 }}
                              transition={MOTION_TRANSITIONS.micro}
                              className="text-[11px] font-medium text-[#556B5C]"
                            >
                              {itemStatus}
                            </motion.span>
                          </AnimatePresence>
                        </div>
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
              </div>
            ) : (
              <div className="py-10 text-center">
                <p className="text-sm text-[#556B5C]">
                  Belum ada barang seserahan di kategori {selectedCategory}.
                </p>
                <motion.button
                  type="button"
                  onClick={() => setShowDetailForm(true)}
                  whileTap={{ scale: 0.97 }}
                  transition={MOTION_TRANSITIONS.micro}
                  className="mt-4 rounded-xl bg-[#0F3D2E] px-4 py-2 text-xs font-semibold text-[#FAF9F6] hover:bg-[#184F3C]"
                >
                  + Tambah Barang Pertama
                </motion.button>
              </div>
            )}
          </div>
        </motion.div>
      ) : (
        <motion.div
          key="seserahan-level-1"
          variants={pageVariants}
          initial="initial"
          animate="animate"
          exit="exit"
          className="space-y-6"
        >
          {/* Progress Seserahan */}
          <div className="rounded-3xl border border-[#DCE6DA] bg-white p-6 shadow-xs">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-[#6B8F71]">Progress Seserahan</p>
                <p className="mt-1 text-3xl font-bold text-[#0F3D2E]">
                  <AnimatedPercentage value={pct} />
                </p>
              </div>
              <p className="text-xs font-medium text-[#556B5C]">
                {boughtCount} dari {totalCount} item telah dibeli
              </p>
            </div>
            <AnimatedProgressBar value={pct} />
          </div>

          {/* Daftar Seserahan (Full Width) */}
          <div className="rounded-3xl border border-[#DCE6DA] bg-white p-6 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-semibold text-[#0F3D2E]">
                  Daftar Seserahan
                </h2>
                <p className="text-xs text-[#6B8F71]">
                  {categories.length} kolom kategori • {totalCount} item
                  terdaftar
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
                  placeholder="Nama kolom kategori baru (cth: Elektronik / Oleh-oleh)"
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
                  whileTap={{ scale: 0.97 }}
                  transition={MOTION_TRANSITIONS.micro}
                  onClick={() => {
                    setShowAddCategory(false);
                    setNewCategoryName("");
                  }}
                  className="rounded-xl border border-[#DCE6DA] bg-white px-4 py-2 text-xs font-semibold text-[#556B5C] hover:bg-[#E8EFE6]"
                >
                  Batal
                </motion.button>
              </form>
            </AnimatedCollapse>

            {/* Multi-column Category Grid */}
            <div className="relative mt-5 grid gap-4 md:grid-cols-2">
              <AnimatePresence mode="popLayout" initial={false}>
                {categories.map((cat) => {
                  const catGroupItems = items.filter(
                    (item) => item.category === cat
                  );
                  const isAllCompleted =
                    catGroupItems.length > 0 &&
                    catGroupItems.every(
                      (item) =>
                        (item.status ??
                          (item.bought
                            ? "Siap Diserahkan"
                            : "Belum Dibeli")) === "Siap Diserahkan"
                    );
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
                            whileTap={{ scale: 0.94 }}
                            transition={MOTION_TRANSITIONS.micro}
                            onClick={() => {
                              setEditingCategory(null);
                              setEditingCategoryInput("");
                            }}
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
                          className="flex cursor-pointer items-center justify-between gap-3 rounded-2xl border border-[#DCE6DA] bg-[#FAF9F6] p-4 text-left transition hover:border-[#0F3D2E] hover:bg-[#E8EFE6]/60"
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

                          <div className="flex shrink-0 items-center gap-1.5">
                            <span
                              className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                                isAllCompleted
                                  ? "bg-[#0F3D2E] text-[#FAF9F6]"
                                  : "bg-[#E8EFE6] text-[#0F3D2E]"
                              }`}
                            >
                              {isAllCompleted
                                ? `✓ ${catGroupItems.length} item`
                                : `${catGroupItems.length} item`}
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
                              className="flex h-7 w-7 items-center justify-center rounded-lg text-[#556B5C] transition hover:bg-white hover:text-[#0F3D2E]"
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
                              className="flex h-7 w-7 items-center justify-center rounded-lg text-[#6B8F71] transition hover:bg-red-50 hover:text-red-600"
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
