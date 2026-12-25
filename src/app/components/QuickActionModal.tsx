"use client";

import type { Variants } from "motion/react";
import { useEffect, useState } from "react";
import {
  MAHAR_CATEGORIES,
  getHoneymoonEffectiveCost,
  getMaharEffectiveCost,
  type HoneymoonPlan,
  type MaharItem,
} from "../data/extras";
import {
  type Assignee,
  type BudgetItem,
  type BudgetPlan,
  type GuestItem,
  type PaymentMethod,
  type PaymentTransaction,
  type SeserahanItem,
  type SeserahanStatus,
  type SeserahanUnit,
  type TaskItem,
  type VendorItem,
  type VendorStatus,
  formatRupiah,
} from "../data/planner";
import {
  AnimatedModal,
  MOTION_DURATIONS,
  MOTION_EASINGS,
  MOTION_TRANSITIONS,
  motion,
} from "./motion";
import type { MenuKey } from "./Sidebar";

export type AnggaranSubTabKey = "budgeting" | "dana" | "pembayaran";
type HomeQuickMode = "task" | "savings";
type Level1AddMode = "item" | "category";
type PaymentSourceKey =
  | "vendor"
  | "seserahan"
  | "mahar"
  | "activity"
  | "honeymoon";

const SAVINGS_QUICK_PRESETS = [
  { amount: 500_000, label: "+ Rp 500 rb" },
  { amount: 1_000_000, label: "+ Rp 1 jt" },
  { amount: 2_000_000, label: "+ Rp 2 jt" },
] as const;

const CREATE_NEW_CATEGORY_VALUE = "__create_new_category__";

const PAYMENT_METHODS: PaymentMethod[] = [
  "Transfer Bank",
  "QRIS",
  "E-Wallet",
  "Cash",
  "Kartu Kredit",
];

const SESERAHAN_UNITS: SeserahanUnit[] = [
  "Set",
  "Pcs",
  "Box",
  "Pasang",
  "Buah",
  "Lusin",
  "Lainnya",
];

const SESERAHAN_STATUSES: SeserahanStatus[] = [
  "Belum Dibeli",
  "Sudah Dibeli",
  "Sedang Diproses",
  "Sudah Dikemas",
  "Siap Diserahkan",
];

const VENDOR_STATUSES: VendorStatus[] = ["Pending", "Survey", "Booked"];

const bottomSheetVariants: Variants = {
  initial: {
    opacity: 0,
    y: 44,
  },
  animate: {
    opacity: 1,
    y: 0,
    transition: MOTION_TRANSITIONS.modal,
  },
  exit: {
    opacity: 0,
    y: 32,
    transition: {
      duration: MOTION_DURATIONS.fast,
      ease: MOTION_EASINGS.appleInOut,
    },
  },
};

const INPUT_CLASS =
  "min-h-11 w-full rounded-xl border border-border bg-surface-subtle px-3.5 text-sm text-foreground placeholder:text-muted-foreground outline-none transition focus:border-primary";

const SELECT_CLASS =
  "min-h-11 w-full rounded-xl border border-border bg-surface-subtle px-3 text-sm text-foreground outline-none transition focus:border-primary";

const LABEL_CLASS = "mb-1.5 block text-xs font-medium text-foreground";

const SUBMIT_BUTTON_CLASS =
  "w-full min-h-11 rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground shadow-sm transition hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-sage";

function getTodayDateString() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function formatCurrencyDigits(rawDigits: string): string {
  const digits = rawDigits.replace(/\D/g, "");
  if (!digits) return "";
  return `Rp ${new Intl.NumberFormat("id-ID").format(Number(digits))}`;
}

function parseCurrencyDigits(value: string): number {
  const digits = value.replace(/\D/g, "");
  return digits ? Number(digits) : 0;
}

type QuickActionModalProps = {
  isOpen: boolean;
  onClose: () => void;
  activeMenu: MenuKey;
  anggaranSubTab: AnggaranSubTabKey;
  aktivitasCategory: string | null;
  seserahanCategory: string | null;
  vendorCategory: string | null;
  taskCategories: string[];
  seserahanCategories: string[];
  maharCategories?: string[];
  vendorCategories: string[];
  tasks: TaskItem[];
  budgets: BudgetItem[];
  payments: PaymentTransaction[];
  seserahanItems: SeserahanItem[];
  maharItems?: MaharItem[];
  honeymoon?: HoneymoonPlan;
  vendors: VendorItem[];
  onAddTask: (
    title: string,
    category: string,
    assignee: Assignee,
    dueDate?: string
  ) => void;
  onAddTaskCategory: (name: string) => void;
  onAddScheduledAgenda: (payload: {
    title: string;
    category: string;
    assignee: Assignee;
    scheduledDate: string;
    startTime: string;
    endTime?: string;
    location?: string;
  }) => void;
  onAddBudget: (item: Omit<BudgetItem, "id">) => void;
  onAddSavingsDeposit: (amount: number, actor: Assignee, note?: string) => void;
  onAddPayment: (
    tx: Omit<PaymentTransaction, "id" | "createdAt" | "updatedAt">
  ) => void;
  onAddSeserahanCategory: (name: string) => void;
  onAddSeserahanItem: (item: Omit<SeserahanItem, "id">) => void;
  onAddVendorCategory: (name: string) => void;
  onAddVendor: (vendor: Omit<VendorItem, "id">) => void;
  onAddGuest: (guest: Omit<GuestItem, "id">) => void;
  onShowToast?: (message: string) => void;
};

/**
 * Quick Add Bottom Sheet kontekstual dari tombol `+`.
 * Mobile: bottom sheet menempel di bawah layar; Desktop: modal terpusat yang konsisten.
 * Mengikuti Light / Dark / System Theme melalui token warna aplikasi.
 */
export default function QuickActionModal({
  isOpen,
  onClose,
  activeMenu,
  anggaranSubTab,
  aktivitasCategory,
  seserahanCategory,
  vendorCategory,
  taskCategories,
  seserahanCategories,
  maharCategories = [...MAHAR_CATEGORIES],
  vendorCategories,
  tasks,
  budgets,
  payments,
  seserahanItems,
  maharItems = [],
  honeymoon,
  vendors,
  onAddTask,
  onAddTaskCategory,
  onAddScheduledAgenda,
  onAddBudget,
  onAddSavingsDeposit,
  onAddPayment,
  onAddSeserahanCategory,
  onAddSeserahanItem,
  onAddVendorCategory,
  onAddVendor,
  onAddGuest,
  onShowToast,
}: QuickActionModalProps) {
  const [formSessionKey, setFormSessionKey] = useState(0);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setFormSessionKey((prev) => prev + 1);
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  const handleClose = () => {
    setFormSessionKey((prev) => prev + 1);
    onClose();
  };

  const contextKey = `${formSessionKey}-${activeMenu}-${anggaranSubTab}-${aktivitasCategory ?? ""}-${seserahanCategory ?? ""}-${vendorCategory ?? ""}`;

  return (
    <AnimatedModal
      isOpen={isOpen}
      onBackdropClick={handleClose}
      ariaLabelledBy="quick-add-sheet-title"
      backdropClassName="fixed inset-0 z-50 flex items-end justify-center overscroll-contain bg-black/48 p-0 dark:bg-black/68 md:items-center md:p-4"
      panelClassName="flex max-h-[90dvh] w-full max-w-md flex-col overflow-hidden rounded-t-[28px] border border-border bg-surface text-foreground shadow-2xl md:rounded-[28px]"
      panelVariants={bottomSheetVariants}
    >
      <QuickAddSheetBody
        key={contextKey}
        activeMenu={activeMenu}
        anggaranSubTab={anggaranSubTab}
        aktivitasCategory={aktivitasCategory}
        seserahanCategory={seserahanCategory}
        vendorCategory={vendorCategory}
        taskCategories={taskCategories}
        seserahanCategories={seserahanCategories}
        maharCategories={maharCategories}
        vendorCategories={vendorCategories}
        tasks={tasks}
        budgets={budgets}
        payments={payments}
        seserahanItems={seserahanItems}
        maharItems={maharItems}
        honeymoon={honeymoon}
        vendors={vendors}
        onAddTask={onAddTask}
        onAddTaskCategory={onAddTaskCategory}
        onAddScheduledAgenda={onAddScheduledAgenda}
        onAddBudget={onAddBudget}
        onAddSavingsDeposit={onAddSavingsDeposit}
        onAddPayment={onAddPayment}
        onAddSeserahanCategory={onAddSeserahanCategory}
        onAddSeserahanItem={onAddSeserahanItem}
        onAddVendorCategory={onAddVendorCategory}
        onAddVendor={onAddVendor}
        onAddGuest={onAddGuest}
        onShowToast={onShowToast}
        onRequestClose={handleClose}
      />
    </AnimatedModal>
  );
}

type QuickAddSheetBodyProps = Omit<QuickActionModalProps, "isOpen" | "onClose"> & {
  onRequestClose: () => void;
};

function QuickAddSheetBody({
  activeMenu,
  anggaranSubTab,
  aktivitasCategory,
  seserahanCategory,
  vendorCategory,
  taskCategories,
  seserahanCategories,
  maharCategories = [...MAHAR_CATEGORIES],
  vendorCategories,
  tasks,
  budgets,
  payments,
  seserahanItems,
  maharItems = [],
  honeymoon,
  vendors,
  onAddTask,
  onAddTaskCategory,
  onAddScheduledAgenda,
  onAddBudget,
  onAddSavingsDeposit,
  onAddPayment,
  onAddSeserahanCategory,
  onAddSeserahanItem,
  onAddVendorCategory,
  onAddVendor,
  onAddGuest,
  onShowToast,
  onRequestClose,
}: QuickAddSheetBodyProps) {
  const defaultTaskCategory = taskCategories[0] ?? "Persiapan Awal";
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Beranda / Menu segmented switcher
  const [homeMode, setHomeMode] = useState<HomeQuickMode>("task");

  // Level 1 segmented switchers (Aktivitas, Seserahan, Vendor)
  const [aktivitasLevel1Mode, setAktivitasLevel1Mode] =
    useState<Level1AddMode>("category");
  const [seserahanLevel1Mode, setSeserahanLevel1Mode] =
    useState<Level1AddMode>("item");
  const [vendorLevel1Mode, setVendorLevel1Mode] =
    useState<Level1AddMode>("item");

  // Task fields (Beranda/Menu + Aktivitas Level 2)
  const [taskTitle, setTaskTitle] = useState("");
  const [taskCategory, setTaskCategory] = useState(
    aktivitasCategory ?? defaultTaskCategory
  );
  const [taskAssignee, setTaskAssignee] = useState<Assignee>("Bersama");
  const [taskDueDate, setTaskDueDate] = useState("");

  // Aktivitas Level 1 (Kolom)
  const [columnName, setColumnName] = useState("");

  // Tabungan / Setor Dana (Beranda/Menu + Anggaran Dana)
  const [depositAmount, setDepositAmount] = useState("");
  const [depositActor, setDepositActor] = useState<Assignee>("Bersama");
  const [depositNote, setDepositNote] = useState("");

  // Jadwal (Agenda)
  const [agendaTitle, setAgendaTitle] = useState("");
  const [agendaCategory, setAgendaCategory] = useState(defaultTaskCategory);
  const [agendaAssignee, setAgendaAssignee] = useState<Assignee>("Bersama");
  const [agendaDate, setAgendaDate] = useState(getTodayDateString);
  const [agendaStartTime, setAgendaStartTime] = useState("10:00");
  const [agendaEndTime, setAgendaEndTime] = useState("");
  const [agendaLocation, setAgendaLocation] = useState("");

  // Anggaran — Budgeting
  const [budgetTitle, setBudgetTitle] = useState("");
  const [budgetVendor, setBudgetVendor] = useState("");
  const [budgetAmount, setBudgetAmount] = useState("");
  const [budgetPlan, setBudgetPlan] = useState<BudgetPlan>("Plan A");

  // Anggaran — Pembayaran
  const [txSourceType, setTxSourceType] = useState<PaymentSourceKey>("vendor");
  const [txRelatedCategory, setTxRelatedCategory] = useState("");
  const [txVendorId, setTxVendorId] = useState("");
  const [txSeserahanId, setTxSeserahanId] = useState("");
  const [txMaharId, setTxMaharId] = useState("");
  const [txActivityId, setTxActivityId] = useState("");
  const [txTitle, setTxTitle] = useState("");
  const [txAmount, setTxAmount] = useState("");
  const [txDate, setTxDate] = useState(getTodayDateString);
  const [txMethod, setTxMethod] = useState<PaymentMethod>("Transfer Bank");
  const [txNotes, setTxNotes] = useState("");
  const [txAutoTitle, setTxAutoTitle] = useState(false);
  const [txAutoAmount, setTxAutoAmount] = useState(false);

  // Seserahan
  const [sesCatSelect, setSesCatSelect] = useState(
    seserahanCategory ??
    (seserahanCategories[0] || CREATE_NEW_CATEGORY_VALUE)
  );
  const [sesNewCat, setSesNewCat] = useState("");
  const [sesStandaloneCat, setSesStandaloneCat] = useState("");
  const [sesTitle, setSesTitle] = useState("");
  const [sesBrand, setSesBrand] = useState("");
  const [sesPrice, setSesPrice] = useState("");
  const [sesQty, setSesQty] = useState("1");
  const [sesUnit, setSesUnit] = useState<SeserahanUnit>("Set");
  const [sesStatus, setSesStatus] = useState<SeserahanStatus>("Belum Dibeli");

  // Vendor
  const [venCatSelect, setVenCatSelect] = useState(
    vendorCategory ?? (vendorCategories[0] || CREATE_NEW_CATEGORY_VALUE)
  );
  const [venNewCat, setVenNewCat] = useState("");
  const [venStandaloneCat, setVenStandaloneCat] = useState("");
  const [venName, setVenName] = useState("");
  const [venContact, setVenContact] = useState("");
  const [venPrice, setVenPrice] = useState("");
  const [venStatus, setVenStatus] = useState<VendorStatus>("Pending");
  const [venNotes, setVenNotes] = useState("");
  const [venInBudget, setVenInBudget] = useState(true);

  // Tamu
  const [guestName, setGuestName] = useState("");
  const [guestCategory, setGuestCategory] =
    useState<GuestItem["category"]>("Tamu CPP");
  const [guestType, setGuestType] = useState<GuestItem["type"]>("Regular");
  const [guestPax, setGuestPax] = useState("2");

  const contextSubtitle = (() => {
    switch (activeMenu) {
      case "beranda":
      case "menu":
        return "Aksi cepat dari ringkasan";
      case "aktivitas":
        return aktivitasCategory
          ? `Tugas · ${aktivitasCategory}`
          : "Kolom aktivitas baru";
      case "jadwal":
        return "Agenda kalender persiapan";
      case "anggaran":
        if (anggaranSubTab === "dana") return "Dana nikah · Setor tabungan";
        if (anggaranSubTab === "pembayaran") return "Pembayaran terpusat";
        return "Budgeting · Pos pengeluaran";
      case "seserahan":
        return seserahanCategory
          ? `Seserahan · ${seserahanCategory}`
          : "Barang seserahan baru";
      case "vendor":
        return vendorCategory
          ? `Vendor · ${vendorCategory}`
          : "Data vendor baru";
      case "tamu":
        return "Daftar tamu undangan";
      default:
        return "";
    }
  })();

  const clearError = () => {
    if (errorMessage) setErrorMessage(null);
  };

  /* ---------------- SUBMIT HANDLERS ---------------- */

  const handleTaskSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = taskTitle.trim();
    if (!trimmed) {
      setErrorMessage("Judul tugas wajib diisi.");
      return;
    }
    const targetCategory =
      activeMenu === "aktivitas" && aktivitasCategory
        ? aktivitasCategory
        : taskCategory || defaultTaskCategory;

    onAddTask(trimmed, targetCategory, taskAssignee, taskDueDate || undefined);
    onShowToast?.(`Tugas "${trimmed}" ditambahkan`);
    onRequestClose();
  };

  const handleSavingsSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numeric = parseCurrencyDigits(depositAmount);
    if (numeric <= 0) {
      setErrorMessage("Nominal setoran harus lebih dari 0.");
      return;
    }
    onAddSavingsDeposit(numeric, depositActor, depositNote.trim() || undefined);
    onShowToast?.(`Setoran ${formatRupiah(numeric)} ditambahkan`);
    onRequestClose();
  };

  const handleColumnSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = columnName.trim();
    if (!trimmed) {
      setErrorMessage("Nama kolom kategori wajib diisi.");
      return;
    }
    if (
      taskCategories.some((c) => c.toLowerCase() === trimmed.toLowerCase())
    ) {
      setErrorMessage(`Kategori "${trimmed}" sudah ada.`);
      return;
    }
    onAddTaskCategory(trimmed);
    onShowToast?.(`Kolom "${trimmed}" ditambahkan`);
    onRequestClose();
  };

  const handleSeserahanCategorySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = sesStandaloneCat.trim();
    if (!trimmed) {
      setErrorMessage("Nama kategori seserahan wajib diisi.");
      return;
    }
    if (
      seserahanCategories.some((c) => c.toLowerCase() === trimmed.toLowerCase())
    ) {
      setErrorMessage(`Kategori "${trimmed}" sudah ada.`);
      return;
    }
    onAddSeserahanCategory(trimmed);
    onShowToast?.(`Kategori "${trimmed}" ditambahkan`);
    onRequestClose();
  };

  const handleVendorCategorySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = venStandaloneCat.trim();
    if (!trimmed) {
      setErrorMessage("Nama kategori vendor wajib diisi.");
      return;
    }
    if (
      vendorCategories.some((c) => c.toLowerCase() === trimmed.toLowerCase())
    ) {
      setErrorMessage(`Kategori "${trimmed}" sudah ada.`);
      return;
    }
    onAddVendorCategory(trimmed);
    onShowToast?.(`Kategori "${trimmed}" ditambahkan`);
    onRequestClose();
  };

  const handleAgendaSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!agendaTitle.trim() || !agendaDate.trim() || !agendaStartTime.trim()) {
      setErrorMessage("Judul agenda, tanggal, dan jam mulai wajib diisi.");
      return;
    }
    onAddScheduledAgenda({
      title: agendaTitle.trim(),
      category: agendaCategory || defaultTaskCategory,
      assignee: agendaAssignee,
      scheduledDate: agendaDate,
      startTime: agendaStartTime,
      endTime: agendaEndTime.trim() || undefined,
      location: agendaLocation.trim() || undefined,
    });
    onShowToast?.(`Agenda "${agendaTitle.trim()}" dijadwalkan`);
    onRequestClose();
  };

  const handleBudgetSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedTitle = budgetTitle.trim();
    const numeric = parseCurrencyDigits(budgetAmount);
    if (!trimmedTitle) {
      setErrorMessage("Nama kebutuhan / pengeluaran wajib diisi.");
      return;
    }
    if (numeric <= 0) {
      setErrorMessage("Nominal pengeluaran harus lebih dari 0.");
      return;
    }
    onAddBudget({
      title: trimmedTitle,
      vendor: budgetVendor.trim() || "-",
      category: trimmedTitle,
      amount: numeric,
      plan: budgetPlan,
      paid: false,
    });
    onShowToast?.(`Pos "${trimmedTitle}" ditambahkan ke ${budgetPlan}`);
    onRequestClose();
  };

  /* ---------------- PAYMENT SOURCE HELPERS ---------------- */
  const txCategoryOptions =
    txSourceType === "vendor"
      ? vendorCategories
      : txSourceType === "seserahan"
        ? seserahanCategories
        : txSourceType === "mahar"
          ? maharCategories
          : taskCategories;

  const filteredVendorsForTx = txRelatedCategory
    ? vendors.filter((v) => v.category === txRelatedCategory)
    : [];
  const filteredSeserahanForTx = txRelatedCategory
    ? seserahanItems.filter((s) => s.category === txRelatedCategory)
    : [];
  const filteredMaharForTx = txRelatedCategory
    ? maharItems.filter((m) => m.category === txRelatedCategory)
    : [];
  const filteredTasksForTx = txRelatedCategory
    ? tasks.filter((t) => t.category === txRelatedCategory)
    : [];

  const handleTxSourceChange = (next: PaymentSourceKey) => {
    setTxSourceType(next);
    setTxRelatedCategory("");
    setTxVendorId("");
    setTxSeserahanId("");
    setTxMaharId("");
    setTxActivityId("");
    if (next === "honeymoon") {
      const hmLabel = honeymoon?.destination?.name
        ? `Bulan Madu (${honeymoon.destination.name})`
        : "Pembayaran Bulan Madu";
      const targetCost = honeymoon ? getHoneymoonEffectiveCost(honeymoon) : 0;
      const paidSoFar = payments
        .filter((p) => p.sourceType === "honeymoon")
        .reduce((sum, p) => sum + p.amount, 0);
      const remaining = Math.max(0, targetCost - paidSoFar);
      setTxTitle(hmLabel);
      setTxAutoTitle(true);
      if (remaining > 0) {
        setTxAmount(formatCurrencyDigits(String(remaining)));
        setTxAutoAmount(true);
      } else {
        setTxAmount("");
        setTxAutoAmount(false);
      }
      clearError();
      return;
    }
    if (txAutoTitle) setTxTitle("");
    if (txAutoAmount) setTxAmount("");
    setTxAutoTitle(false);
    setTxAutoAmount(false);
    clearError();
  };

  const handleTxCategoryChange = (cat: string) => {
    setTxRelatedCategory(cat);
    setTxVendorId("");
    setTxSeserahanId("");
    setTxMaharId("");
    setTxActivityId("");
    if (txAutoTitle) setTxTitle("");
    if (txAutoAmount) setTxAmount("");
    setTxAutoTitle(false);
    setTxAutoAmount(false);
    clearError();
  };

  const handleSelectTxVendor = (vendorId: string) => {
    setTxVendorId(vendorId);
    const v = vendors.find((item) => item.id === vendorId);
    if (!v) return;
    const paidSoFar = payments
      .filter((p) => p.vendorId === v.id)
      .reduce((sum, p) => sum + p.amount, 0);
    const remaining = Math.max(0, v.price - paidSoFar);
    setTxTitle(v.name);
    setTxAutoTitle(true);
    if (remaining > 0) {
      setTxAmount(formatCurrencyDigits(String(remaining)));
      setTxAutoAmount(true);
    } else {
      setTxAmount("");
      setTxAutoAmount(false);
    }
    clearError();
  };

  const handleSelectTxSeserahan = (itemId: string) => {
    setTxSeserahanId(itemId);
    const s = seserahanItems.find((item) => item.id === itemId);
    if (!s) return;
    const paidSoFar = payments
      .filter((p) => p.seserahanItemId === s.id)
      .reduce((sum, p) => sum + p.amount, 0);
    const remaining = Math.max(0, s.estimate - paidSoFar);
    setTxTitle(s.title);
    setTxAutoTitle(true);
    if (remaining > 0) {
      setTxAmount(formatCurrencyDigits(String(remaining)));
      setTxAutoAmount(true);
    } else {
      setTxAmount("");
      setTxAutoAmount(false);
    }
    clearError();
  };

  const handleSelectTxMahar = (itemId: string) => {
    setTxMaharId(itemId);
    const m = maharItems.find((item) => item.id === itemId);
    if (!m) return;
    const paidSoFar = payments
      .filter((p) => p.maharItemId === m.id)
      .reduce((sum, p) => sum + p.amount, 0);
    const remaining = Math.max(0, getMaharEffectiveCost(m) - paidSoFar);
    setTxTitle(m.name);
    setTxAutoTitle(true);
    if (remaining > 0) {
      setTxAmount(formatCurrencyDigits(String(remaining)));
      setTxAutoAmount(true);
    } else {
      setTxAmount("");
      setTxAutoAmount(false);
    }
    clearError();
  };

  const handleSelectTxActivity = (activityId: string) => {
    setTxActivityId(activityId);
    const t = tasks.find((item) => item.id === activityId);
    if (!t) return;
    setTxTitle(t.title);
    setTxAutoTitle(true);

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
            p.activityId === t.id ||
            (linkedBudget && p.budgetItemId === linkedBudget.id)
        )
        .reduce((sum, p) => sum + p.amount, 0);
      const remaining = Math.max(0, estimateAmount - paidSoFar);
      if (remaining > 0) {
        setTxAmount(formatCurrencyDigits(String(remaining)));
        setTxAutoAmount(true);
      } else {
        setTxAmount("");
        setTxAutoAmount(false);
      }
    } else {
      setTxAmount("");
      setTxAutoAmount(false);
    }
    clearError();
  };

  const handlePaymentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numeric = parseCurrencyDigits(txAmount);
    if (!txTitle.trim()) {
      setErrorMessage("Nama pembayaran wajib diisi.");
      return;
    }
    if (numeric <= 0) {
      setErrorMessage("Nominal pembayaran harus lebih dari 0.");
      return;
    }
    if (txSourceType === "vendor" && (!txRelatedCategory || !txVendorId)) {
      setErrorMessage("Pilih kategori dan vendor terkait terlebih dahulu.");
      return;
    }
    if (
      txSourceType === "seserahan" &&
      (!txRelatedCategory || !txSeserahanId)
    ) {
      setErrorMessage(
        "Pilih kategori dan barang seserahan terkait terlebih dahulu."
      );
      return;
    }
    if (txSourceType === "mahar" && (!txRelatedCategory || !txMaharId)) {
      setErrorMessage(
        "Pilih kategori dan item mahar terkait terlebih dahulu."
      );
      return;
    }
    if (txSourceType === "activity" && (!txRelatedCategory || !txActivityId)) {
      setErrorMessage("Pilih kategori dan aktivitas terkait terlebih dahulu.");
      return;
    }

    let resolvedCategory = "Vendor";
    let resolvedBudgetItemId: string | undefined;

    if (txSourceType === "vendor") {
      const v = vendors.find((item) => item.id === txVendorId);
      resolvedCategory = v?.category ?? txRelatedCategory ?? "Vendor";
      resolvedBudgetItemId = budgets.find(
        (b) => b.id === `bud-ven-${txVendorId}`
      )?.id;
    } else if (txSourceType === "seserahan") {
      resolvedCategory = "Seserahan";
    } else if (txSourceType === "mahar") {
      resolvedCategory = "Mas Kawin & Mahar";
    } else if (txSourceType === "honeymoon") {
      resolvedCategory = "Bulan Madu";
    } else {
      const act = tasks.find((t) => t.id === txActivityId);
      resolvedCategory = act?.category ?? txRelatedCategory ?? "Aktivitas";
      resolvedBudgetItemId = act?.budgetItemId;
    }

    onAddPayment({
      sourceType: txSourceType,
      category: resolvedCategory,
      vendorId: txSourceType === "vendor" ? txVendorId : undefined,
      seserahanItemId:
        txSourceType === "seserahan" ? txSeserahanId : undefined,
      maharItemId: txSourceType === "mahar" ? txMaharId : undefined,
      activityId: txSourceType === "activity" ? txActivityId : undefined,
      budgetItemId: resolvedBudgetItemId,
      title: txTitle.trim(),
      amount: numeric,
      date: txDate || getTodayDateString(),
      method: txMethod,
      notes: txNotes.trim() || undefined,
    });
    onShowToast?.(`Pembayaran ${formatRupiah(numeric)} dicatat`);
    onRequestClose();
  };

  const handleSeserahanSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const isCreatingCategory =
      !seserahanCategory && sesCatSelect === CREATE_NEW_CATEGORY_VALUE;
    const resolvedCategory = seserahanCategory
      ? seserahanCategory
      : isCreatingCategory
        ? sesNewCat.trim()
        : sesCatSelect.trim();

    if (!resolvedCategory) {
      setErrorMessage("Kategori seserahan wajib dipilih atau dibuat.");
      return;
    }
    if (!sesTitle.trim()) {
      setErrorMessage("Nama barang seserahan wajib diisi.");
      return;
    }

    if (
      !seserahanCategories.some(
        (cat) => cat.toLowerCase() === resolvedCategory.toLowerCase()
      )
    ) {
      onAddSeserahanCategory(resolvedCategory);
    }

    const isBought =
      sesStatus === "Sudah Dibeli" ||
      sesStatus === "Sudah Dikemas" ||
      sesStatus === "Siap Diserahkan";

    onAddSeserahanItem({
      title: sesTitle.trim(),
      brand: sesBrand.trim() || "-",
      category: resolvedCategory,
      estimate: parseCurrencyDigits(sesPrice),
      bought: isBought,
      quantity: Math.max(1, Number(sesQty) || 1),
      unit: sesUnit,
      status: sesStatus,
    });
    onShowToast?.(`Barang "${sesTitle.trim()}" ditambahkan`);
    onRequestClose();
  };

  const handleVendorSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const isCreatingCategory =
      !vendorCategory && venCatSelect === CREATE_NEW_CATEGORY_VALUE;
    const resolvedCategory = vendorCategory
      ? vendorCategory
      : isCreatingCategory
        ? venNewCat.trim()
        : venCatSelect.trim();

    if (!resolvedCategory) {
      setErrorMessage("Kategori vendor wajib dipilih atau dibuat.");
      return;
    }
    if (!venName.trim()) {
      setErrorMessage("Nama vendor wajib diisi.");
      return;
    }

    if (
      !vendorCategories.some(
        (cat) => cat.toLowerCase() === resolvedCategory.toLowerCase()
      )
    ) {
      onAddVendorCategory(resolvedCategory);
    }

    onAddVendor({
      name: venName.trim(),
      category: resolvedCategory,
      contact: venContact.trim() || "-",
      rating: 4.8,
      packageDetail: "Paket standar pernikahan",
      notes: venNotes.trim() || "Belum ada catatan tambahan",
      price: parseCurrencyDigits(venPrice),
      status: venStatus,
      favorite: false,
      inBudget: venInBudget,
    });
    onShowToast?.(`Vendor "${venName.trim()}" ditambahkan`);
    onRequestClose();
  };

  const handleGuestSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!guestName.trim()) {
      setErrorMessage("Nama tamu / keluarga wajib diisi.");
      return;
    }
    onAddGuest({
      name: guestName.trim(),
      category: guestCategory,
      type: guestType,
      pax: Math.max(1, Number(guestPax) || 1),
      rsvp: "Menunggu",
    });
    onShowToast?.(`Tamu "${guestName.trim()}" ditambahkan`);
    onRequestClose();
  };

  /* ---------------- RENDER CONTEXTUAL BODY ---------------- */

  const isHomeOrMenu = activeMenu === "beranda" || activeMenu === "menu";

  const renderSavingsForm = (submitLabel: string) => (
    <form onSubmit={handleSavingsSubmit} className="space-y-4">
      <div>
        <label htmlFor="quick-savings-amount" className={LABEL_CLASS}>
          Nominal setoran (Rp)
        </label>
        <input
          id="quick-savings-amount"
          type="text"
          inputMode="numeric"
          autoFocus
          value={depositAmount}
          onChange={(e) => {
            setDepositAmount(formatCurrencyDigits(e.target.value));
            clearError();
          }}
          placeholder="Rp 1.000.000"
          className={INPUT_CLASS}
        />
        <div className="mt-2 grid grid-cols-3 gap-2">
          {SAVINGS_QUICK_PRESETS.map((preset) => (
            <button
              key={preset.amount}
              type="button"
              onClick={() => {
                const nextTotal =
                  parseCurrencyDigits(depositAmount) + preset.amount;
                setDepositAmount(formatCurrencyDigits(String(nextTotal)));
                clearError();
              }}
              className="min-h-9 rounded-full border border-border bg-surface-subtle px-2 text-xs font-semibold text-primary transition hover:border-accent-sage hover:bg-surface-muted"
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div>
          <label htmlFor="quick-savings-actor" className={LABEL_CLASS}>
            Penyetor
          </label>
          <select
            id="quick-savings-actor"
            value={depositActor}
            onChange={(e) => setDepositActor(e.target.value as Assignee)}
            className={SELECT_CLASS}
          >
            <option value="Bersama">Bersama</option>
            <option value="Adam">Adam</option>
            <option value="Hawa">Hawa</option>
          </select>
        </div>

        <div>
          <label htmlFor="quick-savings-note" className={LABEL_CLASS}>
            Catatan (opsional)
          </label>
          <input
            id="quick-savings-note"
            type="text"
            value={depositNote}
            onChange={(e) => setDepositNote(e.target.value)}
            placeholder="Contoh: Tabungan bulanan"
            className={INPUT_CLASS}
          />
        </div>
      </div>

      <div className="pt-1">
        <motion.button
          type="submit"
          whileTap={{ scale: 0.98 }}
          transition={MOTION_TRANSITIONS.micro}
          className={SUBMIT_BUTTON_CLASS}
        >
          {submitLabel}
        </motion.button>
      </div>
    </form>
  );

  const renderTaskForm = (fixedCategory: string | null) => (
    <form onSubmit={handleTaskSubmit} className="space-y-4">
      <div>
        <label htmlFor="quick-task-title" className={LABEL_CLASS}>
          Judul tugas
        </label>
        <input
          id="quick-task-title"
          type="text"
          autoFocus
          value={taskTitle}
          onChange={(e) => {
            setTaskTitle(e.target.value);
            clearError();
          }}
          placeholder={
            fixedCategory
              ? `Contoh: Tugas untuk ${fixedCategory}`
              : "Contoh: Konfirmasi katering"
          }
          className={INPUT_CLASS}
        />
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {fixedCategory ? (
          <div>
            <span className={LABEL_CLASS}>Kategori</span>
            <div className="flex min-h-11 items-center rounded-xl border border-border bg-surface-subtle px-3.5 text-sm font-medium text-foreground">
              {fixedCategory}
            </div>
          </div>
        ) : (
          <div>
            <label htmlFor="quick-task-category" className={LABEL_CLASS}>
              Kategori
            </label>
            <select
              id="quick-task-category"
              value={taskCategory}
              onChange={(e) => setTaskCategory(e.target.value)}
              className={SELECT_CLASS}
            >
              {taskCategories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>
        )}

        <div>
          <label htmlFor="quick-task-assignee" className={LABEL_CLASS}>
            Penanggung jawab
          </label>
          <select
            id="quick-task-assignee"
            value={taskAssignee}
            onChange={(e) => setTaskAssignee(e.target.value as Assignee)}
            className={SELECT_CLASS}
          >
            <option value="Bersama">Bersama</option>
            <option value="Adam">Adam</option>
            <option value="Hawa">Hawa</option>
          </select>
        </div>
      </div>
      <div className="w-full min-w-0">
        <label htmlFor="quick-task-due" className={LABEL_CLASS}>
          Tanggal (opsional)
        </label>
        <input
          id="quick-task-due"
          type="date"
          value={taskDueDate}
          onChange={(e) => setTaskDueDate(e.target.value)}
          className="box-border block h-11 w-full min-w-0 max-w-full appearance-none rounded-xl border border-border bg-surface-subtle px-3 text-sm text-foreground outline-none transition focus:border-primary"
          style={{ WebkitAppearance: "none" }}
        />
      </div>
      <div className="pt-1">
        <motion.button
          type="submit"
          whileTap={{ scale: 0.98 }}
          transition={MOTION_TRANSITIONS.micro}
          className={SUBMIT_BUTTON_CLASS}
        >
          Simpan tugas
        </motion.button>
      </div>
    </form>
  );

  const renderContextualForm = () => {
    if (isHomeOrMenu) {
      return homeMode === "task"
        ? renderTaskForm(null)
        : renderSavingsForm("Simpan setoran");
    }

    if (activeMenu === "aktivitas") {
      if (aktivitasCategory) {
        return renderTaskForm(aktivitasCategory);
      }
      if (aktivitasLevel1Mode === "item") {
        return renderTaskForm(null);
      }
      return (
        <form onSubmit={handleColumnSubmit} className="space-y-4">
          <div>
            <label htmlFor="quick-column-name" className={LABEL_CLASS}>
              Nama kolom kategori baru
            </label>
            <input
              id="quick-column-name"
              type="text"
              autoFocus
              value={columnName}
              onChange={(e) => {
                setColumnName(e.target.value);
                clearError();
              }}
              placeholder="Contoh: Dokumen & KUA"
              className={INPUT_CLASS}
            />
          </div>
          <div className="pt-1">
            <motion.button
              type="submit"
              whileTap={{ scale: 0.98 }}
              transition={MOTION_TRANSITIONS.micro}
              className={SUBMIT_BUTTON_CLASS}
            >
              Simpan kolom
            </motion.button>
          </div>
        </form>
      );
    }

    if (activeMenu === "jadwal") {
      return (
        <form onSubmit={handleAgendaSubmit} className="space-y-4">
          <div>
            <label htmlFor="quick-agenda-title" className={LABEL_CLASS}>
              Nama agenda
            </label>
            <input
              id="quick-agenda-title"
              type="text"
              autoFocus
              value={agendaTitle}
              onChange={(e) => {
                setAgendaTitle(e.target.value);
                clearError();
              }}
              placeholder="Contoh: Gladi resik akad"
              className={INPUT_CLASS}
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="quick-agenda-category" className={LABEL_CLASS}>
                Kategori
              </label>
              <select
                id="quick-agenda-category"
                value={agendaCategory}
                onChange={(e) => setAgendaCategory(e.target.value)}
                className={SELECT_CLASS}
              >
                {taskCategories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="quick-agenda-assignee" className={LABEL_CLASS}>
                Penanggung jawab
              </label>
              <select
                id="quick-agenda-assignee"
                value={agendaAssignee}
                onChange={(e) => setAgendaAssignee(e.target.value as Assignee)}
                className={SELECT_CLASS}
              >
                <option value="Bersama">Bersama</option>
                <option value="Adam">Adam</option>
                <option value="Hawa">Hawa</option>
              </select>
            </div>
          </div>
          <div className="grid min-w-0 grid-cols-2 gap-x-3 gap-y-4">
            {/* TANGGAL */}
            <div className="col-span-2 flex min-w-0 flex-col">
              <label
                htmlFor="quick-agenda-date"
                className={`${LABEL_CLASS} mb-1`}
              >
                Tanggal
              </label>
              <input
                id="quick-agenda-date"
                type="date"
                value={agendaDate}
                onChange={(e) => {
                  setAgendaDate(e.target.value);
                  clearError();
                }}
                className="box-border h-11 w-full min-w-0 max-w-full rounded-xl border border-border bg-surface-subtle px-3 text-sm text-foreground outline-none transition focus:border-primary"
              />
            </div>

            {/* MULAI */}
            <div className="flex min-w-0 flex-col">
              <label
                htmlFor="quick-agenda-start"
                className={`${LABEL_CLASS} mb-1`}
              >
                Mulai
              </label>
              <input
                id="quick-agenda-start"
                type="time"
                value={agendaStartTime}
                onChange={(e) => {
                  setAgendaStartTime(e.target.value);
                  clearError();
                }}
                className="box-border h-11 w-full min-w-0 max-w-full rounded-xl border border-border bg-surface-subtle px-3 text-sm text-foreground outline-none transition focus:border-primary"
              />
            </div>

            {/* SELESAI */}
            <div className="flex min-w-0 flex-col">
              <label
                htmlFor="quick-agenda-end"
                className={`${LABEL_CLASS} mb-1`}
              >
                Selesai
              </label>
              <input
                id="quick-agenda-end"
                type="time"
                value={agendaEndTime}
                onChange={(e) => setAgendaEndTime(e.target.value)}
                className="box-border h-11 w-full min-w-0 max-w-full rounded-xl border border-border bg-surface-subtle px-3 text-sm text-foreground outline-none transition focus:border-primary"
              />
            </div>
          </div>

          <div>
            <label htmlFor="quick-agenda-location" className={LABEL_CLASS}>
              Lokasi (opsional)
            </label>
            <input
              id="quick-agenda-location"
              type="text"
              value={agendaLocation}
              onChange={(e) => setAgendaLocation(e.target.value)}
              placeholder="Contoh: Venue Jakarta Selatan"
              className={INPUT_CLASS}
            />
          </div>

          <div className="pt-1">
            <motion.button
              type="submit"
              whileTap={{ scale: 0.98 }}
              transition={MOTION_TRANSITIONS.micro}
              className={SUBMIT_BUTTON_CLASS}
            >
              Simpan agenda
            </motion.button>
          </div>
        </form>
      );
    }

    if (activeMenu === "anggaran") {
      if (anggaranSubTab === "dana") {
        return renderSavingsForm("Simpan setoran");
      }

      if (anggaranSubTab === "pembayaran") {
        return (
          <form onSubmit={handlePaymentSubmit} className="space-y-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="quick-pay-source" className={LABEL_CLASS}>
                  Sumber transaksi
                </label>
                <select
                  id="quick-pay-source"
                  autoFocus
                  value={txSourceType}
                  onChange={(e) =>
                    handleTxSourceChange(e.target.value as PaymentSourceKey)
                  }
                  className={SELECT_CLASS}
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
                  <label htmlFor="quick-pay-category" className={LABEL_CLASS}>
                    Kategori terkait
                  </label>
                  <select
                    id="quick-pay-category"
                    value={txRelatedCategory}
                    onChange={(e) => handleTxCategoryChange(e.target.value)}
                    className={SELECT_CLASS}
                  >
                    <option value="">Pilih kategori</option>
                    {txCategoryOptions.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>

            {txSourceType === "vendor" && (
              <div>
                <label htmlFor="quick-pay-vendor" className={LABEL_CLASS}>
                  Pilih vendor
                </label>
                <select
                  id="quick-pay-vendor"
                  disabled={!txRelatedCategory}
                  value={txVendorId}
                  onChange={(e) => handleSelectTxVendor(e.target.value)}
                  className={`${SELECT_CLASS} disabled:opacity-50`}
                >
                  <option value="">
                    {txRelatedCategory
                      ? "Pilih vendor"
                      : "Pilih kategori dulu"}
                  </option>
                  {filteredVendorsForTx.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.name}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {txSourceType === "seserahan" && (
              <div>
                <label htmlFor="quick-pay-seserahan" className={LABEL_CLASS}>
                  Pilih barang seserahan
                </label>
                <select
                  id="quick-pay-seserahan"
                  disabled={!txRelatedCategory}
                  value={txSeserahanId}
                  onChange={(e) => handleSelectTxSeserahan(e.target.value)}
                  className={`${SELECT_CLASS} disabled:opacity-50`}
                >
                  <option value="">
                    {txRelatedCategory
                      ? "Pilih barang"
                      : "Pilih kategori dulu"}
                  </option>
                  {filteredSeserahanForTx.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.title}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {txSourceType === "mahar" && (
              <div>
                <label htmlFor="quick-pay-mahar" className={LABEL_CLASS}>
                  Pilih item mas kawin &amp; mahar
                </label>
                <select
                  id="quick-pay-mahar"
                  disabled={!txRelatedCategory}
                  value={txMaharId}
                  onChange={(e) => handleSelectTxMahar(e.target.value)}
                  className={`${SELECT_CLASS} disabled:opacity-50`}
                >
                  <option value="">
                    {txRelatedCategory
                      ? "Pilih item mahar"
                      : "Pilih kategori dulu"}
                  </option>
                  {filteredMaharForTx.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {txSourceType === "activity" && (
              <div>
                <label htmlFor="quick-pay-activity" className={LABEL_CLASS}>
                  Pilih aktivitas
                </label>
                <select
                  id="quick-pay-activity"
                  disabled={!txRelatedCategory}
                  value={txActivityId}
                  onChange={(e) => handleSelectTxActivity(e.target.value)}
                  className={`${SELECT_CLASS} disabled:opacity-50`}
                >
                  <option value="">
                    {txRelatedCategory
                      ? "Pilih aktivitas"
                      : "Pilih kategori dulu"}
                  </option>
                  {filteredTasksForTx.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.title}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div>
              <label htmlFor="quick-pay-title" className={LABEL_CLASS}>
                Nama pembayaran
              </label>
              <input
                id="quick-pay-title"
                type="text"
                value={txTitle}
                onChange={(e) => {
                  setTxTitle(e.target.value);
                  setTxAutoTitle(false);
                  clearError();
                }}
                placeholder="Contoh: DP 1 Katering"
                className={INPUT_CLASS}
              />
            </div>

            <div className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="min-w-0 w-full">
                <label htmlFor="quick-pay-amount" className={LABEL_CLASS}>
                  Nominal (Rp)
                </label>
                <input
                  id="quick-pay-amount"
                  type="text"
                  inputMode="numeric"
                  value={txAmount}
                  onChange={(e) => {
                    setTxAmount(formatCurrencyDigits(e.target.value));
                    setTxAutoAmount(false);
                    clearError();
                  }}
                  placeholder="Rp 5.000.000"
                  className={`${INPUT_CLASS} box-border block w-full min-w-0 max-w-full`}
                />
              </div>

              <div className="min-w-0 w-full">
                <label htmlFor="quick-pay-date" className={LABEL_CLASS}>
                  Tanggal
                </label>
                <input
                  id="quick-pay-date"
                  type="date"
                  value={txDate}
                  onChange={(e) => setTxDate(e.target.value)}
                  className={`${INPUT_CLASS} box-border block w-full min-w-0 max-w-full`}
                />
              </div>
            </div>

            {/* METODE & CATATAN */}
            <div className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="min-w-0 w-full">
                <label htmlFor="quick-pay-method" className={LABEL_CLASS}>
                  Metode
                </label>
                <select
                  id="quick-pay-method"
                  value={txMethod}
                  onChange={(e) => setTxMethod(e.target.value as PaymentMethod)}
                  className={`${SELECT_CLASS} box-border block w-full min-w-0 max-w-full`}
                >
                  {PAYMENT_METHODS.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
              </div>

              <div className="min-w-0 w-full">
                <label htmlFor="quick-pay-notes" className={LABEL_CLASS}>
                  Catatan (opsional)
                </label>
                <input
                  id="quick-pay-notes"
                  type="text"
                  value={txNotes}
                  onChange={(e) => setTxNotes(e.target.value)}
                  placeholder="Contoh: Transfer BCA"
                  className={`${INPUT_CLASS} box-border block w-full min-w-0 max-w-full`}
                />
              </div>
            </div>

            <div className="pt-1">
              <motion.button
                type="submit"
                whileTap={{ scale: 0.98 }}
                transition={MOTION_TRANSITIONS.micro}
                className={SUBMIT_BUTTON_CLASS}
              >
                Simpan pembayaran
              </motion.button>
            </div>
          </form>
        );
      }

      // Anggaran — Budgeting
      return (
        <form onSubmit={handleBudgetSubmit} className="space-y-4">
          <div>
            <label htmlFor="quick-budget-title" className={LABEL_CLASS}>
              Kebutuhan / pos pengeluaran
            </label>
            <input
              id="quick-budget-title"
              type="text"
              autoFocus
              value={budgetTitle}
              onChange={(e) => {
                setBudgetTitle(e.target.value);
                clearError();
              }}
              placeholder="Contoh: Dokumentasi & Video"
              className={INPUT_CLASS}
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="quick-budget-vendor" className={LABEL_CLASS}>
                Nama vendor (opsional)
              </label>
              <input
                id="quick-budget-vendor"
                type="text"
                value={budgetVendor}
                onChange={(e) => setBudgetVendor(e.target.value)}
                placeholder="Contoh: Studio Foto"
                className={INPUT_CLASS}
              />
            </div>

            <div>
              <label htmlFor="quick-budget-amount" className={LABEL_CLASS}>
                Nominal estimasi (Rp)
              </label>
              <input
                id="quick-budget-amount"
                type="text"
                inputMode="numeric"
                value={budgetAmount}
                onChange={(e) => {
                  setBudgetAmount(formatCurrencyDigits(e.target.value));
                  clearError();
                }}
                placeholder="Rp 8.500.000"
                className={INPUT_CLASS}
              />
            </div>
          </div>

          <div>
            <label htmlFor="quick-budget-plan" className={LABEL_CLASS}>
              Rencana anggaran
            </label>
            <select
              id="quick-budget-plan"
              value={budgetPlan}
              onChange={(e) => setBudgetPlan(e.target.value as BudgetPlan)}
              className={SELECT_CLASS}
            >
              <option value="Plan A">Plan A</option>
              <option value="Plan B">Plan B</option>
            </select>
          </div>

          <div className="pt-1">
            <motion.button
              type="submit"
              whileTap={{ scale: 0.98 }}
              transition={MOTION_TRANSITIONS.micro}
              className={SUBMIT_BUTTON_CLASS}
            >
              Simpan pengeluaran
            </motion.button>
          </div>
        </form>
      );
    }
    if (activeMenu === "seserahan") {
      if (!seserahanCategory && seserahanLevel1Mode === "category") {
        return (
          <form onSubmit={handleSeserahanCategorySubmit} className="space-y-4">
            <div>
              <label
                htmlFor="quick-ses-standalone-cat"
                className={LABEL_CLASS}
              >
                Nama kategori seserahan baru
              </label>
              <input
                id="quick-ses-standalone-cat"
                type="text"
                autoFocus
                value={sesStandaloneCat}
                onChange={(e) => {
                  setSesStandaloneCat(e.target.value);
                  clearError();
                }}
                placeholder="Contoh: Tas & Dompet"
                className={INPUT_CLASS}
              />
            </div>
            <div className="pt-1">
              <motion.button
                type="submit"
                whileTap={{ scale: 0.98 }}
                transition={MOTION_TRANSITIONS.micro}
                className={SUBMIT_BUTTON_CLASS}
              >
                Simpan kategori
              </motion.button>
            </div>
          </form>
        );
      }

      const showNewCatInput =
        !seserahanCategory && sesCatSelect === CREATE_NEW_CATEGORY_VALUE;

      const alignedLabelClass = `${LABEL_CLASS} !mb-1 flex h-5 items-center whitespace-nowrap`;
      const alignedInputClass = `${INPUT_CLASS} box-border !h-11 !w-full !min-w-0 !max-w-full`;
      const alignedSelectClass = `${SELECT_CLASS} box-border !h-11 !w-full !min-w-0 !max-w-full`;

      return (
        <form onSubmit={handleSeserahanSubmit} className="space-y-4">
          {!seserahanCategory && (
            <div className="grid grid-cols-1 items-start gap-3 sm:grid-cols-2">
              <div className="flex min-w-0 flex-col">
                <label htmlFor="quick-ses-cat" className={alignedLabelClass}>
                  Kategori seserahan
                </label>
                <select
                  id="quick-ses-cat"
                  value={sesCatSelect}
                  onChange={(e) => {
                    setSesCatSelect(e.target.value);
                    clearError();
                  }}
                  className={alignedSelectClass}
                >
                  {seserahanCategories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                  <option value={CREATE_NEW_CATEGORY_VALUE}>
                    + Buat Kategori Baru...
                  </option>
                </select>
              </div>

              {showNewCatInput && (
                <div className="flex min-w-0 flex-col">
                  <label
                    htmlFor="quick-ses-new-cat"
                    className={alignedLabelClass}
                  >
                    Nama kategori baru
                  </label>
                  <input
                    id="quick-ses-new-cat"
                    type="text"
                    value={sesNewCat}
                    onChange={(e) => {
                      setSesNewCat(e.target.value);
                      clearError();
                    }}
                    placeholder="Contoh: Tas & Dompet"
                    className={alignedInputClass}
                  />
                </div>
              )}
            </div>
          )}

          <div className="flex min-w-0 flex-col">
            <label htmlFor="quick-ses-title" className={alignedLabelClass}>
              Nama barang
            </label>
            <input
              id="quick-ses-title"
              type="text"
              autoFocus
              value={sesTitle}
              onChange={(e) => {
                setSesTitle(e.target.value);
                clearError();
              }}
              placeholder="Contoh: Mukena sutra premium"
              className={alignedInputClass}
            />
          </div>

          <div className="grid grid-cols-1 items-start gap-3 sm:grid-cols-2">
            <div className="flex min-w-0 flex-col">
              <label htmlFor="quick-ses-brand" className={alignedLabelClass}>
                Brand (opsional)
              </label>
              <input
                id="quick-ses-brand"
                type="text"
                value={sesBrand}
                onChange={(e) => setSesBrand(e.target.value)}
                placeholder="Contoh: Wardah / Local brand"
                className={alignedInputClass}
              />
            </div>

            <div className="flex min-w-0 flex-col">
              <label htmlFor="quick-ses-price" className={alignedLabelClass}>
                Perkiraan harga (Rp)
              </label>
              <input
                id="quick-ses-price"
                type="text"
                inputMode="numeric"
                value={sesPrice}
                onChange={(e) =>
                  setSesPrice(formatCurrencyDigits(e.target.value))
                }
                placeholder="Rp 850.000"
                className={alignedInputClass}
              />
            </div>
          </div>

          <div className="grid grid-cols-3 items-start gap-2.5">
            <div className="flex min-w-0 flex-col">
              <label htmlFor="quick-ses-qty" className={alignedLabelClass}>
                Jumlah
              </label>
              <input
                id="quick-ses-qty"
                type="number"
                min={1}
                value={sesQty}
                onChange={(e) => setSesQty(e.target.value)}
                className={alignedInputClass}
              />
            </div>

            <div className="flex min-w-0 flex-col">
              <label htmlFor="quick-ses-unit" className={alignedLabelClass}>
                Satuan
              </label>
              <select
                id="quick-ses-unit"
                value={sesUnit}
                onChange={(e) => setSesUnit(e.target.value as SeserahanUnit)}
                className={alignedSelectClass}
              >
                {SESERAHAN_UNITS.map((unit) => (
                  <option key={unit} value={unit}>
                    {unit}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex min-w-0 flex-col">
              <label htmlFor="quick-ses-status" className={alignedLabelClass}>
                Status
              </label>
              <select
                id="quick-ses-status"
                value={sesStatus}
                onChange={(e) =>
                  setSesStatus(e.target.value as SeserahanStatus)
                }
                className={alignedSelectClass}
              >
                {SESERAHAN_STATUSES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="pt-1">
            <motion.button
              type="submit"
              whileTap={{ scale: 0.98 }}
              transition={MOTION_TRANSITIONS.micro}
              className={SUBMIT_BUTTON_CLASS}
            >
              Simpan barang
            </motion.button>
          </div>
        </form>
      );
    }

    if (activeMenu === "vendor") {
      if (!vendorCategory && vendorLevel1Mode === "category") {
        return (
          <form onSubmit={handleVendorCategorySubmit} className="space-y-4">
            <div>
              <label
                htmlFor="quick-ven-standalone-cat"
                className={LABEL_CLASS}
              >
                Nama kategori vendor baru
              </label>
              <input
                id="quick-ven-standalone-cat"
                type="text"
                autoFocus
                value={venStandaloneCat}
                onChange={(e) => {
                  setVenStandaloneCat(e.target.value);
                  clearError();
                }}
                placeholder="Contoh: Dekorasi & Lighting"
                className={INPUT_CLASS}
              />
            </div>
            <div className="pt-1">
              <motion.button
                type="submit"
                whileTap={{ scale: 0.98 }}
                transition={MOTION_TRANSITIONS.micro}
                className={SUBMIT_BUTTON_CLASS}
              >
                Simpan kategori
              </motion.button>
            </div>
          </form>
        );
      }

      const showNewCatInput =
        !vendorCategory && venCatSelect === CREATE_NEW_CATEGORY_VALUE;

      return (
        <form onSubmit={handleVendorSubmit} className="space-y-4">
          {!vendorCategory && (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="quick-ven-cat" className={LABEL_CLASS}>
                  Kategori vendor
                </label>
                <select
                  id="quick-ven-cat"
                  value={venCatSelect}
                  onChange={(e) => {
                    setVenCatSelect(e.target.value);
                    clearError();
                  }}
                  className={SELECT_CLASS}
                >
                  {vendorCategories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                  <option value={CREATE_NEW_CATEGORY_VALUE}>
                    + Buat Kategori Baru...
                  </option>
                </select>
              </div>

              {showNewCatInput && (
                <div>
                  <label htmlFor="quick-ven-new-cat" className={LABEL_CLASS}>
                    Nama kategori baru
                  </label>
                  <input
                    id="quick-ven-new-cat"
                    type="text"
                    value={venNewCat}
                    onChange={(e) => {
                      setVenNewCat(e.target.value);
                      clearError();
                    }}
                    placeholder="Contoh: Dekorasi & Lighting"
                    className={INPUT_CLASS}
                  />
                </div>
              )}
            </div>
          )}

          <div>
            <label htmlFor="quick-ven-name" className={LABEL_CLASS}>
              Nama vendor
            </label>
            <input
              id="quick-ven-name"
              type="text"
              autoFocus
              value={venName}
              onChange={(e) => {
                setVenName(e.target.value);
                clearError();
              }}
              placeholder="Contoh: Senja Catering"
              className={INPUT_CLASS}
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="quick-ven-price" className={LABEL_CLASS}>
                Estimasi harga (Rp)
              </label>
              <input
                id="quick-ven-price"
                type="text"
                inputMode="numeric"
                value={venPrice}
                onChange={(e) =>
                  setVenPrice(formatCurrencyDigits(e.target.value))
                }
                placeholder="Rp 15.000.000"
                className={INPUT_CLASS}
              />
            </div>

            <div>
              <label htmlFor="quick-ven-status" className={LABEL_CLASS}>
                Status
              </label>
              <select
                id="quick-ven-status"
                value={venStatus}
                onChange={(e) => setVenStatus(e.target.value as VendorStatus)}
                className={SELECT_CLASS}
              >
                {VENDOR_STATUSES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="quick-ven-contact" className={LABEL_CLASS}>
                Kontak / WA (opsional)
              </label>
              <input
                id="quick-ven-contact"
                type="text"
                value={venContact}
                onChange={(e) => setVenContact(e.target.value)}
                placeholder="0812..."
                className={INPUT_CLASS}
              />
            </div>

            <div>
              <label htmlFor="quick-ven-notes" className={LABEL_CLASS}>
                Catatan (opsional)
              </label>
              <input
                id="quick-ven-notes"
                type="text"
                value={venNotes}
                onChange={(e) => setVenNotes(e.target.value)}
                placeholder="Paket all-in"
                className={INPUT_CLASS}
              />
            </div>
          </div>

          <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-border bg-surface-subtle px-3.5 py-2.5 text-xs font-medium text-foreground">
            <input
              type="checkbox"
              checked={venInBudget}
              onChange={(e) => setVenInBudget(e.target.checked)}
              className="h-4 w-4 rounded border-border text-primary focus:ring-primary"
            />
            Masukkan estimasi ke Budgeting (Plan A)
          </label>

          <div className="pt-1">
            <motion.button
              type="submit"
              whileTap={{ scale: 0.98 }}
              transition={MOTION_TRANSITIONS.micro}
              className={SUBMIT_BUTTON_CLASS}
            >
              Simpan vendor
            </motion.button>
          </div>
        </form>
      );
    }
    if (activeMenu === "tamu") {
      return (
        <form onSubmit={handleGuestSubmit} className="space-y-4">
          {/* NAMA TAMU */}
          <div className="w-full min-w-0">
            <label htmlFor="quick-guest-name" className={LABEL_CLASS}>
              Nama tamu / keluarga
            </label>

            <input
              id="quick-guest-name"
              type="text"
              autoFocus
              value={guestName}
              onChange={(e) => {
                setGuestName(e.target.value);
                clearError();
              }}
              placeholder="Contoh: Keluarga Pak Hendra"
              className={INPUT_CLASS}
            />
          </div>

          {/* KATEGORI, TIPE, PAX */}
          <div className="grid w-full min-w-0 grid-cols-3 items-start gap-2.5">
            {/* KATEGORI */}
            <div className="flex min-w-0 flex-col">
              <label
                htmlFor="quick-guest-cat"
                className={`${LABEL_CLASS} flex h-5 items-center whitespace-nowrap`}
              >
                Kategori
              </label>

              <select
                id="quick-guest-cat"
                value={guestCategory}
                onChange={(e) =>
                  setGuestCategory(e.target.value as GuestItem["category"])
                }
                className="box-border h-11 w-full min-w-0 max-w-full rounded-xl border border-border bg-surface-subtle px-2 text-xs text-foreground outline-none transition focus:border-primary"
              >
                <option value="Tamu CPP">Tamu CPP</option>
                <option value="Tamu CPW">Tamu CPW</option>
              </select>
            </div>

            {/* TIPE */}
            <div className="flex min-w-0 flex-col">
              <label
                htmlFor="quick-guest-type"
                className={`${LABEL_CLASS} flex h-5 items-center whitespace-nowrap`}
              >
                Tipe
              </label>

              <select
                id="quick-guest-type"
                value={guestType}
                onChange={(e) =>
                  setGuestType(e.target.value as GuestItem["type"])
                }
                className="box-border h-11 w-full min-w-0 max-w-full rounded-xl border border-border bg-surface-subtle px-2 text-xs text-foreground outline-none transition focus:border-primary"
              >
                <option value="Regular">Regular</option>
                <option value="VIP">VIP</option>
                <option value="Keluarga">Keluarga</option>
              </select>
            </div>

            {/* PAX */}
            <div className="flex min-w-0 flex-col">
              <label
                htmlFor="quick-guest-pax"
                className={`${LABEL_CLASS} flex h-5 items-center whitespace-nowrap`}
              >
                Pax
              </label>

              <input
                id="quick-guest-pax"
                type="number"
                min={1}
                value={guestPax}
                onChange={(e) => setGuestPax(e.target.value)}
                className="box-border h-11 w-full min-w-0 max-w-full rounded-xl border border-border bg-surface-subtle px-2 text-center text-xs text-foreground outline-none transition focus:border-primary"
              />
            </div>
          </div>

          {/* SIMPAN */}
          <div className="pt-1">
            <motion.button
              type="submit"
              whileTap={{ scale: 0.98 }}
              transition={MOTION_TRANSITIONS.micro}
              className={SUBMIT_BUTTON_CLASS}
            >
              Simpan tamu
            </motion.button>
          </div>
        </form>
      );
    }
    return null;
  };

  return (
    <>
      {/* Drag Handle Mobile */}
      <div
        className="mx-auto mt-2.5 h-1 w-10 shrink-0 rounded-full bg-border md:hidden"
        aria-hidden="true"
      />

      {/* Header */}
      <div className="flex shrink-0 items-center justify-between gap-3 border-b border-divider px-5 pb-3.5 pt-3 md:pt-5">
        <div className="min-w-0">
          <h2
            id="quick-add-sheet-title"
            className="font-serif text-[22px] font-normal leading-[26px] text-foreground"
          >
            Tambah cepat
          </h2>
          {contextSubtitle && (
            <p className="mt-0.5 truncate text-xs text-secondary-foreground">
              {contextSubtitle}
            </p>
          )}
        </div>

        <motion.button
          type="button"
          onClick={onRequestClose}
          aria-label="Tutup panel tambah cepat"
          whileTap={{ scale: 0.92 }}
          transition={MOTION_TRANSITIONS.micro}
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-border bg-surface-subtle text-secondary-foreground transition hover:bg-surface-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-sage"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            className="h-4 w-4"
            aria-hidden="true"
          >
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </motion.button>
      </div>

      {/* Scrollable Body */}
      <div className="flex-1 overflow-y-auto px-5 pt-4 pb-[calc(20px+env(safe-area-inset-bottom,0px))] md:pb-6">
        {/* Segmented Control untuk Beranda/Menu & Level 1 Fitur Berbasis Kategori */}
        {isHomeOrMenu && (
          <div
            role="tablist"
            aria-label="Pilih aksi tambah cepat"
            className="mb-4 grid grid-cols-2 gap-1 rounded-2xl border border-border bg-surface-subtle p-1"
          >
            {(
              [
                { id: "task", label: "Tugas baru" },
                { id: "savings", label: "Setor tabungan" },
              ] as const
            ).map((tab) => {
              const active = homeMode === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    setHomeMode(tab.id);
                    setErrorMessage(null);
                  }}
                  className={`min-h-10 rounded-xl px-3 text-xs font-semibold transition-colors ${active
                    ? "bg-primary text-primary-foreground shadow-xs"
                    : "text-secondary-foreground hover:bg-surface-muted hover:text-foreground"
                    }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        )}

        {activeMenu === "aktivitas" && !aktivitasCategory && (
          <div
            role="tablist"
            aria-label="Pilih aksi tambah aktivitas"
            className="mb-4 grid grid-cols-2 gap-1 rounded-2xl border border-border bg-surface-subtle p-1"
          >
            {(
              [
                { id: "category", label: "Kolom baru" },
                { id: "item", label: "Tugas baru" },
              ] as const
            ).map((tab) => {
              const active = aktivitasLevel1Mode === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    setAktivitasLevel1Mode(tab.id);
                    setErrorMessage(null);
                  }}
                  className={`min-h-10 rounded-xl px-3 text-xs font-semibold transition-colors ${active
                    ? "bg-primary text-primary-foreground shadow-xs"
                    : "text-secondary-foreground hover:bg-surface-muted hover:text-foreground"
                    }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        )}

        {activeMenu === "seserahan" && !seserahanCategory && (
          <div
            role="tablist"
            aria-label="Pilih aksi tambah seserahan"
            className="mb-4 grid grid-cols-2 gap-1 rounded-2xl border border-border bg-surface-subtle p-1"
          >
            {(
              [
                { id: "item", label: "Barang baru" },
                { id: "category", label: "Kategori baru" },
              ] as const
            ).map((tab) => {
              const active = seserahanLevel1Mode === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    setSeserahanLevel1Mode(tab.id);
                    setErrorMessage(null);
                  }}
                  className={`min-h-10 rounded-xl px-3 text-xs font-semibold transition-colors ${active
                    ? "bg-primary text-primary-foreground shadow-xs"
                    : "text-secondary-foreground hover:bg-surface-muted hover:text-foreground"
                    }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        )}

        {activeMenu === "vendor" && !vendorCategory && (
          <div
            role="tablist"
            aria-label="Pilih aksi tambah vendor"
            className="mb-4 grid grid-cols-2 gap-1 rounded-2xl border border-border bg-surface-subtle p-1"
          >
            {(
              [
                { id: "item", label: "Vendor baru" },
                { id: "category", label: "Kategori baru" },
              ] as const
            ).map((tab) => {
              const active = vendorLevel1Mode === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    setVendorLevel1Mode(tab.id);
                    setErrorMessage(null);
                  }}
                  className={`min-h-10 rounded-xl px-3 text-xs font-semibold transition-colors ${active
                    ? "bg-primary text-primary-foreground shadow-xs"
                    : "text-secondary-foreground hover:bg-surface-muted hover:text-foreground"
                    }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        )}

        {errorMessage && (
          <p className="mb-4 rounded-xl border border-accent-rose/30 bg-accent-rose-soft px-3.5 py-2.5 text-xs font-medium text-accent-rose">
            {errorMessage}
          </p>
        )}

        {renderContextualForm()}
      </div>
    </>
  );
}
