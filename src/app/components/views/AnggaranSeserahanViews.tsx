"use client";

import { useReducedMotion } from "motion/react";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { CalendarDays, Gift, ReceiptText, SlidersHorizontal } from "lucide-react";
import {
  MAHAR_CATEGORIES,
  createDefaultHoneymoonPlan,
  getHoneymoonEffectiveCost,
  getMaharEffectiveCost,
  type HoneymoonPlan,
  type MaharItem,
} from "../../data/extras";
import {
  Assignee,
  BudgetItem,
  BudgetPlan,
  PaymentMethod,
  PaymentTransaction,
  SavingsDeposit,
  SeserahanItem,
  SeserahanStatus,
  TaskItem,
  TransactionSourceType,
  VendorItem,
  formatCompactRupiah,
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
  AnimatedNumber,
  AnimatedPercentage,
  AnimatePresence,
  LayoutGroup,
  MOTION_EASINGS,
  MOTION_SPRINGS,
  MOTION_TRANSITIONS,
  fadeVariants,
  listItemVariants,
  modalPanelVariants,
  motion,
  pageVariants,
} from "../motion";
import {
  CircularProgressRing,
  EmptyState,
  PageHeader,
  ProgressTrack,
  SectionPanel,
  StatusPill,
} from "../ui";
import SeserahanDetailForm from "./SeserahanDetailForm";
import TabunganSection from "./TabunganSection";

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
    { id: "mahar", label: "Mahar" },
    { id: "activity", label: "Aktivitas" },
    { id: "honeymoon", label: "Bulan Madu" },
  ];

type AnggaranSubTab = "budgeting" | "dana" | "pembayaran";

/* ---------------- ANGGARAN ---------------- */
type AnggaranViewProps = {
  activeSubTab?: AnggaranSubTab;
  onSubTabChange?: (tab: AnggaranSubTab) => void;
  daysRemaining?: number;
  hasWeddingDate?: boolean;
  savingsDeposits?: SavingsDeposit[];
  onQuickDeposit?: (amount: number, actor: Assignee, note?: string) => void;
  onDeleteSavingsDeposit?: (id: string) => void;
  onBackToDashboard?: () => void;
  targetBudget: number;
  collectedFund: number;
  onUpdateTargetBudget: (amount: number) => void;
  onUpdateCollectedFund: (amount: number) => void;
  budgets: BudgetItem[];
  seserahanItems: SeserahanItem[];
  maharItems?: MaharItem[];
  maharCategories?: string[];
  honeymoon?: HoneymoonPlan;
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
  onGoToAktivitas?: () => void;
  onGoToVendor?: () => void;
  onGoToSeserahan: () => void;
  onGoToMahar?: () => void;
  onGoToBulanMadu?: () => void;
};

export function AnggaranView({
  activeSubTab,
  onSubTabChange,
  daysRemaining = 0,
  hasWeddingDate = false,
  savingsDeposits = [],
  onDeleteSavingsDeposit,
  onBackToDashboard,
  targetBudget,
  collectedFund,
  budgets,
  seserahanItems,
  maharItems = [],
  maharCategories = [...MAHAR_CATEGORIES],
  honeymoon,
  payments,
  tasks,
  vendors,
  vendorCategories,
  seserahanCategories,
  taskCategories,
  onUpdateBudget,
  onTogglePaid,
  onDeleteBudget,
  onAddPayment,
  onUpdatePayment,
  onDeletePayment,
  onGoToAktivitas,
  onGoToVendor,
  onGoToSeserahan,
  onGoToMahar,
  onGoToBulanMadu,
}: AnggaranViewProps) {
  const [internalSubTab, setInternalSubTab] =
    useState<AnggaranSubTab>("budgeting");
  const subTab = activeSubTab ?? internalSubTab;
  const setSubTab = (tab: AnggaranSubTab) => {
    setInternalSubTab(tab);
    onSubTabChange?.(tab);
  };
  const [activePlan, setActivePlan] = useState<BudgetPlan>("Plan A");
  const [search, setSearch] = useState("");
  const [editingTarget, setEditingTarget] = useState(false);
  const [targetInput, setTargetInput] = useState(String(targetBudget));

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
  const [txMaharId, setTxMaharId] = useState("");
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
  const focusRestoreRafRef = useRef<number | null>(null);

  const scheduleTriggerFocus = () => {
    if (focusRestoreRafRef.current !== null) {
      window.cancelAnimationFrame(focusRestoreRafRef.current);
    }
    focusRestoreRafRef.current = window.requestAnimationFrame(() => {
      focusRestoreRafRef.current = null;
      txCalendarTriggerRef.current?.focus();
    });
  };

  const closeTxCalendar = (restoreFocus = false) => {
    setShowTxCalendar(false);
    if (restoreFocus) {
      scheduleTriggerFocus();
    }
  };

  useEffect(() => {
    return () => {
      if (focusRestoreRafRef.current !== null) {
        window.cancelAnimationFrame(focusRestoreRafRef.current);
        focusRestoreRafRef.current = null;
      }
    };
  }, []);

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
        if (focusRestoreRafRef.current !== null) {
          window.cancelAnimationFrame(focusRestoreRafRef.current);
        }
        focusRestoreRafRef.current = window.requestAnimationFrame(() => {
          focusRestoreRafRef.current = null;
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

  // Automatic Aktivitas, Vendor, Seserahan & Mahar Budget Rollups
  const aktivitasBudgetItems = tasks.filter(
    (t) => typeof t.budgetEstimate === "number" && t.budgetEstimate > 0
  );
  const aktivitasTotalBudget = aktivitasBudgetItems.reduce(
    (sum, t) => sum + (t.budgetEstimate ?? 0),
    0
  );
  const showAktivitasRow =
    activePlan === "Plan A" &&
    ("aktivitas".includes(search.toLowerCase()) ||
      "otomatis".includes(search.toLowerCase()) ||
      !search.trim());

  const vendorBudgetItems = vendors.filter((v) => v.inBudget && v.price > 0);
  const vendorTotalBudget = vendorBudgetItems.reduce(
    (sum, v) => sum + v.price,
    0
  );
  const showVendorRow =
    activePlan === "Plan A" &&
    ("vendor".includes(search.toLowerCase()) ||
      "otomatis".includes(search.toLowerCase()) ||
      !search.trim());

  const seserahanTotalBudget = seserahanItems.reduce(
    (sum, item) => sum + item.estimate,
    0
  );
  const showSeserahanRow =
    activePlan === "Plan A" &&
    ("seserahan".includes(search.toLowerCase()) ||
      "otomatis".includes(search.toLowerCase()) ||
      !search.trim());

  const maharNominalItems = maharItems.filter(
    (item) => getMaharEffectiveCost(item) > 0
  );
  const maharTotalBudget = maharNominalItems.reduce(
    (sum, item) => sum + getMaharEffectiveCost(item),
    0
  );
  const showMaharRow =
    activePlan === "Plan A" &&
    ("mas kawin".includes(search.toLowerCase()) ||
      "mahar".includes(search.toLowerCase()) ||
      "otomatis".includes(search.toLowerCase()) ||
      !search.trim());

  const resolvedHoneymoon = honeymoon ?? createDefaultHoneymoonPlan();
  const honeymoonTotalBudget = getHoneymoonEffectiveCost(resolvedHoneymoon);
  const showHoneymoonRow =
    activePlan === "Plan A" &&
    honeymoonTotalBudget > 0 &&
    ("bulan madu".includes(search.toLowerCase()) ||
      (resolvedHoneymoon.destination?.name ?? "")
        .toLowerCase()
        .includes(search.toLowerCase()) ||
      "otomatis".includes(search.toLowerCase()) ||
      !search.trim());

  const manualBudgets = budgets.filter((b) => !b.id.startsWith("bud-ven-"));

  const planItems = manualBudgets.filter(
    (b) =>
      b.plan === activePlan &&
      (b.title.toLowerCase().includes(search.toLowerCase()) ||
        b.vendor.toLowerCase().includes(search.toLowerCase()))
  );

  const manualPlanTotal = manualBudgets
    .filter((b) => b.plan === activePlan)
    .reduce((sum, b) => sum + b.amount, 0);

  // Include Aktivitas, Vendor, Seserahan, Mahar & Bulan Madu rollups in Plan A total estimation
  const planTotal =
    activePlan === "Plan A"
      ? manualPlanTotal +
        aktivitasTotalBudget +
        vendorTotalBudget +
        seserahanTotalBudget +
        maharTotalBudget +
        honeymoonTotalBudget
      : manualPlanTotal;

  const totalRealisasi = payments.reduce((sum, p) => sum + p.amount, 0);
  const vendorRealisasi = payments
    .filter((p) => p.sourceType === "vendor" || Boolean(p.vendorId))
    .reduce((sum, p) => sum + p.amount, 0);
  const seserahanRealisasi = payments
    .filter((p) => p.sourceType === "seserahan" || Boolean(p.seserahanItemId))
    .reduce((sum, p) => sum + p.amount, 0);
  const maharRealisasi = payments
    .filter((p) => p.sourceType === "mahar" || Boolean(p.maharItemId))
    .reduce((sum, p) => sum + p.amount, 0);
  const activityRealisasi = payments
    .filter((p) => p.sourceType === "activity" || Boolean(p.activityId))
    .reduce((sum, p) => sum + p.amount, 0);
  const honeymoonRealisasi = payments
    .filter((p) => p.sourceType === "honeymoon")
    .reduce((sum, p) => sum + p.amount, 0);

  const filteredPayments =
    sourceFilter === "all"
      ? payments
      : payments.filter((p) => p.sourceType === sourceFilter);

  const prefersReducedMotion = useReducedMotion();

  const usedPct =
    targetBudget > 0
      ? Math.min(100, Math.round((planTotal / targetBudget) * 100))
      : 0;
  const remainingTarget = targetBudget - planTotal;
  const remainingAfterRealisasi = targetBudget - totalRealisasi;
  const realisasiPct =
    targetBudget > 0
      ? Math.min(100, Math.round((totalRealisasi / targetBudget) * 100))
      : 0;

  // Distribusi anggaran berdasarkan data aktual plan aktif (+ rekap otomatis pada Plan A)
  const distributionMap = new Map<
    string,
    { key: string; label: string; amount: number; count: number }
  >();
  for (const item of manualBudgets) {
    if (item.plan !== activePlan) continue;
    const rawLabel = (item.category || item.title).trim() || "Lainnya";
    const mapKey = rawLabel.toLowerCase();
    const existing = distributionMap.get(mapKey);
    if (existing) {
      existing.amount += item.amount;
      existing.count += 1;
    } else {
      distributionMap.set(mapKey, {
        key: mapKey,
        label: rawLabel,
        amount: item.amount,
        count: 1,
      });
    }
  }
  if (activePlan === "Plan A" && aktivitasTotalBudget > 0) {
    distributionMap.set("__aktivitas__", {
      key: "__aktivitas__",
      label: "Aktivitas (Otomatis)",
      amount: aktivitasTotalBudget,
      count: aktivitasBudgetItems.length,
    });
  }
  if (activePlan === "Plan A" && vendorTotalBudget > 0) {
    distributionMap.set("__vendor__", {
      key: "__vendor__",
      label: "Vendor (Otomatis)",
      amount: vendorTotalBudget,
      count: vendorBudgetItems.length,
    });
  }
  if (activePlan === "Plan A" && seserahanTotalBudget > 0) {
    distributionMap.set("__seserahan__", {
      key: "__seserahan__",
      label: "Seserahan (Otomatis)",
      amount: seserahanTotalBudget,
      count: seserahanItems.length,
    });
  }
  if (activePlan === "Plan A" && maharTotalBudget > 0) {
    distributionMap.set("__mahar__", {
      key: "__mahar__",
      label: "Mas Kawin & Mahar (Otomatis)",
      amount: maharTotalBudget,
      count: maharNominalItems.length,
    });
  }
  if (activePlan === "Plan A" && honeymoonTotalBudget > 0) {
    distributionMap.set("__honeymoon__", {
      key: "__honeymoon__",
      label: "Bulan Madu (Otomatis)",
      amount: honeymoonTotalBudget,
      count: 1,
    });
  }
  const distributionItems = Array.from(distributionMap.values()).sort(
    (a, b) => b.amount - a.amount
  );
  const maxDistributionAmount = Math.max(
    1,
    ...distributionItems.map((entry) => entry.amount)
  );
  const distributionColors = [
    "bg-primary",
    "bg-accent-gold",
    "bg-status-ok",
    "bg-accent-sage",
    "bg-accent-rose",
  ];

  // Ringkasan status lunas vs tertunda lintas seluruh pos & breakdown sumber/metode pembayaran aktual
  let paidItemsCount = 0;
  let unpaidItemsCount = 0;
  let paidBudgetTotal = 0;
  let unpaidBudgetTotal = 0;

  for (const item of manualBudgets) {
    if (item.plan !== activePlan) continue;
    const paidViaTx = payments
      .filter((p) => p.budgetItemId === item.id)
      .reduce((sum, p) => sum + p.amount, 0);
    const effectivePaid = item.paid ? item.amount : Math.min(item.amount, paidViaTx);
    if (item.paid || (item.amount > 0 && paidViaTx >= item.amount)) {
      paidItemsCount += 1;
      paidBudgetTotal += item.amount;
    } else {
      unpaidItemsCount += 1;
      unpaidBudgetTotal += Math.max(0, item.amount - effectivePaid);
    }
  }

  if (activePlan === "Plan A") {
    for (const t of aktivitasBudgetItems) {
      const target = t.budgetEstimate ?? 0;
      const paid = payments
        .filter((p) => p.activityId === t.id)
        .reduce((sum, p) => sum + p.amount, 0);
      if (target > 0 && paid >= target) {
        paidItemsCount += 1;
        paidBudgetTotal += target;
      } else {
        unpaidItemsCount += 1;
        unpaidBudgetTotal += Math.max(0, target - paid);
      }
    }
    for (const v of vendorBudgetItems) {
      const target = v.price;
      const paid = payments
        .filter((p) => p.vendorId === v.id)
        .reduce((sum, p) => sum + p.amount, 0);
      if (target > 0 && paid >= target) {
        paidItemsCount += 1;
        paidBudgetTotal += target;
      } else {
        unpaidItemsCount += 1;
        unpaidBudgetTotal += Math.max(0, target - paid);
      }
    }
    for (const s of seserahanItems) {
      if (s.estimate <= 0) continue;
      const paid = payments
        .filter((p) => p.seserahanItemId === s.id)
        .reduce((sum, p) => sum + p.amount, 0);
      if (paid >= s.estimate) {
        paidItemsCount += 1;
        paidBudgetTotal += s.estimate;
      } else {
        unpaidItemsCount += 1;
        unpaidBudgetTotal += Math.max(0, s.estimate - paid);
      }
    }
    for (const m of maharNominalItems) {
      const target = getMaharEffectiveCost(m);
      const paid = payments
        .filter((p) => p.maharItemId === m.id)
        .reduce((sum, p) => sum + p.amount, 0);
      if (target > 0 && paid >= target) {
        paidItemsCount += 1;
        paidBudgetTotal += target;
      } else {
        unpaidItemsCount += 1;
        unpaidBudgetTotal += Math.max(0, target - paid);
      }
    }
    if (honeymoonTotalBudget > 0) {
      if (honeymoonRealisasi >= honeymoonTotalBudget) {
        paidItemsCount += 1;
        paidBudgetTotal += honeymoonTotalBudget;
      } else {
        unpaidItemsCount += 1;
        unpaidBudgetTotal += Math.max(
          0,
          honeymoonTotalBudget - honeymoonRealisasi
        );
      }
    }
  }
  const otherRealisasi = Math.max(
    0,
    totalRealisasi -
      vendorRealisasi -
      seserahanRealisasi -
      maharRealisasi -
      activityRealisasi -
      honeymoonRealisasi
  );
  const paymentSourceBreakdown = [
    {
      key: "vendor",
      label: "Vendor",
      amount: vendorRealisasi,
      barClass: "bg-primary",
    },
    {
      key: "seserahan",
      label: "Seserahan",
      amount: seserahanRealisasi,
      barClass: "bg-accent-gold",
    },
    {
      key: "mahar",
      label: "Mas Kawin & Mahar",
      amount: maharRealisasi,
      barClass: "bg-accent-rose",
    },
    {
      key: "activity",
      label: "Aktivitas",
      amount: activityRealisasi,
      barClass: "bg-status-ok",
    },
    ...(honeymoonRealisasi > 0 || honeymoonTotalBudget > 0
      ? [
        {
          key: "honeymoon",
          label: "Bulan Madu",
          amount: honeymoonRealisasi,
          barClass: "bg-accent-sage",
        },
      ]
      : []),
    ...(otherRealisasi > 0
      ? [
        {
          key: "other",
          label: "Lainnya",
          amount: otherRealisasi,
          barClass: "bg-accent-sage",
        },
      ]
      : []),
  ];
  const maxPaymentSourceAmount = Math.max(
    1,
    ...paymentSourceBreakdown.map((item) => item.amount)
  );
  const paymentMethodStats = PAYMENT_METHODS.map((method) => {
    const methodPayments = payments.filter((p) => p.method === method);
    return {
      method,
      count: methodPayments.length,
      amount: methodPayments.reduce((sum, p) => sum + p.amount, 0),
    };
  }).filter((item) => item.count > 0);

  const resetTxForm = () => {
    setEditingTxId(null);
    setTxSourceType("vendor");
    setTxRelatedCategory("");
    setTxVendorId("");
    setTxSeserahanId("");
    setTxMaharId("");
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
    setTxMaharId("");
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
    setTxMaharId("");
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

  const handleSelectMahar = (itemId: string) => {
    setTxMaharId(itemId);
    const m = maharItems.find((item) => item.id === itemId);
    if (!m) return;
    const paidSoFar = payments
      .filter((p) => p.maharItemId === m.id && p.id !== editingTxId)
      .reduce((sum, p) => sum + p.amount, 0);
    const targetNominal = getMaharEffectiveCost(m);
    const remaining = Math.max(0, targetNominal - paidSoFar);
    setTxTitle(m.name);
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
    const estimateAmount =
      typeof t.budgetEstimate === "number" && t.budgetEstimate > 0
        ? t.budgetEstimate
        : (linkedBudget?.amount ?? 0);

    if (estimateAmount > 0) {
      const paidSoFar = payments
        .filter(
          (p) =>
            (p.activityId === t.id ||
              (linkedBudget && p.budgetItemId === linkedBudget.id)) &&
            p.id !== editingTxId
        )
        .reduce((sum, p) => sum + p.amount, 0);
      const remaining = Math.max(0, estimateAmount - paidSoFar);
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
    if (txSourceType === "mahar" && (!txRelatedCategory || !txMaharId)) {
      setTxError("Pilih kategori dan item mahar terkait terlebih dahulu.");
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
    } else if (txSourceType === "mahar") {
      resolvedCategory = "Mas Kawin & Mahar";
    } else if (txSourceType === "honeymoon") {
      resolvedCategory = "Bulan Madu";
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
      maharItemId: txSourceType === "mahar" ? txMaharId : undefined,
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
    } else if (src === "mahar") {
      const m = maharItems.find((item) => item.id === tx.maharItemId);
      setTxRelatedCategory(m?.category ?? "");
    } else if (src === "activity") {
      const a = tasks.find((item) => item.id === tx.activityId);
      setTxRelatedCategory(a?.category ?? tx.category);
    } else {
      setTxRelatedCategory("");
    }

    setTxVendorId(tx.vendorId ?? "");
    setTxSeserahanId(tx.seserahanItemId ?? "");
    setTxMaharId(tx.maharItemId ?? "");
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
    <div className="space-y-4">
      {/* Sub-tabs: satu baris horizontal proporsional dengan indikator animasi */}
      <LayoutGroup id="anggaran-subtabs">
        <div
          role="tablist"
          aria-label="Menu Anggaran"
          className="flex w-full flex-nowrap items-center gap-1 overflow-x-auto rounded-2xl border border-border bg-surface-subtle p-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {(
            [
              { id: "budgeting", label: "Budgeting" },
              { id: "dana", label: "Tabungan" },
              { id: "pembayaran", label: "Pembayaran" },
            ] as const
          ).map((tab) => {
            const isActive = subTab === tab.id;
            return (
              <motion.button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setSubTab(tab.id)}
                whileTap={{ scale: 0.97 }}
                transition={MOTION_TRANSITIONS.micro}
                className={`relative min-w-0 flex-1 shrink-0 whitespace-nowrap rounded-xl px-3 py-2 text-xs font-semibold transition-colors sm:px-4 ${isActive
                  ? "text-primary-foreground"
                  : "text-secondary-foreground hover:bg-surface-muted hover:text-foreground"
                  }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="anggaran-subtab-pill"
                    transition={MOTION_SPRINGS.snappy}
                    className="absolute inset-0 rounded-xl bg-primary shadow-sm"
                    aria-hidden="true"
                  />
                )}
                <span className="relative z-10">{tab.label}</span>
              </motion.button>
            );
          })}
        </div>
      </LayoutGroup>

      <AnimatePresence mode="wait" initial={false}>
        {subTab === "budgeting" && (
          <motion.div
            key="tab-budgeting"
            variants={pageVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            className="space-y-4"
          >
            <PageHeader
              title="Budgeting"
              subtitle="Rencanakan alokasi pos pengeluaran dan pantau target anggaran"
              backAction={
                onBackToDashboard
                  ? { label: "Kembali ke beranda", onClick: onBackToDashboard }
                  : undefined
              }
            />

            {/* Hero Ringkasan Budgeting + Circular Progress + Progress Bar + 3 Stats */}
            <SectionPanel variant="hero" ariaLabel="Ringkasan budgeting">
              <div className="flex items-center justify-between gap-3 sm:gap-4">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <p className="text-xs font-medium text-muted-foreground">
                      Terpakai ({activePlan})
                    </p>
                    <StatusPill tone={remainingTarget >= 0 ? "ok" : "warning"}>
                      {remainingTarget >= 0
                        ? "Surplus Aman"
                        : "Melebihi Target"}
                    </StatusPill>
                  </div>
                  <p className="mt-1 font-serif text-2xl font-normal leading-tight text-foreground tabular-nums-wedding sm:text-4xl">
                    <AnimatedNumber
                      value={planTotal}
                      formatter={formatCompactRupiah}
                    />
                  </p>
                  <p className="mt-0.5 truncate text-xs text-muted-foreground tabular-nums-wedding">
                    <AnimatedNumber
                      value={planTotal}
                      formatter={formatRupiah}
                    />
                  </p>
                  <p className="mt-1.5 text-xs text-secondary-foreground">
                    dari target{" "}
                    <AnimatedNumber
                      value={targetBudget}
                      formatter={formatCompactRupiah}
                    />
                    ,{" "}
                    {remainingTarget >= 0 ? (
                      <>
                        sisa{" "}
                        <b className="font-semibold text-status-ok tabular-nums-wedding">
                          <AnimatedNumber
                            value={remainingTarget}
                            formatter={formatCompactRupiah}
                          />
                        </b>
                      </>
                    ) : (
                      <>
                        lebih{" "}
                        <b className="font-semibold text-accent-rose tabular-nums-wedding">
                          <AnimatedNumber
                            value={Math.abs(remainingTarget)}
                            formatter={formatCompactRupiah}
                          />
                        </b>
                      </>
                    )}
                  </p>
                </div>

                <CircularProgressRing
                  value={usedPct}
                  size={94}
                  strokeWidth={7}
                  trackStrokeWidth={5}
                  ariaLabel={`Penggunaan anggaran ${usedPct}%`}
                  centerContent={
                    <span className="font-serif text-xl font-normal text-primary tabular-nums-wedding sm:text-2xl">
                      <AnimatedPercentage value={usedPct} />
                    </span>
                  }
                />
              </div>

              {/* Progress Penggunaan Anggaran */}
              <div className="mt-3.5 space-y-1.5">
                <div className="flex items-center justify-between gap-2 text-[11px]">
                  <span className="font-medium text-muted-foreground">
                    Progress penggunaan anggaran
                  </span>
                  <span className="font-semibold text-foreground tabular-nums-wedding">
                    <AnimatedPercentage value={usedPct} />
                  </span>
                </div>
                <ProgressTrack
                  value={usedPct}
                  size="md"
                  variant={remainingTarget >= 0 ? "gradient" : "solid"}
                  barClassName={remainingTarget < 0 ? "bg-accent-rose" : ""}
                />
              </div>

              <div className="mt-3.5 grid grid-cols-3 divide-x divide-border border-t border-divider pt-3">
                <div className="min-w-0 pr-2">
                  <p className="font-serif text-sm font-medium leading-tight text-foreground tabular-nums-wedding sm:text-lg">
                    <AnimatedNumber
                      value={targetBudget}
                      formatter={formatCompactRupiah}
                    />
                  </p>
                  <p className="mt-0.5 text-[11px] leading-tight text-muted-foreground">
                    Target
                  </p>
                </div>

                <div className="min-w-0 px-2">
                  <p className="font-serif text-sm font-medium leading-tight text-foreground tabular-nums-wedding sm:text-lg">
                    <AnimatedNumber
                      value={planTotal}
                      formatter={formatCompactRupiah}
                    />
                  </p>
                  <p className="mt-0.5 text-[11px] leading-tight text-muted-foreground">
                    Terpakai
                  </p>
                </div>

                <div className="min-w-0 pl-2">
                  <p
                    className={`font-serif text-sm font-medium leading-tight tabular-nums-wedding sm:text-lg ${remainingTarget >= 0
                      ? "text-status-ok"
                      : "text-accent-rose"
                      }`}
                  >
                    {remainingTarget >= 0 ? (
                      <AnimatedNumber
                        value={remainingTarget}
                        formatter={formatCompactRupiah}
                      />
                    ) : (
                      <>
                        -
                        <AnimatedNumber
                          value={Math.abs(remainingTarget)}
                          formatter={formatCompactRupiah}
                        />
                      </>
                    )}
                  </p>
                  <p className="mt-0.5 text-[11px] leading-tight text-muted-foreground">
                    {remainingTarget >= 0 ? "Sisa" : "Lebih"}
                  </p>
                </div>
              </div>
            </SectionPanel>

            {/* Grafik Distribusi Anggaran per Kategori (Data Aktual) */}
            <SectionPanel
              className="!p-4"
              ariaLabel="Grafik distribusi anggaran"
            >
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="font-serif text-base font-medium text-foreground sm:text-lg">
                    Distribusi Anggaran
                  </h3>
                  <p className="text-[11px] text-muted-foreground">
                    Proporsi kategori pengeluaran aktual ({activePlan})
                  </p>
                </div>
                <StatusPill tone="muted">
                  {distributionItems.length} kategori
                </StatusPill>
              </div>

              {distributionItems.length === 0 ? (
                <p className="py-4 text-center text-xs text-muted-foreground">
                  Belum ada kategori anggaran di {activePlan}.
                </p>
              ) : (
                <div className="space-y-2.5">
                  {distributionItems.map((entry, idx) => {
                    const sharePct =
                      planTotal > 0
                        ? Math.round((entry.amount / planTotal) * 100)
                        : 0;
                    const barWidthPct = Math.max(
                      4,
                      Math.round((entry.amount / maxDistributionAmount) * 100)
                    );
                    const barColor =
                      distributionColors[idx % distributionColors.length];

                    return (
                      <motion.div
                        key={entry.key}
                        initial={
                          prefersReducedMotion ? false : { opacity: 0, y: 4 }
                        }
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, amount: "some" }}
                        transition={
                          prefersReducedMotion
                            ? { duration: 0 }
                            : {
                              duration: 0.25,
                              delay: Math.min(idx * 0.04, 0.24),
                              ease: MOTION_EASINGS.appleOut,
                            }
                        }
                        className="space-y-1"
                      >
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <div className="flex min-w-0 items-center gap-1.5">
                            <span
                              className={`h-2 w-2 shrink-0 rounded-full ${barColor}`}
                              aria-hidden="true"
                            />
                            <span className="truncate font-medium text-foreground">
                              {entry.label}
                            </span>
                            <span className="shrink-0 text-[10px] text-muted-foreground">
                              ({entry.count})
                            </span>
                          </div>
                          <span className="shrink-0 font-semibold text-foreground tabular-nums-wedding">
                            {formatCompactRupiah(entry.amount)}{" "}
                            <span className="font-normal text-muted-foreground">
                              ({sharePct}%)
                            </span>
                          </span>
                        </div>
                        <div className="h-2 w-full overflow-hidden rounded-full bg-surface-muted">
                          <motion.div
                            className={`h-full rounded-full ${barColor} ${prefersReducedMotion ? "" : "w-full"}`}
                            style={
                              prefersReducedMotion
                                ? { width: `${barWidthPct}%` }
                                : { transformOrigin: "left" }
                            }
                            initial={
                              prefersReducedMotion ? undefined : { scaleX: 0 }
                            }
                            whileInView={
                              prefersReducedMotion
                                ? undefined
                                : {
                                  scaleX: Math.max(
                                    0,
                                    Math.min(1, barWidthPct / 100)
                                  ),
                                }
                            }
                            viewport={{ once: true, amount: "some" }}
                            transition={
                              prefersReducedMotion
                                ? { duration: 0 }
                                : {
                                  duration: 0.65,
                                  delay: Math.min(idx * 0.05, 0.28),
                                  ease: MOTION_EASINGS.appleOut,
                                }
                            }
                          />
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              )}
            </SectionPanel>

            {/* Plan Tabs & Search */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-1.5">
                {(["Plan A", "Plan B"] as const).map((plan) => {
                  const isPlanActive = activePlan === plan;
                  return (
                    <motion.button
                      key={plan}
                      type="button"
                      onClick={() => setActivePlan(plan)}
                      whileTap={{ scale: 0.97 }}
                      transition={MOTION_TRANSITIONS.micro}
                      className={`min-h-9 rounded-full border px-3.5 text-xs font-medium transition ${isPlanActive
                        ? "border-primary bg-primary font-semibold text-primary-foreground"
                        : "border-border bg-surface text-secondary-foreground hover:border-accent-sage hover:text-foreground"
                        }`}
                    >
                      {plan === "Plan B" ? "Plan B (Grand Ballroom)" : "Plan A"}
                    </motion.button>
                  );
                })}
              </div>

              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari kebutuhan..."
                className="min-h-10 w-full rounded-full border border-border bg-surface px-4 text-xs text-foreground outline-none transition placeholder:text-muted-foreground focus:border-primary sm:w-64"
              />
            </div>

            {/* Daftar Rincian Pengeluaran */}
            <SectionPanel className="overflow-hidden !p-0">
              <div className="flex items-center justify-between gap-2 border-b border-border bg-surface-subtle px-4 py-3">
                <h3 className="font-serif text-base font-medium text-foreground">
                  Rincian Pengeluaran
                </h3>
                <span className="text-xs text-muted-foreground tabular-nums-wedding">
                  {planItems.length +
                    (showAktivitasRow ? 1 : 0) +
                    (showVendorRow ? 1 : 0) +
                    (showSeserahanRow ? 1 : 0) +
                    (showMaharRow ? 1 : 0)}{" "}
                  pos
                </span>
              </div>

              {/* Tampilan Card Mobile & Tablet Sempit (< lg) agar bebas clipping saat sidebar aktif */}
              <div className="divide-y divide-divider lg:hidden">
                {showAktivitasRow && (
                  <div className="space-y-1.5 bg-surface-subtle/60 px-4 py-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex min-w-0 flex-wrap items-center gap-1.5">
                        <span className="text-sm font-semibold text-foreground">
                          Aktivitas
                        </span>
                        <StatusPill tone="ok">Otomatis</StatusPill>
                      </div>
                      <span className="shrink-0 text-sm font-semibold text-foreground tabular-nums-wedding">
                        {formatCompactRupiah(aktivitasTotalBudget)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <p className="min-w-0 flex-1 text-xs text-secondary-foreground">
                        Rekap {aktivitasBudgetItems.length} aktivitas (Realisasi{" "}
                        {formatCompactRupiah(activityRealisasi)})
                      </p>
                      {onGoToAktivitas && (
                        <motion.button
                          type="button"
                          onClick={onGoToAktivitas}
                          whileTap={{ scale: 0.96 }}
                          transition={MOTION_TRANSITIONS.micro}
                          className="shrink-0 text-xs font-semibold text-primary underline"
                        >
                          Kelola →
                        </motion.button>
                      )}
                    </div>
                  </div>
                )}

                {showVendorRow && (
                  <div className="space-y-1.5 bg-surface-subtle/60 px-4 py-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex min-w-0 flex-wrap items-center gap-1.5">
                        <span className="text-sm font-semibold text-foreground">
                          Vendor
                        </span>
                        <StatusPill tone="ok">Otomatis</StatusPill>
                      </div>
                      <span className="shrink-0 text-sm font-semibold text-foreground tabular-nums-wedding">
                        {formatCompactRupiah(vendorTotalBudget)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <p className="min-w-0 flex-1 text-xs text-secondary-foreground">
                        Rekap {vendorBudgetItems.length} vendor (Realisasi{" "}
                        {formatCompactRupiah(vendorRealisasi)})
                      </p>
                      {onGoToVendor && (
                        <motion.button
                          type="button"
                          onClick={onGoToVendor}
                          whileTap={{ scale: 0.96 }}
                          transition={MOTION_TRANSITIONS.micro}
                          className="shrink-0 text-xs font-semibold text-primary underline"
                        >
                          Kelola →
                        </motion.button>
                      )}
                    </div>
                  </div>
                )}

                {showSeserahanRow && (
                  <div className="space-y-1.5 bg-surface-subtle/60 px-4 py-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex min-w-0 flex-wrap items-center gap-1.5">
                        <span className="text-sm font-semibold text-foreground">
                          Seserahan
                        </span>
                        <StatusPill tone="ok">Otomatis</StatusPill>
                      </div>
                      <span className="shrink-0 text-sm font-semibold text-foreground tabular-nums-wedding">
                        {formatCompactRupiah(seserahanTotalBudget)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <p className="min-w-0 flex-1 text-xs text-secondary-foreground">
                        Rekap {seserahanItems.length} barang (Realisasi{" "}
                        {formatCompactRupiah(seserahanRealisasi)})
                      </p>
                      <motion.button
                        type="button"
                        onClick={onGoToSeserahan}
                        whileTap={{ scale: 0.96 }}
                        transition={MOTION_TRANSITIONS.micro}
                        className="shrink-0 text-xs font-semibold text-primary underline"
                      >
                        Kelola →
                      </motion.button>
                    </div>
                  </div>
                )}

                {showMaharRow && (
                  <div className="space-y-1.5 bg-surface-subtle/60 px-4 py-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex min-w-0 flex-wrap items-center gap-1.5">
                        <span className="text-sm font-semibold text-foreground">
                          Mas Kawin &amp; Mahar
                        </span>
                        <StatusPill tone="ok">Otomatis</StatusPill>
                      </div>
                      <span className="shrink-0 text-sm font-semibold text-foreground tabular-nums-wedding">
                        {formatCompactRupiah(maharTotalBudget)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <p className="min-w-0 flex-1 text-xs text-secondary-foreground">
                        Rekap {maharNominalItems.length} item mahar (Realisasi{" "}
                        {formatCompactRupiah(maharRealisasi)})
                      </p>
                      {onGoToMahar && (
                        <motion.button
                          type="button"
                          onClick={onGoToMahar}
                          whileTap={{ scale: 0.96 }}
                          transition={MOTION_TRANSITIONS.micro}
                          className="shrink-0 text-xs font-semibold text-primary underline"
                        >
                          Kelola →
                        </motion.button>
                      )}
                    </div>
                  </div>
                )}

                {planItems.map((item) => {
                  const linkedTasks = tasks.filter(
                    (t) => t.budgetItemId === item.id
                  );

                  if (editingBudgetId === item.id) {
                    return (
                      <div
                        key={item.id}
                        className="space-y-2 bg-surface-subtle px-4 py-3"
                      >
                        <input
                          type="text"
                          autoFocus
                          value={editBudgetTitle}
                          onChange={(e) => setEditBudgetTitle(e.target.value)}
                          placeholder="Kebutuhan"
                          className="w-full rounded-xl border border-border bg-surface px-3 py-2 text-xs text-foreground outline-none focus:border-primary"
                        />
                        <div className="grid grid-cols-2 gap-2">
                          <input
                            type="text"
                            value={editBudgetVendor}
                            onChange={(e) =>
                              setEditBudgetVendor(e.target.value)
                            }
                            placeholder="Vendor"
                            className="w-full rounded-xl border border-border bg-surface px-3 py-2 text-xs text-foreground outline-none focus:border-primary"
                          />
                          <input
                            type="number"
                            min={0}
                            value={editBudgetAmount}
                            onChange={(e) =>
                              setEditBudgetAmount(e.target.value)
                            }
                            placeholder="Budget"
                            className="w-full rounded-xl border border-border bg-surface px-3 py-2 text-right text-xs font-semibold text-foreground outline-none focus:border-primary tabular-nums-wedding"
                          />
                        </div>
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => setEditingBudgetId(null)}
                            className="rounded-lg border border-border bg-surface px-3 py-1.5 text-xs font-semibold text-secondary-foreground"
                          >
                            Batal
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              const num = Number(editBudgetAmount);
                              if (!editBudgetTitle.trim() || num <= 0) return;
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
                            className="rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground"
                          >
                            Simpan
                          </button>
                        </div>
                      </div>
                    );
                  }

                  return (
                    <div key={item.id} className="space-y-1.5 px-4 py-3">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-medium text-foreground">
                            {item.title}
                          </p>
                          <p className="text-xs text-secondary-foreground">
                            {item.vendor}
                          </p>
                        </div>
                        <span className="shrink-0 text-sm font-semibold text-foreground tabular-nums-wedding">
                          {formatRupiah(item.amount)}
                        </span>
                      </div>

                      {linkedTasks.length > 0 && (
                        <div className="space-y-1 pt-0.5">
                          <StatusPill tone="muted">
                            {linkedTasks.length} aktivitas terkait
                          </StatusPill>
                          <ul className="space-y-0.5 pl-1 text-[11px] text-secondary-foreground">
                            {linkedTasks.map((lt) => (
                              <li
                                key={lt.id}
                                className={
                                  lt.status === "Selesai"
                                    ? "text-muted-foreground line-through"
                                    : ""
                                }
                              >
                                • {lt.title}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      <div className="flex items-center justify-between gap-2 pt-0.5">
                        <StatusPill tone={item.paid ? "ok" : "warning"}>
                          {item.paid ? "Lunas" : "Belum Lunas"}
                        </StatusPill>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingBudgetId(item.id);
                              setEditBudgetTitle(item.title);
                              setEditBudgetVendor(item.vendor);
                              setEditBudgetAmount(String(item.amount));
                            }}
                            className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-secondary-foreground hover:bg-surface-muted hover:text-foreground"
                          >
                            <EditIcon className="h-3.5 w-3.5" />
                            <span>Ubah</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteBudget(item.id)}
                            className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-muted-foreground hover:bg-accent-rose-soft hover:text-accent-rose"
                          >
                            <TrashIcon className="h-3.5 w-3.5" />
                            <span>Hapus</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}

                {planItems.length === 0 &&
                  !showAktivitasRow &&
                  !showVendorRow &&
                  !showSeserahanRow &&
                  !showMaharRow && (
                  <p className="px-4 py-8 text-center text-xs text-muted-foreground">
                    Belum ada pos pengeluaran di {activePlan}.
                  </p>
                )}

                <div className="flex items-center justify-between gap-2 bg-surface-muted/50 px-4 py-3 text-xs font-semibold text-foreground">
                  <span>TOTAL BUDGET ({activePlan})</span>
                  <span className="tabular-nums-wedding">
                    {formatRupiah(planTotal)}
                  </span>
                </div>
              </div>

              {/* Tampilan Tabel Desktop (lg+) */}
              <div className="hidden overflow-x-auto lg:block">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-border bg-surface-subtle text-[11px] font-semibold tracking-wider text-secondary-foreground uppercase">
                    <tr>
                      <th className="px-4 py-3">Kebutuhan</th>
                      <th className="px-4 py-3">Vendor / Sumber</th>
                      <th className="px-4 py-3 text-right">Budget</th>
                      <th className="px-4 py-3 text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-divider">
                    <AnimatePresence initial={false}>
                      {/* Automatic Rollup Rows: Aktivitas, Vendor, Seserahan, Mas Kawin & Mahar */}
                      {showAktivitasRow && (
                        <motion.tr
                          key="aktivitas-rollup"
                          variants={fadeVariants}
                          initial="initial"
                          animate="animate"
                          exit="exit"
                          className="bg-surface-subtle/60 hover:bg-surface-muted/40"
                        >
                          <td className="px-5 font-semibold text-foreground">
                            <div className="flex items-center gap-2 py-3.5">
                              <span>Aktivitas</span>
                              <StatusPill tone="ok">Otomatis</StatusPill>
                            </div>
                          </td>
                          <td className="px-5 text-xs text-secondary-foreground">
                            <div className="py-3.5">
                              Rekap {aktivitasBudgetItems.length} aktivitas
                              (Realisasi: {formatRupiah(activityRealisasi)})
                            </div>
                          </td>
                          <td className="px-5 text-right font-semibold text-foreground tabular-nums-wedding">
                            <div className="py-3.5">
                              {formatRupiah(aktivitasTotalBudget)}
                            </div>
                          </td>
                          <td className="px-5 text-right">
                            <div className="py-3.5">
                              {onGoToAktivitas && (
                                <motion.button
                                  type="button"
                                  onClick={onGoToAktivitas}
                                  whileTap={{ scale: 0.96 }}
                                  transition={MOTION_TRANSITIONS.micro}
                                  className="text-xs font-semibold text-primary underline hover:opacity-80"
                                >
                                  Kelola →
                                </motion.button>
                              )}
                            </div>
                          </td>
                        </motion.tr>
                      )}

                      {showVendorRow && (
                        <motion.tr
                          key="vendor-rollup"
                          variants={fadeVariants}
                          initial="initial"
                          animate="animate"
                          exit="exit"
                          className="bg-surface-subtle/60 hover:bg-surface-muted/40"
                        >
                          <td className="px-5 font-semibold text-foreground">
                            <div className="flex items-center gap-2 py-3.5">
                              <span>Vendor</span>
                              <StatusPill tone="ok">Otomatis</StatusPill>
                            </div>
                          </td>
                          <td className="px-5 text-xs text-secondary-foreground">
                            <div className="py-3.5">
                              Rekap {vendorBudgetItems.length} vendor terdaftar
                              (Realisasi: {formatRupiah(vendorRealisasi)})
                            </div>
                          </td>
                          <td className="px-5 text-right font-semibold text-foreground tabular-nums-wedding">
                            <div className="py-3.5">
                              {formatRupiah(vendorTotalBudget)}
                            </div>
                          </td>
                          <td className="px-5 text-right">
                            <div className="py-3.5">
                              {onGoToVendor && (
                                <motion.button
                                  type="button"
                                  onClick={onGoToVendor}
                                  whileTap={{ scale: 0.96 }}
                                  transition={MOTION_TRANSITIONS.micro}
                                  className="text-xs font-semibold text-primary underline hover:opacity-80"
                                >
                                  Kelola →
                                </motion.button>
                              )}
                            </div>
                          </td>
                        </motion.tr>
                      )}

                      {/* Single Automatic Rollup Row for Seserahan */}
                      {showSeserahanRow && (
                        <motion.tr
                          key="seserahan-rollup"
                          variants={fadeVariants}
                          initial="initial"
                          animate="animate"
                          exit="exit"
                          className="bg-surface-subtle/60 hover:bg-surface-muted/40"
                        >
                          <td className="px-5 font-semibold text-foreground">
                            <div className="flex items-center gap-2 py-3.5">
                              <span>Seserahan</span>
                              <StatusPill tone="ok">Otomatis</StatusPill>
                            </div>
                          </td>
                          <td className="px-5 text-xs text-secondary-foreground">
                            <div className="py-3.5">
                              Rekap {seserahanItems.length} barang seserahan
                              (Realisasi: {formatRupiah(seserahanRealisasi)})
                            </div>
                          </td>
                          <td className="px-5 text-right font-semibold text-foreground tabular-nums-wedding">
                            <div className="py-3.5">
                              {formatRupiah(seserahanTotalBudget)}
                            </div>
                          </td>
                          <td className="px-5 text-right">
                            <div className="py-3.5">
                              <motion.button
                                type="button"
                                onClick={onGoToSeserahan}
                                whileTap={{ scale: 0.96 }}
                                transition={MOTION_TRANSITIONS.micro}
                                className="text-xs font-semibold text-primary underline hover:opacity-80"
                              >
                                Kelola →
                              </motion.button>
                            </div>
                          </td>
                        </motion.tr>
                      )}

                      {/* Single Automatic Rollup Row for Mas Kawin & Mahar */}
                      {showMaharRow && (
                        <motion.tr
                          key="mahar-rollup"
                          variants={fadeVariants}
                          initial="initial"
                          animate="animate"
                          exit="exit"
                          className="bg-surface-subtle/60 hover:bg-surface-muted/40"
                        >
                          <td className="px-5 font-semibold text-foreground">
                            <div className="flex items-center gap-2 py-3.5">
                              <span>Mas Kawin &amp; Mahar</span>
                              <StatusPill tone="ok">Otomatis</StatusPill>
                            </div>
                          </td>
                          <td className="px-5 text-xs text-secondary-foreground">
                            <div className="py-3.5">
                              Rekap {maharNominalItems.length} item mahar
                              (Realisasi: {formatRupiah(maharRealisasi)})
                            </div>
                          </td>
                          <td className="px-5 text-right font-semibold text-foreground tabular-nums-wedding">
                            <div className="py-3.5">
                              {formatRupiah(maharTotalBudget)}
                            </div>
                          </td>
                          <td className="px-5 text-right">
                            <div className="py-3.5">
                              {onGoToMahar && (
                                <motion.button
                                  type="button"
                                  onClick={onGoToMahar}
                                  whileTap={{ scale: 0.96 }}
                                  transition={MOTION_TRANSITIONS.micro}
                                  className="text-xs font-semibold text-primary underline hover:opacity-80"
                                >
                                  Kelola →
                                </motion.button>
                              )}
                            </div>
                          </td>
                        </motion.tr>
                      )}

                      {/* Single Automatic Rollup Row for Bulan Madu */}
                      {showHoneymoonRow && (
                        <motion.tr
                          key="honeymoon-rollup"
                          variants={fadeVariants}
                          initial="initial"
                          animate="animate"
                          exit="exit"
                          className="bg-surface-subtle/60 hover:bg-surface-muted/40"
                        >
                          <td className="px-5 font-semibold text-foreground">
                            <div className="flex items-center gap-2 py-3.5">
                              <span>Bulan Madu</span>
                              <StatusPill tone="ok">Otomatis</StatusPill>
                            </div>
                          </td>
                          <td className="px-5 text-xs text-secondary-foreground">
                            <div className="py-3.5">
                              {resolvedHoneymoon.destination?.name
                                ? `${resolvedHoneymoon.destination.name} · `
                                : ""}
                              Realisasi: {formatRupiah(honeymoonRealisasi)}
                            </div>
                          </td>
                          <td className="px-5 text-right font-semibold text-foreground tabular-nums-wedding">
                            <div className="py-3.5">
                              {formatRupiah(honeymoonTotalBudget)}
                            </div>
                          </td>
                          <td className="px-5 text-right">
                            <div className="py-3.5">
                              {onGoToBulanMadu && (
                                <motion.button
                                  type="button"
                                  onClick={onGoToBulanMadu}
                                  whileTap={{ scale: 0.96 }}
                                  transition={MOTION_TRANSITIONS.micro}
                                  className="text-xs font-semibold text-primary underline hover:opacity-80"
                                >
                                  Kelola →
                                </motion.button>
                              )}
                            </div>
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
                              className="bg-surface-subtle"
                            >
                              <td className="px-4">
                                <div className="py-3">
                                  <input
                                    type="text"
                                    autoFocus
                                    value={editBudgetTitle}
                                    onChange={(e) =>
                                      setEditBudgetTitle(e.target.value)
                                    }
                                    className="w-full rounded-xl border border-border bg-surface px-3 py-1.5 text-xs text-foreground outline-none focus:border-primary"
                                  />
                                </div>
                              </td>
                              <td className="px-4">
                                <div className="py-3">
                                  <input
                                    type="text"
                                    value={editBudgetVendor}
                                    onChange={(e) =>
                                      setEditBudgetVendor(e.target.value)
                                    }
                                    className="w-full rounded-xl border border-border bg-surface px-3 py-1.5 text-xs text-foreground outline-none focus:border-primary"
                                  />
                                </div>
                              </td>
                              <td className="px-4 text-right">
                                <div className="py-3">
                                  <input
                                    type="number"
                                    min={0}
                                    value={editBudgetAmount}
                                    onChange={(e) =>
                                      setEditBudgetAmount(e.target.value)
                                    }
                                    className="w-32 rounded-xl border border-border bg-surface px-3 py-1.5 text-right text-xs font-semibold text-foreground outline-none focus:border-primary tabular-nums-wedding"
                                  />
                                </div>
                              </td>
                              <td className="px-4 text-right">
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
                                    className="rounded-lg bg-primary px-2.5 py-1 text-xs font-semibold text-primary-foreground hover:bg-primary-hover"
                                  >
                                    ✓
                                  </motion.button>
                                  <motion.button
                                    type="button"
                                    whileTap={{ scale: 0.94 }}
                                    transition={MOTION_TRANSITIONS.micro}
                                    onClick={() => setEditingBudgetId(null)}
                                    className="rounded-lg border border-border bg-surface px-2.5 py-1 text-xs font-semibold text-secondary-foreground"
                                  >
                                    ✕
                                  </motion.button>
                                </div>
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
                            className="transition-colors hover:bg-surface-subtle/70"
                          >
                            <td className="px-5 align-top">
                              <div className="py-3.5">
                                <p className="font-medium text-foreground">
                                  {item.title}
                                </p>
                                {linkedTasks.length > 0 && (
                                  <div className="mt-1.5 space-y-1">
                                    <StatusPill tone="muted">
                                      {linkedTasks.length} aktivitas terkait
                                    </StatusPill>
                                    <ul className="space-y-0.5 pl-1 text-[11px] text-secondary-foreground">
                                      {linkedTasks.map((lt) => (
                                        <li
                                          key={lt.id}
                                          className={
                                            lt.status === "Selesai"
                                              ? "text-muted-foreground line-through"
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
                            </td>
                            <td className="px-5 align-top text-secondary-foreground">
                              <div className="py-3.5">{item.vendor}</div>
                            </td>
                            <td className="px-5 text-right align-top font-semibold text-foreground tabular-nums-wedding">
                              <div className="py-3.5">
                                {formatRupiah(item.amount)}
                              </div>
                            </td>
                            <td className="px-5 text-right align-top">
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
                                  className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-secondary-foreground transition hover:bg-surface-muted hover:text-foreground"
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
                                  className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-muted-foreground transition hover:bg-accent-rose-soft hover:text-accent-rose"
                                >
                                  <TrashIcon className="h-3.5 w-3.5" />
                                  <span>Hapus</span>
                                </motion.button>
                              </div>
                            </td>
                          </motion.tr>
                        );
                      })}
                      {planItems.length === 0 &&
                        !showAktivitasRow &&
                        !showVendorRow &&
                        !showSeserahanRow &&
                        !showMaharRow &&
                        !showHoneymoonRow && (
                        <motion.tr
                          key="budget-empty"
                          variants={fadeVariants}
                          initial="initial"
                          animate="animate"
                          exit="exit"
                        >
                          <td
                            colSpan={4}
                            className="px-5 text-center text-xs text-muted-foreground"
                          >
                            <div className="py-8">
                              Belum ada pos pengeluaran di {activePlan}.
                            </div>
                          </td>
                        </motion.tr>
                      )}
                    </AnimatePresence>
                  </tbody>
                  <tfoot className="border-t border-border bg-surface-muted/50 text-sm font-semibold">
                    <tr>
                      <td className="px-4 py-3 text-foreground">
                        TOTAL BUDGET
                      </td>
                      <td className="px-4 py-3 text-xs font-normal text-secondary-foreground">
                        {planItems.length +
                          (showAktivitasRow ? 1 : 0) +
                          (showVendorRow ? 1 : 0) +
                          (showSeserahanRow ? 1 : 0) +
                          (showMaharRow ? 1 : 0) +
                          (showHoneymoonRow ? 1 : 0)}{" "}
                        pos
                      </td>
                      <td className="px-4 text-right text-foreground tabular-nums-wedding">
                        {formatRupiah(planTotal)}
                      </td>
                      <td />
                    </tr>
                  </tfoot>
                </table>
              </div>
            </SectionPanel>
          </motion.div>
        )}

        {subTab === "dana" && (
          <motion.div
            key="tab-dana"
            variants={pageVariants}
            initial="initial"
            animate="animate"
            exit="exit"
          >
            <TabunganSection
              targetBudget={targetBudget}
              collectedFund={collectedFund}
              daysRemaining={daysRemaining}
              hasWeddingDate={hasWeddingDate}
              savingsDeposits={savingsDeposits}
              onDeleteDeposit={(id) => onDeleteSavingsDeposit?.(id)}
              onBackToDashboard={onBackToDashboard}
            />
          </motion.div>
        )}

        {subTab === "pembayaran" && (
          <motion.div
            key="tab-pembayaran"
            variants={pageVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            className="space-y-4"
          >
            <PageHeader
              title="Pembayaran"
              subtitle="Catat pengeluaran terpusat dan pantau realisasi anggaran"
              backAction={
                onBackToDashboard
                  ? { label: "Kembali ke beranda", onClick: onBackToDashboard }
                  : undefined
              }
            />

            {/* Hero Total Realisasi Pembayaran + Circular Progress + Progress Bar + 3 Stats */}
            <SectionPanel variant="hero" ariaLabel="Ringkasan realisasi pembayaran">
              <div className="flex items-center justify-between gap-3 sm:gap-4">
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-medium text-muted-foreground">
                    Total Pembayaran (<AnimatedNumber value={payments.length} /> transaksi)
                  </p>
                  <p className="mt-1 font-serif text-2xl font-normal leading-tight text-foreground tabular-nums-wedding sm:text-4xl">
                    <AnimatedNumber
                      value={totalRealisasi}
                      formatter={formatCompactRupiah}
                    />
                  </p>
                  <p className="mt-0.5 truncate text-xs text-muted-foreground tabular-nums-wedding">
                    <AnimatedNumber
                      value={totalRealisasi}
                      formatter={formatRupiah}
                    />
                  </p>
                  <p className="mt-1.5 text-xs text-secondary-foreground">
                    dari target{" "}
                    <AnimatedNumber
                      value={targetBudget}
                      formatter={formatCompactRupiah}
                    />
                    ,{" "}
                    {remainingAfterRealisasi >= 0 ? (
                      <>
                        sisa{" "}
                        <b className="font-semibold text-status-ok tabular-nums-wedding">
                          <AnimatedNumber
                            value={remainingAfterRealisasi}
                            formatter={formatCompactRupiah}
                          />
                        </b>
                      </>
                    ) : (
                      <>
                        lebih{" "}
                        <b className="font-semibold text-accent-rose tabular-nums-wedding">
                          <AnimatedNumber
                            value={Math.abs(remainingAfterRealisasi)}
                            formatter={formatCompactRupiah}
                          />
                        </b>
                      </>
                    )}
                  </p>
                </div>

                <CircularProgressRing
                  value={realisasiPct}
                  size={94}
                  strokeWidth={7}
                  trackStrokeWidth={5}
                  ariaLabel={`Realisasi anggaran ${realisasiPct}%`}
                  centerContent={
                    <span className="font-serif text-xl font-normal text-primary tabular-nums-wedding sm:text-2xl">
                      <AnimatedPercentage value={realisasiPct} />
                    </span>
                  }
                />
              </div>

              <div className="mt-3.5 space-y-1.5">
                <div className="flex items-center justify-between gap-2 text-[11px]">
                  <span className="font-medium text-muted-foreground">
                    Realisasi terhadap target anggaran
                  </span>
                  <span className="font-semibold text-foreground tabular-nums-wedding">
                    <AnimatedPercentage value={realisasiPct} />
                  </span>
                </div>
                <ProgressTrack value={realisasiPct} size="md" variant="gradient" />
              </div>

              <div className="mt-3.5 grid grid-cols-3 divide-x divide-border border-t border-divider pt-3">
                <div className="min-w-0 pr-2">
                  <p className="font-serif text-sm font-medium leading-tight text-status-ok tabular-nums-wedding sm:text-lg">
                    <AnimatedNumber
                      value={paidBudgetTotal}
                      formatter={formatCompactRupiah}
                    />
                  </p>
                  <p className="mt-0.5 text-[11px] leading-tight text-muted-foreground">
                    Lunas (<AnimatedNumber value={paidItemsCount} />)
                  </p>
                </div>

                <div className="min-w-0 px-2">
                  <p className="font-serif text-sm font-medium leading-tight text-accent-gold tabular-nums-wedding sm:text-lg">
                    <AnimatedNumber
                      value={unpaidBudgetTotal}
                      formatter={formatCompactRupiah}
                    />
                  </p>
                  <p className="mt-0.5 text-[11px] leading-tight text-muted-foreground">
                    Tertunda (<AnimatedNumber value={unpaidItemsCount} />)
                  </p>
                </div>

                <div className="min-w-0 pl-2">
                  <p className="font-serif text-sm font-medium leading-tight text-foreground tabular-nums-wedding sm:text-lg">
                    <AnimatedNumber
                      value={totalRealisasi}
                      formatter={formatCompactRupiah}
                    />
                  </p>
                  <p className="mt-0.5 text-[11px] leading-tight text-muted-foreground">
                    Terbayar
                  </p>
                </div>
              </div>
            </SectionPanel>

            {/* Distribusi Sumber & Metode Pembayaran Aktual */}
            <SectionPanel
              className="!p-4"
              ariaLabel="Ringkasan sumber dan metode pembayaran"
            >
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="font-serif text-base font-medium text-foreground sm:text-lg">
                    Sumber &amp; Metode Pembayaran
                  </h3>
                  <p className="text-[11px] text-muted-foreground">
                    Proporsi realisasi per sumber dana
                  </p>
                </div>
                <StatusPill tone="muted">{payments.length} transaksi</StatusPill>
              </div>

              <div className="space-y-2.5">
                {paymentSourceBreakdown.map((src, idx) => {
                  const sharePct =
                    totalRealisasi > 0
                      ? Math.round((src.amount / totalRealisasi) * 100)
                      : 0;
                  const widthPct =
                    src.amount > 0
                      ? Math.max(
                        4,
                        Math.round((src.amount / maxPaymentSourceAmount) * 100)
                      )
                      : 0;

                  return (
                    <div key={src.key} className="space-y-1">
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-medium text-foreground">
                          {src.label}
                        </span>
                        <span className="font-semibold text-foreground tabular-nums-wedding">
                          {formatCompactRupiah(src.amount)}{" "}
                          <span className="font-normal text-muted-foreground">
                            ({sharePct}%)
                          </span>
                        </span>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-full bg-surface-muted">
                        <motion.div
                          className={`h-full rounded-full ${src.barClass} ${prefersReducedMotion ? "" : "w-full"}`}
                          style={
                            prefersReducedMotion
                              ? { width: `${widthPct}%` }
                              : { transformOrigin: "left" }
                          }
                          initial={
                            prefersReducedMotion ? undefined : { scaleX: 0 }
                          }
                          whileInView={
                            prefersReducedMotion
                              ? undefined
                              : {
                                scaleX: Math.max(
                                  0,
                                  Math.min(1, widthPct / 100)
                                ),
                              }
                          }
                          viewport={{ once: true, amount: "some" }}
                          transition={
                            prefersReducedMotion
                              ? { duration: 0 }
                              : {
                                duration: 0.65,
                                delay: Math.min(idx * 0.05, 0.2),
                                ease: MOTION_EASINGS.appleOut,
                              }
                          }
                        />
                      </div>
                    </div>
                  );
                })}
              </div>

              {paymentMethodStats.length > 0 && (
                <div className="mt-3 flex flex-wrap items-center gap-1.5 border-t border-divider pt-3">
                  <span className="text-[11px] font-medium text-muted-foreground">
                    Metode:
                  </span>
                  {paymentMethodStats.map((item) => (
                    <StatusPill key={item.method} tone="muted">
                      {item.method} ({item.count})
                    </StatusPill>
                  ))}
                </div>
              )}
            </SectionPanel>

            {/* Centralized Payment Form */}
            <AnimatedCollapse isOpen={Boolean(editingTxId)}>
              <div>
                <SectionPanel>
                  <div className="mb-4 border-b border-divider pb-3">
                    <h3 className="font-serif text-lg font-medium text-foreground">
                      Edit Transaksi Pembayaran
                    </h3>
                    <p className="mt-0.5 text-xs text-secondary-foreground">
                      Pilih sumber transaksi (Vendor, Seserahan, atau Aktivitas) agar seluruh pengeluaran tercatat terpusat.
                    </p>
                  </div>

                  <AnimatedCollapse isOpen={Boolean(txError)}>
                    <div className="mb-4 rounded-xl border border-accent-gold/40 bg-accent-gold-soft px-4 py-2.5 text-xs font-semibold text-foreground">
                      {txError}
                    </div>
                  </AnimatedCollapse>

                  <form onSubmit={handleTxSubmit} className="grid gap-4 sm:grid-cols-2">
                    {/* Baris 1: Sumber Transaksi & Kategori Terkait */}
                    <div>
                      <label className="mb-1.5 block text-xs font-semibold text-foreground">
                        Sumber Transaksi
                      </label>
                      <select
                        value={txSourceType}
                        onChange={(e) =>
                          handleSourceChange(e.target.value as ActiveTransactionSourceType)
                        }
                        className="min-h-11 w-full rounded-xl border border-border bg-surface-subtle px-3.5 text-sm text-foreground outline-none transition focus:border-primary"
                      >
                        <option value="vendor">Vendor</option>
                        <option value="seserahan">Seserahan</option>
                        <option value="mahar">Mas Kawin &amp; Mahar</option>
                        <option value="activity">Aktivitas</option>
                        <option value="honeymoon">Bulan Madu</option>
                      </select>
                    </div>

                    {txSourceType !== "honeymoon" && (
                      <div>
                        <label className="mb-1.5 block text-xs font-semibold text-foreground">
                          Kategori Terkait <span className="text-accent-gold">*</span>
                        </label>
                        <select
                          value={txRelatedCategory}
                          onChange={(e) => handleRelatedCategoryChange(e.target.value)}
                          className="min-h-11 w-full rounded-xl border border-border bg-surface-subtle px-3.5 text-sm text-foreground outline-none transition focus:border-primary"
                        >
                          <option value="">-- Pilih kategori --</option>
                          {(txSourceType === "vendor"
                            ? vendorCategories
                            : txSourceType === "seserahan"
                              ? seserahanCategories
                              : txSourceType === "mahar"
                                ? maharCategories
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
                          <label className="mb-1.5 block text-xs font-semibold text-foreground">
                            Pilih Vendor Terkait <span className="text-accent-gold">*</span>
                          </label>
                          <select
                            value={txVendorId}
                            disabled={!txRelatedCategory}
                            onChange={(e) => handleSelectVendor(e.target.value)}
                            className="min-h-11 w-full rounded-xl border border-border bg-surface-subtle px-3.5 text-sm text-foreground outline-none transition focus:border-primary disabled:opacity-60"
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
                          <label className="mb-1.5 block text-xs font-semibold text-foreground">
                            Pilih Barang Seserahan{" "}
                            <span className="text-accent-gold">*</span>
                          </label>
                          <select
                            value={txSeserahanId}
                            disabled={!txRelatedCategory}
                            onChange={(e) => handleSelectSeserahan(e.target.value)}
                            className="min-h-11 w-full rounded-xl border border-border bg-surface-subtle px-3.5 text-sm text-foreground outline-none transition focus:border-primary disabled:opacity-60"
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

                      {txSourceType === "mahar" && (
                        <motion.div
                          key="src-mahar"
                          variants={fadeVariants}
                          initial="initial"
                          animate="animate"
                          exit="exit"
                          className="sm:col-span-2"
                        >
                          <label className="mb-1.5 block text-xs font-semibold text-foreground">
                            Pilih Item Mas Kawin &amp; Mahar{" "}
                            <span className="text-accent-gold">*</span>
                          </label>
                          <select
                            value={txMaharId}
                            disabled={!txRelatedCategory}
                            onChange={(e) => handleSelectMahar(e.target.value)}
                            className="min-h-11 w-full rounded-xl border border-border bg-surface-subtle px-3.5 text-sm text-foreground outline-none transition focus:border-primary disabled:opacity-60"
                          >
                            <option value="">
                              {txRelatedCategory
                                ? "-- Pilih item mahar --"
                                : "-- Pilih kategori terlebih dahulu --"}
                            </option>
                            {maharItems
                              .filter((item) => item.category === txRelatedCategory)
                              .map((item) => {
                                const effectiveNominal =
                                  getMaharEffectiveCost(item);
                                return (
                                  <option key={item.id} value={item.id}>
                                    {item.name}
                                    {effectiveNominal > 0
                                      ? ` — ${formatRupiah(effectiveNominal)}`
                                      : ""}
                                  </option>
                                );
                              })}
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
                          <label className="mb-1.5 block text-xs font-semibold text-foreground">
                            Pilih Aktivitas Terkait{" "}
                            <span className="text-accent-gold">*</span>
                          </label>
                          <select
                            value={txActivityId}
                            disabled={!txRelatedCategory}
                            onChange={(e) => handleSelectActivity(e.target.value)}
                            className="min-h-11 w-full rounded-xl border border-border bg-surface-subtle px-3.5 text-sm text-foreground outline-none transition focus:border-primary disabled:opacity-60"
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
                                  {typeof t.budgetEstimate === "number" &&
                                  t.budgetEstimate > 0
                                    ? ` — ${formatRupiah(t.budgetEstimate)}`
                                    : ""}
                                </option>
                              ))}
                          </select>
                        </motion.div>
                      )}
                    </AnimatePresence>

                    {/* Baris 3: Nama Pembayaran & Nominal Pembayaran */}
                    <div>
                      <div className="mb-1.5 flex items-center justify-between gap-2">
                        <label className="text-xs font-semibold text-foreground">
                          Nama Pembayaran <span className="text-accent-gold">*</span>
                        </label>
                        {autoFilledTitle && (
                          <StatusPill tone="ok">Terisi otomatis</StatusPill>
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
                        className="min-h-11 w-full rounded-xl border border-border bg-surface-subtle px-3.5 text-sm text-foreground outline-none transition placeholder:text-muted-foreground focus:border-primary"
                      />
                    </div>

                    <div>
                      <div className="mb-1.5 flex items-center justify-between gap-2">
                        <label className="text-xs font-semibold text-foreground">
                          Nominal Pembayaran (Rp){" "}
                          <span className="text-accent-gold">*</span>
                        </label>
                        {autoFilledAmount && (
                          <StatusPill tone="ok">Terisi otomatis</StatusPill>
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
                        className="min-h-11 w-full rounded-xl border border-border bg-surface-subtle px-3.5 text-sm text-foreground outline-none transition placeholder:text-muted-foreground focus:border-primary tabular-nums-wedding"
                      />
                    </div>

                    <div ref={txCalendarContainerRef} className="relative">
                      <label className="mb-1.5 block text-xs font-semibold text-foreground">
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
                        className="flex min-h-11 w-full items-center justify-between rounded-xl border border-border bg-surface-subtle px-3.5 text-left text-sm text-foreground outline-none transition hover:border-accent-sage focus:border-primary"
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
                          className="h-5 w-5 shrink-0 text-accent-sage"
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
                            className="absolute left-0 top-full z-30 mt-2 w-[min(20rem,calc(100vw-3rem))] rounded-2xl border border-border bg-surface p-4 shadow-xl outline-none"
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
                                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-lg text-foreground transition hover:bg-surface-muted"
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
                                  className="min-w-0 flex-1 rounded-lg border border-border bg-surface-subtle px-2 py-2 text-xs font-bold capitalize text-foreground outline-none focus:border-primary"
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
                                  className="w-[5.5rem] shrink-0 rounded-lg border border-border bg-surface-subtle px-2 py-2 text-xs font-bold text-foreground outline-none focus:border-primary"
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
                                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-lg text-foreground transition hover:bg-surface-muted"
                              >
                                ›
                              </motion.button>
                            </div>

                            <div className="mb-2 grid grid-cols-7 gap-1 text-center">
                              {["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"].map(
                                (day) => (
                                  <span
                                    key={day}
                                    className="py-1 text-[10px] font-semibold text-secondary-foreground"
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
                                      className={`flex aspect-square items-center justify-center rounded-lg text-xs font-medium transition ${isSelected
                                        ? "bg-primary text-primary-foreground"
                                        : isToday
                                          ? "border border-accent-sage bg-surface-muted font-bold text-foreground"
                                          : isCurrentMonth
                                            ? "text-foreground hover:bg-surface-muted"
                                            : "text-muted-foreground/50 hover:bg-surface-subtle"
                                        }`}
                                    >
                                      {date.getDate()}
                                    </button>
                                  );
                                })}
                              </motion.div>
                            </AnimatePresence>

                            <div className="mt-4 flex items-center justify-between border-t border-divider pt-3">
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
                                className="rounded-lg px-3 py-2 text-xs font-semibold text-primary transition hover:bg-surface-muted"
                              >
                                Hari Ini
                              </motion.button>
                              <motion.button
                                type="button"
                                whileTap={{ scale: 0.96 }}
                                transition={MOTION_TRANSITIONS.micro}
                                onClick={() => closeTxCalendar(true)}
                                className="rounded-lg px-3 py-2 text-xs font-semibold text-secondary-foreground transition hover:bg-surface-subtle"
                              >
                                Tutup
                              </motion.button>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>

                    <div>
                      <label className="mb-1.5 block text-xs font-semibold text-foreground">
                        Metode Pembayaran
                      </label>
                      <select
                        value={txMethod}
                        onChange={(e) =>
                          setTxMethod(e.target.value as PaymentMethod)
                        }
                        className="min-h-11 w-full rounded-xl border border-border bg-surface-subtle px-3.5 text-sm text-foreground outline-none transition focus:border-primary"
                      >
                        {PAYMENT_METHODS.map((m) => (
                          <option key={m} value={m}>
                            {m}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="sm:col-span-2">
                      <label className="mb-1.5 block text-xs font-semibold text-foreground">
                        Catatan{" "}
                        <span className="font-normal text-muted-foreground">(opsional)</span>
                      </label>
                      <input
                        type="text"
                        value={txNotes}
                        onChange={(e) => setTxNotes(e.target.value)}
                        placeholder="Contoh: Transfer via BCA / Bukti nota tersimpan"
                        className="min-h-11 w-full rounded-xl border border-border bg-surface-subtle px-3.5 text-sm text-foreground outline-none transition placeholder:text-muted-foreground focus:border-primary"
                      />
                    </div>

                    <div className="flex justify-end gap-2 sm:col-span-2">
                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.97 }}
                        transition={MOTION_TRANSITIONS.micro}
                        onClick={resetTxForm}
                        className="min-h-11 rounded-xl border border-border bg-surface px-5 text-xs font-semibold text-secondary-foreground transition hover:bg-surface-muted hover:text-foreground"
                      >
                        {editingTxId ? "Batal Edit" : "Batal"}
                      </motion.button>
                      <motion.button
                        type="submit"
                        whileTap={{ scale: 0.97 }}
                        transition={MOTION_TRANSITIONS.micro}
                        className="min-h-11 rounded-xl bg-primary px-5 text-xs font-semibold text-primary-foreground transition hover:bg-primary-hover"
                      >
                        {editingTxId ? "Simpan Perubahan" : "Simpan Pembayaran"}
                      </motion.button>
                    </div>
                  </form>
                </SectionPanel>
              </div>
            </AnimatedCollapse>

            {/* Transaction History + Source Filter Tabs */}
            <section aria-label="Riwayat transaksi pembayaran">
              <div className="mb-3 space-y-2 sm:flex sm:items-center sm:justify-between sm:gap-2 sm:space-y-0">
                <h3 className="font-serif text-lg font-medium text-foreground">
                  Daftar Transaksi ({filteredPayments.length})
                </h3>

                {/* Filter Chips: muat utuh di 320px tanpa clipping */}
                <div className="flex flex-wrap items-center gap-1.5">
                  {SOURCE_FILTERS.map((f) => {
                    const isFilterActive = sourceFilter === f.id;
                    return (
                      <motion.button
                        key={f.id}
                        type="button"
                        onClick={() => setSourceFilter(f.id)}
                        whileTap={{ scale: 0.97 }}
                        transition={MOTION_TRANSITIONS.micro}
                        className={`min-h-8 shrink-0 whitespace-nowrap rounded-full border px-2.5 text-[11.5px] font-medium transition sm:px-3 sm:text-xs ${isFilterActive
                          ? "border-primary bg-surface-muted font-semibold text-foreground"
                          : "border-border bg-surface text-secondary-foreground hover:border-accent-sage"
                          }`}
                      >
                        {f.label}
                      </motion.button>
                    );
                  })}
                </div>
              </div>

              {filteredPayments.length > 0 ? (
                <ul className="divide-y divide-divider border-y border-divider">
                  <AnimatePresence initial={false}>
                    {filteredPayments.map((tx) => {
                      const linkedVendor = tx.vendorId
                        ? vendors.find((v) => v.id === tx.vendorId)
                        : undefined;
                      const linkedSeserahan = tx.seserahanItemId
                        ? seserahanItems.find((s) => s.id === tx.seserahanItemId)
                        : undefined;
                      const linkedMahar = tx.maharItemId
                        ? maharItems.find((m) => m.id === tx.maharItemId)
                        : undefined;
                      const linkedActivity = tx.activityId
                        ? tasks.find((t) => t.id === tx.activityId)
                        : undefined;

                      const sourceLabel =
                        tx.sourceType === "vendor"
                          ? "Vendor"
                          : tx.sourceType === "seserahan"
                            ? "Seserahan"
                            : tx.sourceType === "mahar"
                              ? "Mahar"
                              : tx.sourceType === "activity"
                                ? "Aktivitas"
                                : tx.sourceType === "honeymoon"
                                  ? "Bulan Madu"
                                  : "Transaksi lama";

                      const linkedDetail =
                        tx.sourceType === "vendor" && tx.vendorId
                          ? linkedVendor
                            ? `${linkedVendor.name} (${linkedVendor.status})`
                            : "Vendor telah dihapus"
                          : tx.sourceType === "seserahan" && tx.seserahanItemId
                            ? linkedSeserahan
                              ? `${linkedSeserahan.title} (${linkedSeserahan.category})`
                              : "Barang telah dihapus"
                            : tx.sourceType === "mahar" && tx.maharItemId
                              ? linkedMahar
                                ? `${linkedMahar.name} (${linkedMahar.category})`
                                : "Item mahar telah dihapus"
                              : tx.sourceType === "activity" && tx.activityId
                                ? linkedActivity
                                  ? linkedActivity.title
                                  : "Aktivitas telah dihapus"
                                : tx.sourceType === "honeymoon" &&
                                    resolvedHoneymoon.destination?.name
                                  ? resolvedHoneymoon.destination.name
                                  : null;

                      return (
                        <motion.li
                          key={tx.id}
                          variants={listItemVariants}
                          initial="initial"
                          animate="animate"
                          exit="exit"
                          className="flex items-start gap-2.5 py-3 sm:items-center sm:gap-3"
                        >
                          <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-accent-gold bg-accent-gold-soft font-serif text-sm italic text-accent-gold sm:mt-0">
                            {sourceLabel.slice(0, 1)}
                          </span>

                          <div className="min-w-0 flex-1 space-y-1">
                            <div className="flex items-start justify-between gap-2">
                              <p className="min-w-0 flex-1 text-sm font-medium leading-snug text-foreground">
                                {tx.title}
                              </p>
                              <span className="shrink-0 text-sm font-semibold text-foreground tabular-nums-wedding">
                                {formatCompactRupiah(tx.amount)}
                              </span>
                            </div>

                            <div className="flex flex-wrap items-center gap-1.5">
                              <StatusPill tone="primary">{sourceLabel}</StatusPill>
                              <StatusPill tone="muted">{tx.category}</StatusPill>
                              <StatusPill tone="ok">{tx.method}</StatusPill>
                              {linkedDetail && (
                                <StatusPill
                                  tone="warning"
                                  className="max-w-full !whitespace-normal break-words text-left leading-tight"
                                >
                                  {linkedDetail}
                                </StatusPill>
                              )}
                            </div>

                            <div className="flex items-center justify-between gap-2">
                              <p className="min-w-0 flex-1 truncate text-xs text-muted-foreground">
                                {tx.date}
                                {tx.notes ? ` • ${tx.notes}` : ""}
                              </p>

                              <div className="flex shrink-0 items-center gap-1">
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
                                  className="flex h-7 w-7 items-center justify-center rounded-lg text-secondary-foreground transition hover:bg-surface-muted hover:text-foreground disabled:cursor-not-allowed disabled:opacity-30"
                                >
                                  <EditIcon className="h-3.5 w-3.5" />
                                </motion.button>
                                <motion.button
                                  type="button"
                                  onClick={() => onDeletePayment(tx.id)}
                                  whileTap={{ scale: 0.92 }}
                                  transition={MOTION_TRANSITIONS.micro}
                                  aria-label="Hapus pembayaran"
                                  className="flex h-7 w-7 items-center justify-center rounded-lg text-muted-foreground transition hover:bg-accent-rose-soft hover:text-accent-rose"
                                >
                                  <TrashIcon className="h-3.5 w-3.5" />
                                </motion.button>
                              </div>
                            </div>
                          </div>
                        </motion.li>
                      );
                    })}
                  </AnimatePresence>
                </ul>
              ) : (
                <EmptyState
                  icon={<ReceiptText className="h-5 w-5" />}
                  title="Belum ada transaksi pembayaran pada filter ini"
                  description="Gunakan tombol tambah (+) untuk mencatat pembayaran vendor, seserahan, mas kawin & mahar, atau aktivitas."
                />
              )}
            </section>

            {/* Existing Pos Budgeting Payment Status */}
            <SectionPanel className="!p-4">
              <div className="mb-3 flex items-center justify-between gap-2">
                <h3 className="font-serif text-lg font-medium text-foreground">
                  Status Pembayaran Pos Manual
                </h3>
                <span className="text-xs text-muted-foreground tabular-nums-wedding">
                  {manualBudgets.filter((item) => item.paid).length}/
                  {manualBudgets.length} lunas
                </span>
              </div>
              {manualBudgets.length === 0 ? (
                <p className="py-4 text-center text-xs text-muted-foreground">
                  Belum ada pos budgeting manual terdaftar.
                </p>
              ) : (
                <ul className="divide-y divide-divider border-y border-divider">
                  {manualBudgets.map((item) => (
                    <li
                      key={item.id}
                      className="flex flex-wrap items-center justify-between gap-2 py-3 sm:flex-nowrap"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-foreground">
                          {item.title}
                        </p>
                        <p className="truncate text-xs text-muted-foreground">
                          {item.vendor} • {item.plan}
                        </p>
                      </div>
                      <div className="flex shrink-0 items-center gap-2.5">
                        <span className="text-sm font-semibold text-foreground tabular-nums-wedding">
                          {formatCompactRupiah(item.amount)}
                        </span>
                        <motion.button
                          type="button"
                          onClick={() => onTogglePaid(item.id)}
                          whileTap={{ scale: 0.95 }}
                          transition={MOTION_TRANSITIONS.micro}
                          className={`min-h-8 rounded-full px-3 py-1 text-xs font-semibold transition-colors ${item.paid
                            ? "bg-primary text-primary-foreground"
                            : "bg-surface-muted text-secondary-foreground hover:text-foreground"
                            }`}
                        >
                          {item.paid ? "Lunas" : "Tertunda"}
                        </motion.button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </SectionPanel>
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
      activeClass:
        "bg-[#F0F1EF] text-[#737B75] ring-1 ring-[#737B75]/30",
    },
    {
      status: "Sudah Dibeli",
      icon: <BagIcon className="h-3.5 w-3.5" />,
      activeClass:
        "bg-[#E5EDF8] text-[#5579A8] ring-1 ring-[#5579A8]/30",
    },
    {
      status: "Sedang Diproses",
      icon: <CubeIcon className="h-3.5 w-3.5" />,
      activeClass:
        "bg-[#F7E8E3] text-[#B87565] ring-1 ring-[#B87565]/30",
    },
    {
      status: "Sudah Dikemas",
      icon: <PackageCheckIcon className="h-3.5 w-3.5" />,
      activeClass:
        "bg-[#F6EFD9] text-[#A88A45] ring-1 ring-[#A88A45]/30",
    },
    {
      status: "Siap Diserahkan",
      icon: <CheckCircleIcon className="h-3.5 w-3.5" />,
      activeClass:
        "bg-[#E1EEE6] text-[#3F8062] ring-1 ring-[#3F8062]/30",
    },
  ];

function getSeserahanStatusTone(
  status: SeserahanStatus
): "muted" | "warning" | "rose" | "ok" | "primary" {
  switch (status) {
    case "Sudah Dibeli":
      return "warning";
    case "Sedang Diproses":
      return "rose";
    case "Sudah Dikemas":
      return "ok";
    case "Siap Diserahkan":
      return "primary";
    default:
      return "muted";
  }
}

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
  selectedCategory?: string | null;
  onCategoryChange?: (category: string | null) => void;
  isDetailOpen?: boolean;
  onDetailOpenChange?: (open: boolean) => void;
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
  selectedCategory: controlledCategory,
  onCategoryChange,
  isDetailOpen,
  onDetailOpenChange,
}: SeserahanViewProps) {
  const [internalSelectedCategory, setInternalSelectedCategory] = useState<
    string | null
  >(null);
  const selectedCategory =
    controlledCategory !== undefined
      ? controlledCategory
      : internalSelectedCategory;
  const [categoryFilter, setCategoryFilter] = useState<"Semua" | "Sudah" | "Belum">("Semua");
  const [showDetailForm, setShowDetailForm] = useState(false);
  const [editingItem, setEditingItem] = useState<SeserahanItem | null>(null);

  const detailOpen = isDetailOpen !== undefined ? isDetailOpen : showDetailForm;
  const activeEditingItem = detailOpen ? editingItem : null;

  const setDetailModalOpen = (open: boolean) => {
    setShowDetailForm(open);
    onDetailOpenChange?.(open);
  };

  // Category column management
  const [editingCategory, setEditingCategory] = useState<string | null>(null);
  const [editingCategoryInput, setEditingCategoryInput] = useState("");

  const selectCategory = useCallback(
    (category: string | null) => {
      setInternalSelectedCategory(category);
      onCategoryChange?.(category);
    },
    [onCategoryChange]
  );

  const getItemRealisasi = (itemId: string) =>
    payments
      .filter((p) => p.seserahanItemId === itemId)
      .reduce((sum, p) => sum + p.amount, 0);

  const boughtCount = items.filter((i) => i.bought).length;
  const totalCount = items.length;
  const pct =
    totalCount > 0 ? Math.round((boughtCount / totalCount) * 100) : 0;
  const totalEstimate = items.reduce((sum, item) => sum + item.estimate, 0);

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
  const catEstimateTotal = catItems.reduce((sum, item) => sum + item.estimate, 0);
  const catRealisasiTotal = catItems.reduce(
    (sum, item) => sum + getItemRealisasi(item.id),
    0
  );
  const catReadyCount = catItems.filter(
    (item) =>
      (item.status ?? (item.bought ? "Siap Diserahkan" : "Belum Dibeli")) ===
      "Siap Diserahkan"
  ).length;
  const isCatAllReady =
    catItems.length > 0 && catReadyCount === catItems.length;

  return (
    <AnimatePresence mode="wait" initial={false}>
      {detailOpen ? (
        <motion.div
          key={
            activeEditingItem
              ? `seserahan-form-${activeEditingItem.id}`
              : `seserahan-form-new-${selectedCategory ?? "root"}`
          }
          variants={pageVariants}
          initial="initial"
          animate="animate"
          exit="exit"
        >
          <SeserahanDetailForm
            categoryName={
              selectedCategory ??
              activeEditingItem?.category ??
              categories[0] ??
              ""
            }
            categories={categories}
            allowCategorySelect={!selectedCategory && !activeEditingItem}
            initialData={activeEditingItem}
            computedRealisasi={
              activeEditingItem ? getItemRealisasi(activeEditingItem.id) : 0
            }
            onCancel={() => {
              setDetailModalOpen(false);
              setEditingItem(null);
            }}
            onCreateCategory={onAddCategory}
            onSave={(item) => {
              if (activeEditingItem) {
                onUpdateItem(activeEditingItem.id, item);
              } else {
                onAddItem(item);
              }
              setDetailModalOpen(false);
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
          className="space-y-4"
        >
          {/* Category Page Header */}
          <div className="rounded-2xl border border-border bg-surface p-3.5 sm:p-5">
            <div className="flex flex-wrap items-start justify-between gap-2.5">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="font-serif text-xl font-medium text-foreground break-words">
                    {selectedCategory}
                  </h2>
                  <StatusPill tone={isCatAllReady ? "ok" : "warning"}>
                    {isCatAllReady
                      ? "Sudah Siap"
                      : catItems.length > 0
                        ? `${catReadyCount}/${catItems.length} Siap`
                        : "Belum Siap"}
                  </StatusPill>
                </div>
                <p className="mt-1 text-xs text-secondary-foreground tabular-nums-wedding">
                  <AnimatedNumber value={catItems.length} /> item • Budget{" "}
                  <AnimatedNumber
                    value={catEstimateTotal}
                    formatter={formatCompactRupiah}
                  />{" "}
                  • Realisasi{" "}
                  <AnimatedNumber
                    value={catRealisasiTotal}
                    formatter={formatCompactRupiah}
                  />
                </p>
              </div>
            </div>
          </div>

          {/* Category Product List: Mobile Cards (< md) + Desktop Responsive Table (md+) */}
          <div className="overflow-hidden rounded-2xl border border-border bg-surface">
            {catItems.length > 0 ? (
              <>
                {/* Mobile & Tablet Card Layout (< lg) */}
                <div className="space-y-2.5 p-3 sm:p-4 lg:hidden">
                  <AnimatePresence initial={false}>
                    {catItems.map((item) => {
                      const itemStatus: SeserahanStatus =
                        item.status ??
                        (item.bought ? "Siap Diserahkan" : "Belum Dibeli");
                      const isFinished = itemStatus === "Siap Diserahkan";
                      const realisasi = getItemRealisasi(item.id);
                      const statusTone = getSeserahanStatusTone(itemStatus);

                      return (
                        <motion.div
                          key={item.id}
                          variants={listItemVariants}
                          initial="initial"
                          animate="animate"
                          exit="exit"
                          className={`rounded-2xl border border-border p-3 transition-colors ${isFinished ? "bg-status-ok-soft/35" : "bg-background"
                            }`}
                        >
                          {/* Baris Judul, Status Satu-Baris & Aksi Sejajar */}
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0 flex-1 space-y-1">
                              <div className="flex flex-wrap items-center gap-1.5">
                                <p
                                  className={`text-sm font-semibold leading-snug break-words transition-colors ${isFinished
                                    ? "text-secondary-foreground line-through"
                                    : "text-foreground"
                                    }`}
                                >
                                  {item.title}
                                  {item.quantity && item.unit
                                    ? ` (${item.quantity} ${item.unit})`
                                    : ""}
                                </p>
                                <StatusPill tone={statusTone}>
                                  {itemStatus}
                                </StatusPill>
                              </div>
                            </div>

                            <div className="flex shrink-0 items-center gap-0.5">
                              <motion.button
                                type="button"
                                onClick={() => {
                                  setEditingItem(item);
                                  setDetailModalOpen(true);
                                }}
                                whileTap={{ scale: 0.92 }}
                                transition={MOTION_TRANSITIONS.micro}
                                aria-label="Edit barang"
                                title="Edit barang"
                                className="flex h-7 w-7 items-center justify-center rounded-lg text-secondary-foreground transition hover:bg-surface-muted hover:text-foreground"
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
                                className="flex h-7 w-7 items-center justify-center rounded-lg text-secondary-foreground transition hover:bg-accent-rose-soft hover:text-accent-rose"
                              >
                                <TrashIcon className="h-3.5 w-3.5" />
                              </motion.button>
                            </div>
                          </div>

                          {/* Informasi Kategori, Sumber, Brand, & Penanggung Jawab */}
                          <div className="mt-1.5 space-y-1 text-xs text-secondary-foreground">
                            <p className="break-words">
                              <span className="font-medium text-foreground">
                                {item.category}
                              </span>
                              {" • "}Brand: {item.brand}
                              {item.store ? ` • Toko: ${item.store}` : ""}
                              {item.pic ? ` • PJ: ${item.pic}` : ""}
                            </p>
                            {item.description && (
                              <p className="break-words text-muted-foreground">
                                {item.description}
                              </p>
                            )}
                            <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 tabular-nums-wedding">
                              <span className="font-semibold text-foreground">
                                Budget: {formatRupiah(item.estimate)}
                              </span>
                              <span>
                                Realisasi: {formatRupiah(realisasi)}
                              </span>
                            </div>
                          </div>

                          {/* Bar Status Cepat & Link Produk */}
                          <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-divider pt-2">
                            <div className="flex flex-wrap items-center gap-1">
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
                                    animate={{ scale: isActive ? 1.05 : 1 }}
                                    transition={MOTION_SPRINGS.snappy}
                                    title={step.status}
                                    aria-label={step.status}
                                    className={`flex h-7 w-7 items-center justify-center rounded-full transition-colors ${isActive
                                      ? step.activeClass
                                      : "bg-surface text-secondary-foreground/70 ring-1 ring-border hover:bg-surface-muted hover:text-foreground"
                                      }`}
                                  >
                                    {step.icon}
                                  </motion.button>
                                );
                              })}
                            </div>

                            {item.productUrl && (
                              <a
                                href={item.productUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="shrink-0 whitespace-nowrap text-xs font-medium text-primary underline hover:opacity-80"
                              >
                                Link Produk
                              </a>
                            )}
                          </div>
                        </motion.div>
                      );
                    })}
                  </AnimatePresence>
                </div>

                {/* Desktop Responsive Table (lg+) */}
                <div className="hidden overflow-x-auto lg:block">
                  <table className="w-full text-left text-sm">
                    <thead className="border-b border-border bg-surface-subtle text-[11px] font-semibold tracking-wider text-secondary-foreground uppercase">
                      <tr>
                        <th className="px-4 py-3">Barang</th>
                        <th className="px-4 py-3">Kategori &amp; Sumber</th>
                        <th className="px-4 py-3">Status</th>
                        <th className="px-4 py-3 text-right">Budget &amp; Realisasi</th>
                        <th className="px-4 py-3 text-right">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-divider">
                      <AnimatePresence initial={false}>
                        {catItems.map((item) => {
                          const itemStatus: SeserahanStatus =
                            item.status ??
                            (item.bought ? "Siap Diserahkan" : "Belum Dibeli");
                          const isFinished = itemStatus === "Siap Diserahkan";
                          const realisasi = getItemRealisasi(item.id);
                          const statusTone = getSeserahanStatusTone(itemStatus);

                          return (
                            <motion.tr
                              key={item.id}
                              variants={fadeVariants}
                              initial="initial"
                              animate="animate"
                              exit="exit"
                              className={`align-top transition-colors hover:bg-surface-subtle/70 ${isFinished ? "bg-status-ok-soft/20" : ""
                                }`}
                            >
                              <td className="min-w-[13rem] px-4 py-3.5">
                                <div className="space-y-1">
                                  <p
                                    className={`text-sm font-semibold leading-snug break-words ${isFinished
                                      ? "text-secondary-foreground line-through"
                                      : "text-foreground"
                                      }`}
                                  >
                                    {item.title}
                                    {item.quantity && item.unit
                                      ? ` (${item.quantity} ${item.unit})`
                                      : ""}
                                  </p>
                                  {item.description && (
                                    <p className="text-xs break-words text-muted-foreground">
                                      {item.description}
                                    </p>
                                  )}
                                  {item.productUrl && (
                                    <a
                                      href={item.productUrl}
                                      target="_blank"
                                      rel="noreferrer"
                                      className="inline-block text-xs font-medium text-primary underline hover:opacity-80"
                                    >
                                      Link Produk →
                                    </a>
                                  )}
                                </div>
                              </td>

                              <td className="min-w-[11rem] px-4 py-3.5 text-xs text-secondary-foreground">
                                <p className="font-medium text-foreground break-words">
                                  {item.category}
                                </p>
                                <p className="mt-0.5 break-words">
                                  Brand: {item.brand}
                                </p>
                                {(item.store || item.pic) && (
                                  <p className="mt-0.5 break-words text-muted-foreground">
                                    {item.store ? `Toko: ${item.store}` : ""}
                                    {item.store && item.pic ? " • " : ""}
                                    {item.pic ? `PJ: ${item.pic}` : ""}
                                  </p>
                                )}
                              </td>

                              <td className="px-4 py-3.5">
                                <div className="flex flex-col items-start gap-1.5">
                                  <StatusPill tone={statusTone}>
                                    {itemStatus}
                                  </StatusPill>
                                  <div className="flex items-center gap-1">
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
                                          transition={MOTION_TRANSITIONS.micro}
                                          title={step.status}
                                          aria-label={step.status}
                                          className={`flex h-6 w-6 items-center justify-center rounded-full transition-colors ${isActive
                                            ? step.activeClass
                                            : "bg-surface text-secondary-foreground/70 ring-1 ring-border hover:bg-surface-muted hover:text-foreground"
                                            }`}
                                        >
                                          {step.icon}
                                        </motion.button>
                                      );
                                    })}
                                  </div>
                                </div>
                              </td>

                              <td className="px-4 py-3.5 text-right whitespace-nowrap tabular-nums-wedding">
                                <p className="text-sm font-semibold text-foreground">
                                  {formatRupiah(item.estimate)}
                                </p>
                                <p className="mt-0.5 text-xs text-secondary-foreground">
                                  Realisasi: {formatRupiah(realisasi)}
                                </p>
                              </td>

                              <td className="px-4 py-3.5 text-right whitespace-nowrap">
                                <div className="inline-flex items-center gap-1">
                                  <motion.button
                                    type="button"
                                    onClick={() => {
                                      setEditingItem(item);
                                      setDetailModalOpen(true);
                                    }}
                                    whileTap={{ scale: 0.92 }}
                                    transition={MOTION_TRANSITIONS.micro}
                                    aria-label="Edit barang"
                                    title="Edit barang"
                                    className="flex h-7 w-7 items-center justify-center rounded-lg text-secondary-foreground transition hover:bg-surface-muted hover:text-foreground"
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
                                    className="flex h-7 w-7 items-center justify-center rounded-lg text-secondary-foreground transition hover:bg-accent-rose-soft hover:text-accent-rose"
                                  >
                                    <TrashIcon className="h-3.5 w-3.5" />
                                  </motion.button>
                                </div>
                              </td>
                            </motion.tr>
                          );
                        })}
                      </AnimatePresence>
                    </tbody>
                    <tfoot className="border-t border-border bg-surface-muted/50 text-xs font-semibold">
                      <tr>
                        <td className="px-4 py-3 text-foreground" colSpan={2}>
                          TOTAL ({catItems.length} item)
                        </td>
                        <td className="px-4 py-3 text-secondary-foreground">
                          {catReadyCount}/{catItems.length} siap
                        </td>
                        <td className="px-4 py-3 text-right whitespace-nowrap text-foreground tabular-nums-wedding">
                          <p>{formatRupiah(catEstimateTotal)}</p>
                          <p className="text-[11px] font-normal text-secondary-foreground">
                            Realisasi: {formatRupiah(catRealisasiTotal)}
                          </p>
                        </td>
                        <td />
                      </tr>
                    </tfoot>
                  </table>
                </div>
              </>
            ) : (
              <div className="px-4 py-10 text-center">
                <p className="text-sm text-secondary-foreground">
                  Belum ada barang seserahan di kategori {selectedCategory}.
                  Gunakan tombol (+) untuk menambahkan barang baru.
                </p>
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
          className="space-y-4"
        >
          {/* Progress Seserahan */}
          <div className="flex flex-col gap-2 rounded-2xl border border-border bg-surface p-3.5 sm:p-5">
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0 flex-1">
                <p className="text-[15px] font-semibold leading-[22px] text-foreground">
                  Progress Seserahan
                </p>
                <p className="text-[13px] leading-[19px] text-secondary-foreground tabular-nums-wedding">
                  <AnimatedNumber value={boughtCount} /> dari{" "}
                  <AnimatedNumber value={totalCount} /> item telah dibeli
                </p>
              </div>
              <span className="shrink-0 font-serif text-[22px] font-normal leading-[26px] text-primary tabular-nums-wedding">
                <AnimatedPercentage value={pct} />
              </span>
            </div>
            <ProgressTrack
              value={pct}
              variant="solid"
              size="sm"
              className="!bg-border"
            />
            <p className="text-[13px] leading-[19px] text-secondary-foreground tabular-nums-wedding">
              Total estimasi{" "}
              <AnimatedNumber value={totalEstimate} formatter={formatRupiah} />
            </p>
          </div>

          {/* Daftar Seserahan (Full Width) */}
          <div className="rounded-2xl border border-border bg-surface p-3.5 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="min-w-0">
                <h2 className="font-serif text-[19px] font-medium leading-[24px] text-foreground">
                  Daftar Seserahan
                </h2>
                <p className="mt-0.5 text-xs text-secondary-foreground">
                  {categories.length} kolom kategori • {totalCount} item
                  terdaftar
                </p>
              </div>
            </div>

            {/* Filter Chips: satu baris horizontal */}
            <div
              className="mt-3 flex flex-nowrap items-center gap-1.5 overflow-x-auto pb-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
              role="tablist"
              aria-label="Filter kolom seserahan"
            >
              {(["Semua", "Sudah", "Belum"] as const).map((chip) => {
                const isActive = categoryFilter === chip;
                return (
                  <button
                    key={chip}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setCategoryFilter(chip)}
                    className={`shrink-0 whitespace-nowrap rounded-full px-3.5 py-1.5 text-[13px] font-medium leading-[16px] transition ${isActive
                      ? "bg-primary text-primary-foreground"
                      : "border border-border bg-background text-secondary-foreground hover:border-accent-sage hover:text-foreground"
                      }`}
                  >
                    {chip}
                  </button>
                );
              })}
            </div>

            {/* Susunan 2-Kolom Kartu Seserahan */}
            {(() => {
              const visibleCategories = categories.filter((cat) => {
                const catGroupItems = items.filter((item) => item.category === cat);
                const isAllCompleted =
                  catGroupItems.length > 0 &&
                  catGroupItems.every(
                    (item) =>
                      (item.status ??
                        (item.bought
                          ? "Siap Diserahkan"
                          : "Belum Dibeli")) === "Siap Diserahkan"
                  );
                if (categoryFilter === "Sudah") return isAllCompleted;
                if (categoryFilter === "Belum") return !isAllCompleted;
                return true;
              });

              if (visibleCategories.length === 0) {
                return (
                  <div className="mt-3 flex flex-col items-center gap-2 rounded-2xl border border-border bg-background p-6 text-center">
                    <Gift className="h-8 w-8 text-secondary-foreground" strokeWidth={1.6} />
                    <p className="text-[15px] font-semibold text-foreground">
                      Belum ada kolom seserahan
                    </p>
                    <p className="text-[13px] text-secondary-foreground">
                      Tambahkan kolom kategori baru atau ubah filter di atas.
                    </p>
                  </div>
                );
              }

              return (
                <div className="relative mt-3 grid grid-cols-2 gap-2 sm:gap-2.5 md:grid-cols-3 lg:grid-cols-4">
                  <AnimatePresence initial={false}>
                    {visibleCategories.map((cat) => {
                      const catGroupItems = items.filter(
                        (item) => item.category === cat
                      );
                      const catEstimate = catGroupItems.reduce(
                        (sum, item) => sum + item.estimate,
                        0
                      );
                      const boughtInCat = catGroupItems.filter((i) => i.bought).length;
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
                      const statusLabel = isAllCompleted
                        ? "Sudah Siap"
                        : catGroupItems.length > 0 && boughtInCat > 0
                          ? `${boughtInCat}/${catGroupItems.length} Siap`
                          : "Belum Siap";

                      return (
                        <motion.div
                          key={cat}
                          variants={listItemVariants}
                          initial="initial"
                          animate="animate"
                          exit="exit"
                          className={
                            isEditing
                              ? "col-span-2 md:col-span-3 lg:col-span-4"
                              : "min-w-0"
                          }
                        >
                          {isEditing ? (
                            <form
                              onSubmit={(e) => handleRenameSubmit(e, cat)}
                              className="flex items-center gap-2 rounded-[20px] border border-primary bg-background p-3"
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
                                className="shrink-0 rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground hover:bg-primary-hover"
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
                                className="shrink-0 rounded-lg border border-border bg-surface px-3 py-1.5 text-xs font-semibold text-secondary-foreground"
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
                              whileTap={{ scale: 0.98 }}
                              className={`flex h-full cursor-pointer flex-col gap-1.5 rounded-[20px] border border-border p-3 text-left transition hover:border-accent-sage ${isAllCompleted
                                ? "bg-status-ok-soft/40"
                                : "bg-background hover:bg-surface-muted/40"
                                }`}
                            >
                              {/* Baris 1: Nama kategori + tombol Edit/Hapus sejajar di kanan atas */}
                              <div className="flex items-start justify-between gap-1.5">
                                <h3
                                  className={`min-w-0 flex-1 text-sm font-semibold leading-snug break-words sm:text-[15px] ${isAllCompleted
                                    ? "text-muted-foreground line-through"
                                    : "text-foreground"
                                    }`}
                                >
                                  {cat}
                                </h3>

                                <div className="flex shrink-0 items-center gap-0.5">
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
                                    className="grid h-6 w-6 place-items-center rounded-full text-secondary-foreground transition hover:bg-surface-muted hover:text-foreground"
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
                                    className="grid h-6 w-6 place-items-center rounded-full text-secondary-foreground transition hover:bg-accent-rose-soft hover:text-accent-rose"
                                  >
                                    <TrashIcon className="h-3.5 w-3.5" />
                                  </motion.button>
                                </div>
                              </div>

                              {/* Baris 2: Badge Status Satu Baris dekat nama */}
                              <div className="flex items-center">
                                <span
                                  className={`inline-flex shrink-0 items-center whitespace-nowrap rounded-full px-2.5 py-0.5 text-[11px] font-semibold leading-[14px] tabular-nums-wedding ${isAllCompleted
                                    ? "bg-status-ok-soft text-status-ok"
                                    : "bg-accent-gold-soft text-[#5C4212] dark:text-[#F4E9D0]"
                                    }`}
                                >
                                  {statusLabel}
                                </span>
                              </div>

                              {/* Ringkasan item & estimasi */}
                              <p className="mt-auto break-words text-xs leading-relaxed text-secondary-foreground tabular-nums-wedding">
                                {catGroupItems.length > 0
                                  ? `${catGroupItems.length} item · ${formatCompactRupiah(catEstimate)}`
                                  : "0 item"}
                              </p>
                            </motion.div>
                          )}
                        </motion.div>
                      );
                    })}
                  </AnimatePresence>
                </div>
              );
            })()}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
