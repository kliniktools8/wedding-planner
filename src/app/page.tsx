
"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import {
  ActivityPaymentStatus,
  ActivityStatus,
  Assignee,
  BudgetItem,
  GuestItem,
  PaymentTransaction,
  SavingsDeposit,
  SESERAHAN_CATEGORIES,
  SeserahanItem,
  TASK_CATEGORIES,
  TaskItem,
  VENDOR_CATEGORIES,
  VendorItem,
  formatCompactRupiah,
  initialBudgets,
  initialGuests,
  initialPayments,
  initialSavingsDeposits,
  initialSeserahan,
  initialTasks,
  initialVendors,
} from "./data/planner";

import Sidebar, { MenuKey } from "./components/Sidebar";
import MobileBottomDock from "./components/MobileBottomDock";
import QuickActionModal from "./components/QuickActionModal";
import CountdownCard from "./components/CountdownCard";
import {
  AnimatedCollapse,
  AnimatedNumber,
  AnimatedPercentage,
  AnimatePresence,
  MOTION_TRANSITIONS,
  PageTransition,
  motion,
} from "./components/motion";

import {
  CalendarIcon,
  ChecklistIcon,
  GiftIcon,
  HeartIcon,
  WalletIcon,
} from "./components/IosIcons";
import { BackButton, ProgressTrack, SectionPanel, StatusPill } from "./components/ui";

import {
  CalendarDays,
  Check,
  Clock,
  Gem,
  LayoutGrid,
  Mail,
  MapPin,
  Store,
} from "lucide-react";

import {
  AktivitasView,
  JadwalView,
} from "./components/views/AktivitasJadwalViews";

import {
  AnggaranView,
  SeserahanView,
} from "./components/views/AnggaranSeserahanViews";

import {
  PengaturanView,
  TamuView,
  VendorView,
} from "./components/views/VendorTamuPengaturanViews";
import MaharView from "./components/views/MaharView";
import MoodboardView from "./components/views/MoodboardView";
import CatatanView from "./components/views/CatatanView";
import DokumenView from "./components/views/DokumenView";
import BulanMaduView from "./components/views/BulanMaduView";
import MenuDashboardView from "./components/views/MenuDashboardView";
import NotificationCenter from "./components/NotificationCenter";
import {
  getHoneymoonEffectiveCost,
  getMaharEffectiveCost,
} from "./data/extras";
import { useExtrasStore } from "./hooks/useExtrasStore";
import { useNotificationCenter } from "./hooks/useNotificationCenter";
import type { NotificationTarget } from "./lib/notifications";

const PAGE_TITLES: Record<MenuKey, { title: string; subtitle: string }> = {
  beranda: {
    title: "Halo, Adam & Hawa",
    subtitle: "Berikut adalah ringkasan persiapan pernikahan Anda hari ini.",
  },
  menu: {
    title: "Menu utama",
    subtitle: "Jelajahi seluruh modul persiapan pernikahan Anda.",
  },
  aktivitas: {
    title: "Daftar Tugas Pernikahan",
    subtitle: "Susun rencana pernikahan Anda",
  },
  jadwal: {
    title: "Jadwal Persiapan Pernikahan",
    subtitle: "Kelola jadwal persiapan pernikahan Anda",
  },
  anggaran: {
    title: "Anggaran Pernikahan",
    subtitle: "Rencanakan dan pantau anggaran pernikahan Anda",
  },
  seserahan: {
    title: "Daftar Seserahan",
    subtitle: "Rencanakan dan kelola barang seserahan pernikahan Anda",
  },
  vendor: {
    title: "Tim Vendor",
    subtitle: "Kelola dan bandingkan daftar vendor pernikahan Anda",
  },
  tamu: {
    title: "Manajemen Daftar Tamu",
    subtitle: "Kelola tamu pernikahan Anda",
  },
  pengaturan: {
    title: "Pengaturan Pernikahan",
    subtitle: "Sesuaikan profil pasangan, target waktu, dan anggaran",
  },
  mahar: {
    title: "Mas Kawin & Mahar",
    subtitle: "Kelola dan persiapkan mas kawin serta mahar pernikahan Anda.",
  },
  moodboard: {
    title: "Moodboard",
    subtitle: "Kumpulkan inspirasi visual tema, busana, dan dekorasi",
  },
  catatan: {
    title: "Catatan Pernikahan",
    subtitle: "Simpan ide, diskusi keluarga, dan catatan kebutuhan acara",
  },
  dokumen: {
    title: "Dokumen Pernikahan",
    subtitle: "Arsip privat berkas administrasi, kontrak, dan bukti penting",
  },
  keluarga: {
    title: "Susunan Keluarga",
    subtitle: "Kelola daftar keluarga kedua mempelai dan peran acara",
  },
  "bulan-madu": {
    title: "Bulan Madu",
    subtitle: "Rencanakan destinasi, transportasi, akomodasi, itinerary, dan biaya",
  },
};

const MENU_BACK_LABELS: Record<MenuKey, string> = {
  beranda: "Beranda",
  menu: "Lainnya",
  aktivitas: "Aktivitas",
  jadwal: "Jadwal",
  anggaran: "Anggaran",
  seserahan: "Seserahan",
  vendor: "Vendor",
  tamu: "Tamu",
  pengaturan: "Pengaturan",
  mahar: "Mas Kawin & Mahar",
  moodboard: "Moodboard",
  catatan: "Catatan",
  dokumen: "Dokumen",
  keluarga: "Susunan Keluarga",
  "bulan-madu": "Bulan Madu",
};

const EXTRA_FEATURE_MENUS = new Set<MenuKey>([
  "mahar",
  "moodboard",
  "catatan",
  "dokumen",
  "keluarga",
  "bulan-madu",
]);

// Menghitung inisial monogram pasangan untuk badge top bar
function getCoupleInitials(coupleName: string): string {
  const parts = coupleName
    .split(/\s*&\s*/)
    .map((part) => part.trim())
    .filter(Boolean);

  if (parts.length >= 2) {
    return `${parts[0].charAt(0).toUpperCase()}&${parts[1].charAt(0).toUpperCase()}`;
  }

  const words = coupleName.trim().split(/\s+/).filter(Boolean);
  if (words.length >= 2) {
    return `${words[0].charAt(0).toUpperCase()}${words[1].charAt(0).toUpperCase()}`;
  }

  return coupleName.trim().slice(0, 2).toUpperCase() || "WP";
}

// Menghitung countdown berdasarkan tanggal pernikahan
function getDaysRemaining(weddingDate: string) {
  if (!weddingDate) return 0;

  const wedding = new Date(`${weddingDate}T00:00:00`);

  if (Number.isNaN(wedding.getTime())) return 0;

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  wedding.setHours(0, 0, 0, 0);

  return Math.max(
    0,
    Math.ceil(
      (wedding.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)
    )
  );
}

export default function Home() {
  const prefersReducedMotion = useReducedMotion();
  const [activeMenu, setActiveMenu] = useState<MenuKey>("beranda");
  const [navHistory, setNavHistory] = useState<MenuKey[]>([]);
  const [anggaranSubTab, setAnggaranSubTab] = useState<
    "budgeting" | "dana" | "pembayaran"
  >("budgeting");
  const [progressReplayKey, setProgressReplayKey] = useState(0);
  const [showQuickAction, setShowQuickAction] = useState(false);
  const [aktivitasCategory, setAktivitasCategory] = useState<string | null>(null);
  const [seserahanCategory, setSeserahanCategory] = useState<string | null>(null);
  const [seserahanDetailOpen, setSeserahanDetailOpen] = useState(false);
  const [vendorCategory, setVendorCategory] = useState<string | null>(null);
  const [vendorDetailOpen, setVendorDetailOpen] = useState(false);
  const [menuHariHOpen, setMenuHariHOpen] = useState(false);
  const [maharAddOpen, setMaharAddOpen] = useState(false);
  const [maharCategory, setMaharCategory] = useState<string | null>(null);
  const [selectedMaharId, setSelectedMaharId] = useState<string | null>(null);
  const [moodboardAddOpen, setMoodboardAddOpen] = useState(false);
  const [catatanAddOpen, setCatatanAddOpen] = useState(false);
  const [selectedNoteId, setSelectedNoteId] = useState<string | null>(null);
  const [dokumenAddOpen, setDokumenAddOpen] = useState(false);
  const [bulanMaduAddOpen, setBulanMaduAddOpen] = useState(false);
  const {
    extrasState,
    setExtrasState,
    hydrated: extrasHydrated,
    storageError: extrasStorageError,
    clearStorageError: clearExtrasStorageError,
    uploadMedia,
    readMedia,
    removeMedia,
  } = useExtrasStore();
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showToast = (message: string) => {
    setToastMessage(message);
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = setTimeout(() => {
      setToastMessage(null);
    }, 1800);
  };

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) {
        clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const handleSelectMenu = (
    menu: MenuKey,
    options?: {
      anggaranTab?: "budgeting" | "dana" | "pembayaran";
      navigationMode?: "push" | "root";
    }
  ) => {
    const mode = options?.navigationMode ?? "push";

    if (menu === "anggaran") {
      setAnggaranSubTab(options?.anggaranTab ?? "budgeting");
    }

    if (menu === activeMenu) {
      if (mode === "root") {
        setAktivitasCategory(null);
        setSeserahanCategory(null);
        setSeserahanDetailOpen(false);
        setVendorCategory(null);
        setVendorDetailOpen(false);
        setMenuHariHOpen(false);
        setMaharCategory(null);
        setSelectedMaharId(null);
        setSelectedNoteId(null);
      }
      return;
    }

    if (menu === "beranda") {
      setNavHistory([]);
      setAktivitasCategory(null);
      setSeserahanCategory(null);
      setSeserahanDetailOpen(false);
      setVendorCategory(null);
      setVendorDetailOpen(false);
      setMenuHariHOpen(false);
      setMaharCategory(null);
      setSelectedMaharId(null);
      setSelectedNoteId(null);
    } else if (mode === "root") {
      setNavHistory(["beranda"]);
      setAktivitasCategory(null);
      setSeserahanCategory(null);
      setSeserahanDetailOpen(false);
      setVendorCategory(null);
      setVendorDetailOpen(false);
      setMenuHariHOpen(false);
      setMaharCategory(null);
      setSelectedMaharId(null);
      setSelectedNoteId(null);
    } else {
      setNavHistory((prev) => {
        const last = prev[prev.length - 1];
        if (last === activeMenu) return prev;
        return [...prev.slice(-14), activeMenu];
      });
      if (menu === "seserahan") setSeserahanDetailOpen(false);
      if (menu === "vendor") setVendorDetailOpen(false);
      if (menu === "menu") setMenuHariHOpen(false);
      if (menu === "mahar") {
        setMaharAddOpen(false);
        setMaharCategory(null);
        setSelectedMaharId(null);
      }
      if (menu === "moodboard") setMoodboardAddOpen(false);
      if (menu === "catatan") {
        setCatatanAddOpen(false);
        setSelectedNoteId(null);
      }
      if (menu === "dokumen") setDokumenAddOpen(false);
      if (menu === "bulan-madu") setBulanMaduAddOpen(false);
    }

    if (menu === "aktivitas" || menu === "jadwal") {
      setProgressReplayKey((prev) => prev + 1);
    }
    setActiveMenu(menu);
  };

  const backTargetInfo = (() => {
    if (activeMenu === "beranda") {
      return { target: "beranda" as MenuKey, historyIndex: -1, label: "Kembali" };
    }
    if (activeMenu === "aktivitas" && aktivitasCategory !== null) {
      return {
        target: "aktivitas" as MenuKey,
        historyIndex: -1,
        label: "Kembali ke Aktivitas",
      };
    }
    if (activeMenu === "seserahan" && seserahanDetailOpen) {
      return {
        target: "seserahan" as MenuKey,
        historyIndex: -1,
        label: `Kembali ke ${seserahanCategory ?? "Seserahan"}`,
      };
    }
    if (activeMenu === "seserahan" && seserahanCategory !== null) {
      return {
        target: "seserahan" as MenuKey,
        historyIndex: -1,
        label: "Kembali ke Seserahan",
      };
    }
    if (activeMenu === "vendor" && vendorDetailOpen) {
      return {
        target: "vendor" as MenuKey,
        historyIndex: -1,
        label: `Kembali ke ${vendorCategory ?? "Vendor"}`,
      };
    }
    if (activeMenu === "vendor" && vendorCategory !== null) {
      return {
        target: "vendor" as MenuKey,
        historyIndex: -1,
        label: "Kembali ke Vendor",
      };
    }
    if (activeMenu === "menu" && menuHariHOpen) {
      return {
        target: "menu" as MenuKey,
        historyIndex: -1,
        label: "Kembali ke Lainnya",
      };
    }
    if (activeMenu === "mahar" && selectedMaharId !== null) {
      return {
        target: "mahar" as MenuKey,
        historyIndex: -1,
        label: maharCategory
          ? `Kembali ke ${maharCategory}`
          : "Kembali ke Mas Kawin & Mahar",
      };
    }
    if (activeMenu === "mahar" && maharCategory !== null) {
      return {
        target: "mahar" as MenuKey,
        historyIndex: -1,
        label: "Kembali ke Mas Kawin & Mahar",
      };
    }
    if (activeMenu === "catatan" && selectedNoteId !== null) {
      return {
        target: "catatan" as MenuKey,
        historyIndex: -1,
        label: "Kembali ke Daftar Catatan",
      };
    }

    for (let i = navHistory.length - 1; i >= 0; i -= 1) {
      const candidate = navHistory[i];
      if (candidate in PAGE_TITLES && candidate !== activeMenu) {
        return {
          target: candidate,
          historyIndex: i,
          label: `Kembali ke ${MENU_BACK_LABELS[candidate]}`,
        };
      }
    }

    if (EXTRA_FEATURE_MENUS.has(activeMenu)) {
      return {
        target: "menu" as MenuKey,
        historyIndex: -1,
        label: "Kembali ke Lainnya",
      };
    }

    return {
      target: "beranda" as MenuKey,
      historyIndex: -1,
      label: "Kembali ke Beranda",
    };
  })();

  const handleBackNavigation = () => {
    if (activeMenu === "beranda") return;

    if (activeMenu === "aktivitas" && aktivitasCategory !== null) {
      setAktivitasCategory(null);
      return;
    }
    if (activeMenu === "seserahan" && seserahanDetailOpen) {
      setSeserahanDetailOpen(false);
      return;
    }
    if (activeMenu === "seserahan" && seserahanCategory !== null) {
      setSeserahanCategory(null);
      return;
    }
    if (activeMenu === "vendor" && vendorDetailOpen) {
      setVendorDetailOpen(false);
      return;
    }
    if (activeMenu === "vendor" && vendorCategory !== null) {
      setVendorCategory(null);
      return;
    }
    if (activeMenu === "menu" && menuHariHOpen) {
      setMenuHariHOpen(false);
      return;
    }
    if (activeMenu === "mahar" && selectedMaharId !== null) {
      setSelectedMaharId(null);
      return;
    }
    if (activeMenu === "mahar" && maharCategory !== null) {
      setMaharCategory(null);
      return;
    }
    if (activeMenu === "catatan" && selectedNoteId !== null) {
      setSelectedNoteId(null);
      return;
    }

    const { target, historyIndex } = backTargetInfo;
    setNavHistory(historyIndex >= 0 ? navHistory.slice(0, historyIndex) : []);
    if (target === "aktivitas" || target === "jadwal") {
      setProgressReplayKey((prev) => prev + 1);
    }
    setActiveMenu(target);
  };

  const addActionMeta = useMemo(() => {
    switch (activeMenu) {
      case "beranda":
      case "menu":
        return { disabled: false, label: "Tambah cepat" };
      case "aktivitas":
        return {
          disabled: false,
          label: aktivitasCategory ? "Tambah Tugas" : "Tambah Kolom",
        };
      case "jadwal":
        return { disabled: false, label: "Tambah Agenda" };
      case "anggaran":
        if (anggaranSubTab === "dana") {
          return { disabled: false, label: "Tambah Setoran Dana" };
        }
        if (anggaranSubTab === "pembayaran") {
          return { disabled: false, label: "Catat Pembayaran" };
        }
        return { disabled: false, label: "Tambah Pengeluaran" };
      case "seserahan":
        return { disabled: false, label: "Tambah Barang" };
      case "vendor":
        return { disabled: false, label: "Tambah Vendor" };
      case "tamu":
        return { disabled: false, label: "Tambah Tamu" };
      case "mahar":
        return {
          disabled: false,
          label: selectedMaharId
            ? "Catat Pembayaran"
            : maharCategory
              ? "Tambah Item Mahar"
              : "Tambah Mahar",
        };
      case "moodboard":
        return { disabled: false, label: "Tambah Inspirasi" };
      case "catatan":
        return { disabled: false, label: "Tambah Catatan" };
      case "dokumen":
        return { disabled: false, label: "Unggah Dokumen" };
      case "bulan-madu":
        return { disabled: false, label: "Tambah Rencana" };
      case "pengaturan":
      case "keluarga":
        return { disabled: true, label: "" };
    }
  }, [
    activeMenu,
    aktivitasCategory,
    anggaranSubTab,
    maharCategory,
    selectedMaharId,
  ]);

  const handleContextualAdd = () => {
    if (addActionMeta.disabled) return;
    if (activeMenu === "mahar") {
      setMaharAddOpen(true);
      return;
    }
    if (activeMenu === "moodboard") {
      setMoodboardAddOpen(true);
      return;
    }
    if (activeMenu === "catatan") {
      setCatatanAddOpen(true);
      return;
    }
    if (activeMenu === "dokumen") {
      setDokumenAddOpen(true);
      return;
    }
    if (activeMenu === "bulan-madu") {
      setBulanMaduAddOpen(true);
      return;
    }
    setShowQuickAction(true);
  };

  const [coupleName, setCoupleName] = useState("Adam & Hawa");
  const [isWeddingInfoOpen, setIsWeddingInfoOpen] = useState(false);

  const [targetBudget, setTargetBudget] = useState(100000000);
  const [collectedFund, setCollectedFund] = useState(60000000);

  // Informasi Pernikahan
  const [weddingDate, setWeddingDate] = useState("");
  const [akadTime, setAkadTime] = useState("");
  const [receptionTime, setReceptionTime] = useState("");
  const [venueName, setVenueName] = useState("");
  const [venueAddress, setVenueAddress] = useState("");

  // Countdown otomatis berdasarkan tanggal pernikahan
  const daysRemaining = getDaysRemaining(weddingDate);

  const [taskCategories, setTaskCategories] = useState<string[]>([
    ...TASK_CATEGORIES,
  ]);

  const [tasks, setTasks] = useState<TaskItem[]>(initialTasks);
  const [budgets, setBudgets] = useState<BudgetItem[]>(initialBudgets);

  const [payments, setPayments] =
    useState<PaymentTransaction[]>(initialPayments);
  const [savingsDeposits, setSavingsDeposits] = useState<SavingsDeposit[]>(
    initialSavingsDeposits
  );

  const [seserahanCategories, setSeserahanCategories] = useState<string[]>([
    ...SESERAHAN_CATEGORIES,
  ]);

  const [seserahan, setSeserahan] =
    useState<SeserahanItem[]>(initialSeserahan);

  const [vendorCategories, setVendorCategories] = useState<string[]>([
    ...VENDOR_CATEGORIES,
  ]);

  const [vendors, setVendors] = useState<VendorItem[]>(initialVendors);
  const [guests, setGuests] = useState<GuestItem[]>(initialGuests);

  const [hydrated, setHydrated] = useState(false);

  const STORAGE_KEY = "wedding-planner-state-v1";

  // Memuat data dari localStorage
  useEffect(() => {
    let active = true;

    queueMicrotask(() => {
      if (!active) return;

      try {
        const raw = window.localStorage.getItem(STORAGE_KEY);

        if (raw) {
          const parsed = JSON.parse(raw);

          if (parsed.coupleName) {
            setCoupleName(parsed.coupleName);
          }

          if (typeof parsed.weddingDate === "string") {
            setWeddingDate(parsed.weddingDate);
          }

          if (typeof parsed.akadTime === "string") {
            setAkadTime(parsed.akadTime);
          }

          if (typeof parsed.receptionTime === "string") {
            setReceptionTime(parsed.receptionTime);
          }

          if (typeof parsed.venueName === "string") {
            setVenueName(parsed.venueName);
          }

          if (typeof parsed.venueAddress === "string") {
            setVenueAddress(parsed.venueAddress);
          }

          if (typeof parsed.targetBudget === "number") {
            setTargetBudget(parsed.targetBudget);
          }

          if (typeof parsed.collectedFund === "number") {
            setCollectedFund(parsed.collectedFund);
          }

          if (Array.isArray(parsed.taskCategories)) {
            setTaskCategories(parsed.taskCategories);
          }

          if (Array.isArray(parsed.tasks)) {
            const now = new Date().toISOString();

            setTasks(
              parsed.tasks.map((t: TaskItem) => ({
                ...t,
                status: t.status ?? (t.done ? "Selesai" : "Belum Dimulai"),
                done: t.status ? t.status === "Selesai" : Boolean(t.done),
                createdAt: t.createdAt ?? now,
                updatedAt: t.updatedAt ?? now,
              }))
            );
          }

          if (Array.isArray(parsed.budgets)) {
            setBudgets(
              parsed.budgets.filter(
                (b: BudgetItem) => !b.id.startsWith("bud-ven-")
              )
            );
          }

          if (Array.isArray(parsed.payments)) {
            setPayments(
              parsed.payments.map((p: PaymentTransaction) => ({
                ...p,
                sourceType:
                  p.sourceType ??
                  (p.seserahanItemId
                    ? "seserahan"
                    : p.maharItemId
                      ? "mahar"
                      : "other"),
                updatedAt: p.updatedAt ?? p.createdAt ?? new Date().toISOString(),
              }))
            );
          }

          if (Array.isArray(parsed.savingsDeposits)) {
            setSavingsDeposits(parsed.savingsDeposits);
          }

          if (Array.isArray(parsed.seserahanCategories)) {
            setSeserahanCategories(parsed.seserahanCategories);
          }

          if (Array.isArray(parsed.seserahan)) {
            setSeserahan(parsed.seserahan);
          }

          if (Array.isArray(parsed.vendorCategories)) {
            setVendorCategories(parsed.vendorCategories);
          }

          if (Array.isArray(parsed.vendors)) {
            setVendors(parsed.vendors);
          }

          if (Array.isArray(parsed.guests)) {
            setGuests(parsed.guests);
          }
        }
      } catch {
        // Storage bisa tidak tersedia pada mode private / browser tertentu.
      } finally {
        if (active) {
          setHydrated(true);
        }
      }
    });

    return () => {
      active = false;
    };
  }, []);

  // Menyimpan data ke localStorage
  useEffect(() => {
    if (!hydrated) return;

    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          coupleName,
          weddingDate,
          akadTime,
          receptionTime,
          venueName,
          venueAddress,
          targetBudget,
          collectedFund,
          taskCategories,
          tasks,
          budgets,
          payments,
          savingsDeposits,
          seserahanCategories,
          seserahan,
          vendorCategories,
          vendors,
          guests,
        })
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [
    hydrated,
    coupleName,
    weddingDate,
    akadTime,
    receptionTime,
    venueName,
    venueAddress,
    targetBudget,
    collectedFund,
    taskCategories,
    tasks,
    budgets,
    payments,
    savingsDeposits,
    seserahanCategories,
    seserahan,
    vendorCategories,
    vendors,
    guests,
  ]);

  const completedTasks = tasks.filter(
    (task) => task.status === "Selesai"
  ).length;

  const totalTasks = tasks.length;
  const remainingTasks = totalTasks - completedTasks;

  const progress =
    totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  const fundPct =
    targetBudget > 0
      ? Math.min(100, Math.round((collectedFund / targetBudget) * 100))
      : 0;

  const readinessScore = Math.round((progress + fundPct) / 2);
  const readinessStatus =
    readinessScore >= 80
      ? "Sangat Siap"
      : readinessScore >= 50
        ? "Sehat"
        : readinessScore >= 25
          ? "Berjalan"
          : "Tahap Awal";

  const planABudgetManual = useMemo(
    () =>
      budgets
        .filter((b) => b.plan === "Plan A" && !b.id.startsWith("bud-ven-"))
        .reduce((sum, b) => sum + b.amount, 0),
    [budgets]
  );

  const aktivitasBudgetTotal = useMemo(
    () =>
      tasks.reduce(
        (sum, t) =>
          sum +
          (typeof t.budgetEstimate === "number" && t.budgetEstimate > 0
            ? t.budgetEstimate
            : 0),
        0
      ),
    [tasks]
  );

  const vendorBudgetTotal = useMemo(
    () =>
      vendors.reduce(
        (sum, v) => sum + (v.inBudget && v.price > 0 ? v.price : 0),
        0
      ),
    [vendors]
  );

  const seserahanEstimateTotal = useMemo(
    () => seserahan.reduce((sum, item) => sum + item.estimate, 0),
    [seserahan]
  );

  const maharNominalTotal = useMemo(
    () =>
      extrasState.maharItems.reduce(
        (sum, item) => sum + getMaharEffectiveCost(item),
        0
      ),
    [extrasState.maharItems]
  );

  const honeymoonBudgetTotal = useMemo(
    () => getHoneymoonEffectiveCost(extrasState.honeymoon),
    [extrasState.honeymoon]
  );

  const allocatedBudget =
    planABudgetManual +
    aktivitasBudgetTotal +
    vendorBudgetTotal +
    seserahanEstimateTotal +
    maharNominalTotal +
    honeymoonBudgetTotal;

  const paidBudgetPlanA = useMemo(
    () =>
      budgets
        .filter((b) => b.plan === "Plan A" && b.paid)
        .reduce((sum, b) => sum + b.amount, 0),
    [budgets]
  );

  const totalPaymentsRealisasi = useMemo(
    () => payments.reduce((sum, p) => sum + p.amount, 0),
    [payments]
  );

  const paidAmount =
    totalPaymentsRealisasi > 0 ? totalPaymentsRealisasi : paidBudgetPlanA;
  const unpaidAllocated = Math.max(0, allocatedBudget - paidAmount);
  const budgetScaleBase = Math.max(targetBudget, allocatedBudget, paidAmount, 1);
  const paidBarPct = Math.min(
    100,
    Math.round((paidAmount / budgetScaleBase) * 100)
  );
  const allocatedUnpaidPct = Math.min(
    100 - paidBarPct,
    Math.round((unpaidAllocated / budgetScaleBase) * 100)
  );

  const scheduledCount = useMemo(
    () => tasks.filter((t) => Boolean(t.scheduledDate?.trim() && t.startTime?.trim())).length,
    [tasks]
  );

  const surveyVendorCount = useMemo(
    () => vendors.filter((v) => v.status === "Survey").length,
    [vendors]
  );

  const bookedVendorCount = useMemo(
    () => vendors.filter((v) => v.status === "Booked").length,
    [vendors]
  );

  const seserahanBoughtCount = useMemo(
    () => seserahan.filter((s) => s.bought).length,
    [seserahan]
  );

  const attendingGuestsCount = useMemo(
    () =>
      guests
        .filter((g) => g.rsvp === "Hadir")
        .reduce((sum, g) => sum + g.pax, 0),
    [guests]
  );

  const upcomingTasks = useMemo(() => {
    const getSortDate = (t: TaskItem) =>
      t.dueDate || t.scheduledDate || "9999-12-31";
    return [...tasks]
      .sort((a, b) => {
        if (a.status === "Selesai" && b.status !== "Selesai") return 1;
        if (a.status !== "Selesai" && b.status === "Selesai") return -1;
        return getSortDate(a).localeCompare(getSortDate(b));
      })
      .slice(0, 5);
  }, [tasks]);

  const coupleInitials = getCoupleInitials(coupleName);
  const venueLabel = [venueName, venueAddress].filter(Boolean).join(" — ");

  const notificationEvaluationInput = useMemo(
    () => ({
      weddingDate,
      venueName,
      daysRemaining,
      targetBudget,
      collectedFund,
      allocatedBudget,
      tasks,
      budgets,
      payments,
      vendors,
      guests,
      documents: extrasState.documents,
      honeymoon: extrasState.honeymoon,
    }),
    [
      allocatedBudget,
      budgets,
      collectedFund,
      daysRemaining,
      extrasState.documents,
      extrasState.honeymoon,
      guests,
      payments,
      targetBudget,
      tasks,
      vendors,
      venueName,
      weddingDate,
    ]
  );

  const {
    notifications,
    unreadCount,
    markAsRead: markNotificationAsRead,
    markAllAsRead: markAllNotificationsAsRead,
    deleteNotification,
    clearReadNotifications,
  } = useNotificationCenter(
    hydrated && extrasHydrated,
    notificationEvaluationInput
  );

  const handleNavigateFromNotification = (target: NotificationTarget) => {
    handleSelectMenu(target.menu, {
      anggaranTab: target.anggaranTab,
      navigationMode: "push",
    });

    if (target.menu === "aktivitas" && target.aktivitasCategory) {
      setAktivitasCategory(target.aktivitasCategory);
    }
    if (target.menu === "vendor" && target.vendorCategory) {
      setVendorCategory(target.vendorCategory);
    }
  };

  const handleSaveTaskBudget = (
    taskId: string,
    payload: {
      budgetEstimate: number;
      paidAmount: number;
      paymentStatus: ActivityPaymentStatus;
      budgetNotes?: string;
    }
  ) => {
    const now = new Date().toISOString();
    const todayStr = now.slice(0, 10);
    const targetTask = tasks.find((t) => t.id === taskId);

    setTasks((prev) =>
      prev.map((task) =>
        task.id === taskId
          ? {
            ...task,
            budgetItemId: undefined,
            budgetEstimate: payload.budgetEstimate,
            budgetNotes: payload.budgetNotes,
            paymentStatus: payload.paymentStatus,
            updatedAt: now,
          }
          : task
      )
    );

    if (!targetTask) return;

    const nextPaid = Math.max(0, Math.round(payload.paidAmount));
    setPayments((prev) => {
      const taskPayments = prev.filter((p) => p.activityId === taskId);
      const currentPaid = taskPayments.reduce((sum, p) => sum + p.amount, 0);

      if (nextPaid === currentPaid) {
        return prev;
      }

      if (nextPaid <= 0) {
        return prev.filter((p) => p.activityId !== taskId);
      }

      if (taskPayments.length === 0) {
        return [
          {
            id: `pay-act-${taskId}-${Date.now()}`,
            sourceType: "activity",
            category: targetTask.category || "Aktivitas",
            activityId: taskId,
            title: targetTask.title,
            amount: nextPaid,
            date: todayStr,
            method: "Transfer Bank",
            notes: payload.budgetNotes || "Pembayaran aktivitas",
            createdAt: now,
            updatedAt: now,
          },
          ...prev,
        ];
      }

      if (taskPayments.length === 1) {
        const onlyId = taskPayments[0].id;
        return prev.map((p) =>
          p.id === onlyId
            ? {
              ...p,
              title: targetTask.title,
              category: targetTask.category || p.category,
              amount: nextPaid,
              notes: payload.budgetNotes ?? p.notes,
              updatedAt: now,
            }
            : p
        );
      }

      if (nextPaid > currentPaid) {
        return [
          {
            id: `pay-act-${taskId}-${Date.now()}`,
            sourceType: "activity",
            category: targetTask.category || "Aktivitas",
            activityId: taskId,
            title: targetTask.title,
            amount: nextPaid - currentPaid,
            date: todayStr,
            method: "Transfer Bank",
            notes: payload.budgetNotes || "Tambahan pembayaran aktivitas",
            createdAt: now,
            updatedAt: now,
          },
          ...prev,
        ];
      }

      const remainingPayments = prev.filter((p) => p.activityId !== taskId);
      return [
        {
          id: `pay-act-${taskId}-${Date.now()}`,
          sourceType: "activity",
          category: targetTask.category || "Aktivitas",
          activityId: taskId,
          title: targetTask.title,
          amount: nextPaid,
          date: todayStr,
          method: "Transfer Bank",
          notes: payload.budgetNotes || "Penyesuaian pembayaran aktivitas",
          createdAt: now,
          updatedAt: now,
        },
        ...remainingPayments,
      ];
    });
  };

  const handleDisconnectTaskBudget = (taskId: string) => {
    const now = new Date().toISOString();
    setTasks((prev) =>
      prev.map((task) =>
        task.id === taskId
          ? {
            ...task,
            budgetItemId: undefined,
            budgetEstimate: undefined,
            budgetNotes: undefined,
            paymentStatus: undefined,
            updatedAt: now,
          }
          : task
      )
    );
    setPayments((prev) => prev.filter((p) => p.activityId !== taskId));
  };

  const handleResetDemo = () => {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }

    setCoupleName("Adam & Hawa");
    setWeddingDate("");
    setAkadTime("");
    setReceptionTime("");
    setVenueName("");
    setVenueAddress("");

    setTargetBudget(100000000);
    setCollectedFund(60000000);

    setTaskCategories([...TASK_CATEGORIES]);
    setTasks(initialTasks);
    setBudgets(initialBudgets);
    setPayments(initialPayments);
    setSavingsDeposits(initialSavingsDeposits);

    setSeserahanCategories([...SESERAHAN_CATEGORIES]);
    setSeserahan(initialSeserahan);

    setVendorCategories([...VENDOR_CATEGORIES]);
    setVendors(initialVendors);
    setGuests(initialGuests);

    handleSelectMenu("beranda");
  };

  const handleAddSavingsDeposit = (
    amount: number,
    actor: Assignee,
    note?: string
  ) => {
    if (!Number.isFinite(amount) || amount <= 0) return;
    const now = new Date();
    const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;

    setCollectedFund((prev) => Math.max(0, prev + amount));
    setSavingsDeposits((prev) => [
      {
        id: `sav-${Date.now()}`,
        amount,
        actor,
        date: todayStr,
        note: note?.trim() || undefined,
        kind: "deposit",
        createdAt: now.toISOString(),
      },
      ...prev,
    ]);
  };

  const handleSetCollectedFundManual = (nextAmount: number) => {
    const safeNext = Math.max(0, Math.round(nextAmount));
    const delta = safeNext - collectedFund;
    setCollectedFund(safeNext);

    if (delta !== 0) {
      const now = new Date();
      const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
      setSavingsDeposits((prev) => [
        {
          id: `sav-${Date.now()}`,
          amount: delta,
          actor: "Penyesuaian",
          date: todayStr,
          note: "Penyesuaian saldo manual",
          kind: "adjustment",
          createdAt: now.toISOString(),
        },
        ...prev,
      ]);
    }
  };

  const handleDeleteSavingsDeposit = (id: string) => {
    const target = savingsDeposits.find((item) => item.id === id);
    if (!target) return;

    setSavingsDeposits((prev) => prev.filter((item) => item.id !== id));
    setCollectedFund((prev) => Math.max(0, prev - target.amount));
  };

  const handleChangeTaskStatus = (
    id: string,
    status: ActivityStatus
  ) => {
    const now = new Date().toISOString();

    setTasks((prev) =>
      prev.map((task) =>
        task.id === id
          ? {
            ...task,
            status,
            done: status === "Selesai",
            completedAt: status === "Selesai" ? now : undefined,
            updatedAt: now,
          }
          : task
      )
    );
  };

  const handleScheduleTask = (
    taskId: string,
    payload: {
      assignee: Assignee;
      scheduledDate: string;
      startTime: string;
      endTime?: string;
      location?: string;
      notes?: string;
    }
  ) => {
    const now = new Date().toISOString();

    setTasks((prev) =>
      prev.map((task) =>
        task.id === taskId
          ? {
            ...task,
            assignee: payload.assignee,
            scheduledDate: payload.scheduledDate,
            startTime: payload.startTime,
            endTime: payload.endTime,
            location: payload.location,
            notes: payload.notes,
            updatedAt: now,
          }
          : task
      )
    );
  };

  const handleClearTaskSchedule = (taskId: string) => {
    const now = new Date().toISOString();

    setTasks((prev) =>
      prev.map((task) =>
        task.id === taskId
          ? {
            ...task,
            scheduledDate: undefined,
            startTime: undefined,
            endTime: undefined,
            location: undefined,
            notes: undefined,
            updatedAt: now,
          }
          : task
      )
    );
  };

  const handleToggleVendorBudget = (vendorId: string) => {
    const targetVendor = vendors.find((v) => v.id === vendorId);
    if (!targetVendor) return;

    const nextInBudget = !targetVendor.inBudget;

    setVendors((prev) =>
      prev.map((v) =>
        v.id === vendorId ? { ...v, inBudget: nextInBudget } : v
      )
    );

    setBudgets((prev) =>
      prev.filter((b) => b.id !== `bud-ven-${vendorId}`)
    );
  };

  const headerInfo =
    activeMenu === "beranda"
      ? {
        title: `Halo, ${coupleName}`,
        subtitle:
          "Berikut adalah ringkasan persiapan pernikahan Anda hari ini.",
      }
      : activeMenu === "jadwal"
        ? {
          title: PAGE_TITLES.jadwal.title,
          subtitle: `${daysRemaining} hari lagi menuju pernikahanmu • Kelola jadwal persiapan pernikahan Anda`,
        }
        : PAGE_TITLES[activeMenu];

  return (
    <main className="min-h-screen w-full min-w-0 overflow-x-clip bg-background text-foreground md:flex">
      <Sidebar
        activeMenu={activeMenu}
        onSelectMenu={(key) => handleSelectMenu(key, { navigationMode: "root" })}
        onResetDemo={handleResetDemo}
      />

      <section
        className={`w-full min-w-0 flex-1 pb-dock-safe md:pb-6 ${activeMenu === "beranda" ||
            activeMenu === "menu" ||
            activeMenu === "jadwal"
            ? "mx-auto max-w-[430px] px-[18px] pt-3 md:max-w-4xl md:px-8 md:pt-6 lg:px-9"
            : "px-4 pt-4 sm:px-5 sm:pt-6 lg:px-8 xl:px-9"
          }`}
      >
        {/* Top Bar Beranda (gaya Stitch) atau Header Halaman Lain */}
        {activeMenu === "beranda" ? (
          <header className="mb-[18px] flex items-center justify-between gap-3">
            <motion.button
              type="button"
              onClick={() => setIsWeddingInfoOpen((prev) => !prev)}
              aria-expanded={isWeddingInfoOpen}
              aria-label={`Info pernikahan ${coupleName}`}
              title={`Info pernikahan ${coupleName}`}
              whileTap={{ scale: 0.95 }}
              transition={MOTION_TRANSITIONS.micro}
              className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-accent-gold bg-accent-gold-soft font-serif text-[15px] font-semibold italic leading-none text-[#5C4212] transition hover:brightness-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-sage dark:text-[#F4E9D0]"
            >
              {coupleInitials}
            </motion.button>

            <NotificationCenter
              notifications={notifications}
              unreadCount={unreadCount}
              onMarkAsRead={markNotificationAsRead}
              onMarkAllAsRead={() => {
                markAllNotificationsAsRead();
                showToast("Semua notifikasi ditandai dibaca");
              }}
              onDeleteNotification={(id) => {
                deleteNotification(id);
                showToast("Notifikasi dihapus");
              }}
              onClearReadNotifications={() => {
                clearReadNotifications();
                showToast("Riwayat notifikasi dibaca dihapus");
              }}
              onNavigateTarget={handleNavigateFromNotification}
            />
          </header>
        ) : activeMenu !== "menu" && activeMenu !== "jadwal" ? (
          <header className="mb-6 flex flex-row items-center gap-3 sm:mb-7">
            <BackButton
              onClick={handleBackNavigation}
              label={backTargetInfo.label}
            />
            <div className="min-w-0 flex-1">
              <h1 className="max-w-full break-words font-serif text-2xl font-normal tracking-tight text-foreground sm:text-3xl [overflow-wrap:anywhere]">
                {headerInfo.title}
              </h1>

              <p className="mt-1.5 max-w-full break-words text-sm text-secondary-foreground [overflow-wrap:anywhere]">
                {headerInfo.subtitle}
              </p>
            </div>
          </header>
        ) : null}

        {/* Informasi Pernikahan - Hide / Show */}
        <AnimatedCollapse isOpen={activeMenu === "beranda" && isWeddingInfoOpen}>
          <section className="mb-[18px] rounded-2xl border border-border bg-surface p-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              {/* Ikon Pasangan */}
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-surface-muted">
                <HeartIcon className="h-7 w-7 text-accent-sage" />
              </div>

              {/* Detail Pernikahan */}
              <div className="min-w-0 flex-1">
                <div className="mb-2 flex items-center justify-between gap-2">
                  <h3 className="text-sm font-semibold text-foreground">
                    {coupleName}
                  </h3>
                  <button
                    type="button"
                    onClick={() => handleSelectMenu("pengaturan")}
                    className="text-xs font-medium text-primary transition hover:opacity-80"
                  >
                    Ubah info
                  </button>
                </div>

                <div className="space-y-1.5 text-xs text-secondary-foreground">
                  <p className="flex items-center gap-2">
                    <CalendarDays className="h-4 w-4 shrink-0 text-accent-sage" />
                    <span>
                      Tanggal Pernikahan:{" "}
                      {weddingDate
                        ? new Date(`${weddingDate}T00:00:00`).toLocaleDateString(
                          "id-ID",
                          {
                            day: "numeric",
                            month: "long",
                            year: "numeric",
                          }
                        )
                        : "Belum diatur"}
                    </span>
                  </p>

                  <p className="flex items-center gap-2">
                    <Clock className="h-4 w-4 shrink-0 text-accent-sage" />
                    <span>
                      Akad &amp; Resepsi:{" "}
                      {akadTime || receptionTime
                        ? [
                          akadTime ? `Akad ${akadTime} WIB` : null,
                          receptionTime
                            ? `Resepsi ${receptionTime} WIB`
                            : null,
                        ]
                          .filter(Boolean)
                          .join(" • ")
                        : "Belum diatur"}
                    </span>
                  </p>

                  <p className="flex items-center gap-2">
                    <MapPin className="h-4 w-4 shrink-0 text-accent-sage" />
                    <span>
                      Lokasi:{" "}
                      {venueLabel || "Belum diatur"}
                    </span>
                  </p>
                </div>
              </div>
            </div>
          </section>
        </AnimatedCollapse>

        {/* Active Submenu Content */}
        <PageTransition viewKey={activeMenu}>
          {activeMenu === "beranda" && (
            <div className="flex flex-col gap-[18px]">
              {/* Couple Hero & Countdown */}
              <CountdownCard
                totalDays={daysRemaining}
                coupleName={coupleName}
                weddingDate={weddingDate}
                venueLabel={venueLabel}
                hydrated={hydrated}
              />

              <div className="grid min-w-0 grid-cols-1 gap-[18px] md:grid-cols-2">
                {/* Kesiapan Pernikahan Card */}
                <motion.section
                  initial={
                    hydrated && !prefersReducedMotion
                      ? { opacity: 0, y: 8 }
                      : false
                  }
                  animate={{ opacity: 1, y: 0 }}
                  transition={
                    prefersReducedMotion
                      ? { duration: 0 }
                      : MOTION_TRANSITIONS.page
                  }
                  aria-label="Kesiapan pernikahan"
                  className="order-1 flex w-full min-w-0 flex-col justify-between gap-3 rounded-2xl border border-border bg-surface p-4 transition-colors hover:border-accent-sage/50"
                >
                  <header className="flex items-center justify-between gap-3">
                    <h2 className="font-serif text-[19px] font-medium leading-[24px] text-foreground">
                      Kesiapan pernikahan
                    </h2>
                    <motion.button
                      type="button"
                      onClick={() => handleSelectMenu("aktivitas")}
                      whileTap={{ scale: 0.96 }}
                      transition={MOTION_TRANSITIONS.micro}
                      className="text-[13px] font-medium text-primary transition hover:opacity-80"
                    >
                      Lihat detail
                    </motion.button>
                  </header>

                  <div className="flex items-baseline gap-1">
                    <span className="font-serif text-[30px] font-normal leading-[34px] tracking-[-0.3px] text-status-ok tabular-nums-wedding">
                      {hydrated ? (
                        <AnimatedNumber
                          value={readinessScore}
                          formatter={(v) => String(Math.round(v))}
                        />
                      ) : (
                        "0"
                      )}
                    </span>
                    <span className="text-[13px] text-secondary-foreground">
                      /100
                    </span>
                    <StatusPill
                      tone={
                        readinessScore >= 50
                          ? "ok"
                          : readinessScore >= 25
                            ? "warning"
                            : "muted"
                      }
                      className="ml-auto"
                    >
                      {readinessStatus}
                    </StatusPill>
                  </div>

                  <div className="flex flex-col gap-1.5 border-t border-border pt-2.5">
                    <div className="flex items-center justify-between gap-2 text-[13px] leading-[19px]">
                      <span className="text-foreground">Checklist</span>
                      <span className="text-secondary-foreground tabular-nums-wedding">
                        {hydrated ? (
                          <>
                            <AnimatedNumber
                              value={completedTasks}
                              formatter={(v) => String(Math.round(v))}
                            />{" "}
                            dari{" "}
                            <AnimatedNumber
                              value={totalTasks}
                              formatter={(v) => String(Math.round(v))}
                            />{" "}
                            (<AnimatedPercentage value={progress} />)
                          </>
                        ) : (
                          "0 dari 0 (0%)"
                        )}
                      </span>
                    </div>
                    {hydrated ? (
                      <ProgressTrack
                        value={progress}
                        variant="solid"
                        size="sm"
                        className="!bg-border"
                      />
                    ) : (
                      <div
                        className="h-1.5 overflow-hidden rounded-full !bg-border bg-surface-muted"
                        aria-hidden="true"
                      />
                    )}
                  </div>

                  <div className="flex flex-col gap-1.5 border-t border-border pt-2.5">
                    <div className="flex items-center justify-between gap-2 text-[13px] leading-[19px]">
                      <span className="text-foreground">Tabungan</span>
                      <span className="text-secondary-foreground tabular-nums-wedding">
                        {hydrated ? (
                          <>
                            <AnimatedNumber
                              value={collectedFund}
                              formatter={formatCompactRupiah}
                            />{" "}
                            dari{" "}
                            <AnimatedNumber
                              value={targetBudget}
                              formatter={formatCompactRupiah}
                            />
                          </>
                        ) : (
                          `${formatCompactRupiah(0)} dari ${formatCompactRupiah(0)}`
                        )}
                      </span>
                    </div>
                    {hydrated ? (
                      <ProgressTrack
                        value={fundPct}
                        variant="solid"
                        size="sm"
                        className="!bg-border"
                        barClassName="!bg-accent-gold"
                      />
                    ) : (
                      <div
                        className="h-1.5 overflow-hidden rounded-full !bg-border bg-surface-muted"
                        aria-hidden="true"
                      />
                    )}
                  </div>
                </motion.section>

                {/* Akses Cepat Grid */}
                <section
                  className="order-2 flex min-w-0 flex-col gap-3 md:order-3 md:col-span-2"
                  aria-label="Akses cepat"
                >
                  <h2 className="font-serif text-[19px] font-medium leading-[24px] text-foreground">
                    Akses cepat
                  </h2>

                  <div className="grid grid-cols-4 gap-x-1 gap-y-3 lg:grid-cols-8">
                    {(
                      [
                        {
                          label: "Aktivitas",
                          onClick: () => handleSelectMenu("aktivitas"),
                          circleClass:
                            "bg-status-ok-soft text-foreground dark:text-foreground",
                          icon: <ChecklistIcon className="h-5 w-5" />,
                        },
                        {
                          label: "Jadwal",
                          onClick: () => handleSelectMenu("jadwal"),
                          circleClass:
                            "bg-accent-gold-soft text-[#5C4212] dark:text-[#F4E9D0]",
                          icon: <CalendarIcon className="h-5 w-5" />,
                        },
                        {
                          label: "Anggaran",
                          onClick: () => handleSelectMenu("anggaran"),
                          circleClass:
                            "bg-accent-rose-soft text-[#5E2B20] dark:text-[#F3E1DB]",
                          icon: <WalletIcon className="h-5 w-5" />,
                        },
                        {
                          label: "Seserahan",
                          onClick: () => handleSelectMenu("seserahan"),
                          circleClass:
                            "bg-status-ok-soft text-foreground dark:text-foreground",
                          icon: <GiftIcon className="h-5 w-5" />,
                        },
                        {
                          label: "Vendor",
                          onClick: () => handleSelectMenu("vendor"),
                          circleClass:
                            "bg-accent-gold-soft text-[#5C4212] dark:text-[#F4E9D0]",
                          icon: <Store className="h-5 w-5" strokeWidth={1.8} />,
                        },
                        {
                          label: "Tamu",
                          onClick: () => handleSelectMenu("tamu"),
                          circleClass:
                            "bg-accent-rose-soft text-[#5E2B20] dark:text-[#F3E1DB]",
                          icon: <Mail className="h-5 w-5" strokeWidth={1.8} />,
                        },
                        {
                          label: "Mahar",
                          ariaLabel: "Mas Kawin & Mahar",
                          onClick: () => handleSelectMenu("mahar"),
                          circleClass:
                            "bg-status-ok-soft text-foreground dark:text-foreground",
                          icon: <Gem className="h-5 w-5" strokeWidth={1.8} />,
                        },
                        {
                          label: "Lainnya",
                          onClick: () => handleSelectMenu("menu"),
                          badge: "Baru",
                          circleClass:
                            "bg-accent-gold-soft text-[#5C4212] dark:text-[#F4E9D0]",
                          icon: (
                            <LayoutGrid className="h-5 w-5" strokeWidth={1.8} />
                          ),
                        },
                      ] as {
                        label: string;
                        ariaLabel?: string;
                        onClick: () => void;
                        circleClass: string;
                        icon: React.ReactNode;
                        badge?: string;
                      }[]
                    ).map((shortcut) => (
                      <motion.button
                        key={shortcut.label}
                        type="button"
                        onClick={shortcut.onClick}
                        aria-label={shortcut.ariaLabel ?? shortcut.label}
                        title={shortcut.ariaLabel ?? shortcut.label}
                        whileTap={{ scale: 0.95 }}
                        transition={MOTION_TRANSITIONS.micro}
                        className="group relative flex min-w-0 flex-col items-center gap-1.5 rounded-2xl py-1 text-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-sage"
                      >
                        {shortcut.badge && (
                          <span className="absolute right-1.5 top-0 rounded-full bg-primary px-1.5 py-0.5 text-[10px] font-semibold leading-none text-primary-foreground">
                            {shortcut.badge}
                          </span>
                        )}

                        <span
                          className={`grid h-12 w-12 shrink-0 place-items-center rounded-full border border-border transition-transform duration-150 group-active:scale-95 ${shortcut.circleClass}`}
                        >
                          {shortcut.icon}
                        </span>

                        <span className="block w-full truncate text-[11.5px] font-semibold leading-[14px] tracking-[0.1px] text-foreground">
                          {shortcut.label}
                        </span>
                      </motion.button>
                    ))}
                  </div>
                </section>

                {/* Budget Summary Card */}
                <motion.section
                  initial={
                    hydrated && !prefersReducedMotion
                      ? { opacity: 0, y: 8 }
                      : false
                  }
                  animate={{ opacity: 1, y: 0 }}
                  transition={
                    prefersReducedMotion
                      ? { duration: 0 }
                      : MOTION_TRANSITIONS.page
                  }
                  aria-label="Ringkasan budget"
                  className="order-3 flex w-full min-w-0 flex-col justify-between gap-3 rounded-2xl border border-border bg-surface p-4 transition-colors hover:border-accent-sage/50 md:order-2"
                >
                  <div className="grid grid-cols-2 items-center gap-4">
                    <div className="flex min-w-0 flex-col gap-0.5">
                      <span className="text-[13px] leading-[19px] text-secondary-foreground">
                        Dialokasikan
                      </span>
                      <span className="font-serif text-[22px] font-normal leading-[26px] tracking-[-0.1px] text-foreground tabular-nums-wedding">
                        {hydrated ? (
                          <AnimatedNumber
                            value={allocatedBudget}
                            formatter={formatCompactRupiah}
                          />
                        ) : (
                          formatCompactRupiah(0)
                        )}
                      </span>
                      <span className="text-[13px] leading-[19px] text-secondary-foreground tabular-nums-wedding">
                        dari{" "}
                        {hydrated ? (
                          <AnimatedNumber
                            value={targetBudget}
                            formatter={formatCompactRupiah}
                          />
                        ) : (
                          formatCompactRupiah(0)
                        )}
                      </span>
                    </div>

                    <div className="flex min-w-0 flex-col gap-0.5 border-l border-border pl-4">
                      <span className="text-[13px] leading-[19px] text-secondary-foreground">
                        Sudah dibayar
                      </span>
                      <span className="font-serif text-[22px] font-normal leading-[26px] tracking-[-0.1px] text-foreground tabular-nums-wedding">
                        {hydrated ? (
                          <AnimatedNumber
                            value={paidAmount}
                            formatter={formatCompactRupiah}
                          />
                        ) : (
                          formatCompactRupiah(0)
                        )}
                      </span>
                      <span className="text-[13px] leading-[19px] text-secondary-foreground tabular-nums-wedding">
                        sisa{" "}
                        {hydrated ? (
                          <AnimatedNumber
                            value={unpaidAllocated}
                            formatter={formatCompactRupiah}
                          />
                        ) : (
                          formatCompactRupiah(0)
                        )}
                      </span>
                    </div>
                  </div>

                  {hydrated ? (
                    <div
                      className="relative h-1.5 overflow-hidden rounded-full bg-border"
                      aria-hidden="true"
                    >
                      <motion.div
                        initial={
                          prefersReducedMotion ? false : { scaleX: 0 }
                        }
                        whileInView={{ scaleX: 1 }}
                        viewport={{ once: true, amount: "some" }}
                        transition={
                          prefersReducedMotion
                            ? { duration: 0 }
                            : MOTION_TRANSITIONS.progress
                        }
                        style={{
                          width: `${paidBarPct + allocatedUnpaidPct}%`,
                          transformOrigin: "left",
                        }}
                        className="absolute inset-y-0 left-0 bg-accent-gold-soft"
                      />
                      <motion.div
                        initial={
                          prefersReducedMotion ? false : { scaleX: 0 }
                        }
                        whileInView={{ scaleX: 1 }}
                        viewport={{ once: true, amount: "some" }}
                        transition={
                          prefersReducedMotion
                            ? { duration: 0 }
                            : MOTION_TRANSITIONS.progress
                        }
                        style={{
                          width: `${paidBarPct}%`,
                          transformOrigin: "left",
                        }}
                        className="absolute inset-y-0 left-0 bg-accent-gold"
                      />
                    </div>
                  ) : (
                    <div
                      className="flex h-1.5 overflow-hidden rounded-full bg-border"
                      aria-hidden="true"
                    />
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-4 text-[13px] leading-[19px] text-secondary-foreground">
                      <span className="inline-flex items-center gap-1.5">
                        <span className="h-2 w-2 rounded-full bg-accent-gold" />
                        Terbayar
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <span className="h-2 w-2 rounded-full border border-accent-gold bg-accent-gold-soft" />
                        Belum dibayar
                      </span>
                    </div>

                    <motion.button
                      type="button"
                      onClick={() => handleSelectMenu("anggaran")}
                      whileTap={{ scale: 0.96 }}
                      transition={MOTION_TRANSITIONS.micro}
                      className="text-[13px] font-medium text-primary transition hover:opacity-80"
                    >
                      Kelola
                    </motion.button>
                  </div>
                </motion.section>
              </div>

              {/* Tugas Terdekat List */}
              <section className="flex flex-col gap-2" aria-label="Tugas terdekat">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-serif text-[19px] font-medium leading-[24px] text-foreground">
                    Tugas terdekat
                    {hydrated && remainingTasks > 0 && (
                      <span className="ml-2 font-sans text-xs font-medium text-secondary-foreground tabular-nums-wedding">
                        (<AnimatedNumber value={remainingTasks} formatter={(v) => String(Math.round(v))} />{" "}
                        tersisa)
                      </span>
                    )}
                  </h2>
                  <motion.button
                    type="button"
                    onClick={() => handleSelectMenu("aktivitas")}
                    whileTap={{ scale: 0.96 }}
                    transition={MOTION_TRANSITIONS.micro}
                    className="text-[13px] font-medium text-primary transition hover:opacity-80"
                  >
                    Semua tugas
                  </motion.button>
                </div>

                <ul className="divide-y divide-border border-y border-border">
                  {upcomingTasks.map((task) => {
                    const isDone = task.status === "Selesai";
                    const dateRef = task.dueDate || task.scheduledDate;
                    const formattedTaskDate = dateRef
                      ? new Date(`${dateRef}T00:00:00`).toLocaleDateString(
                        "id-ID",
                        { day: "numeric", month: "short" }
                      )
                      : null;

                    return (
                      <li key={task.id}>
                        <motion.button
                          type="button"
                          onClick={() =>
                            handleChangeTaskStatus(
                              task.id,
                              isDone ? "Belum Dimulai" : "Selesai"
                            )
                          }
                          aria-pressed={isDone}
                          whileTap={{ scale: 0.985 }}
                          transition={MOTION_TRANSITIONS.micro}
                          className="flex w-full items-center gap-3 py-3 text-left transition-colors hover:bg-surface-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-sage"
                        >
                          <motion.span
                            animate={{ scale: isDone ? 1 : 0.96 }}
                            transition={MOTION_TRANSITIONS.micro}
                            className={`grid h-6 w-6 shrink-0 place-items-center rounded-full border transition-colors ${isDone
                                ? "border-primary bg-primary text-primary-foreground"
                                : "border-muted-foreground text-transparent"
                              }`}
                            aria-hidden="true"
                          >
                            <Check className="h-3.5 w-3.5 stroke-[2.5]" />
                          </motion.span>

                          <span className="min-w-0 flex-1">
                            <span
                              className={`block truncate text-[15px] leading-[22px] transition-colors ${isDone
                                  ? "font-normal text-secondary-foreground line-through"
                                  : "font-semibold text-foreground"
                                }`}
                            >
                              {task.title}
                            </span>
                            <span className="block text-[13px] leading-[19px] text-secondary-foreground">
                              {isDone
                                ? "Selesai"
                                : formattedTaskDate
                                  ? `Jatuh tempo ${formattedTaskDate}`
                                  : task.category}
                            </span>
                          </span>

                          <StatusPill tone={isDone ? "ok" : "muted"}>
                            {task.assignee}
                          </StatusPill>
                        </motion.button>
                      </li>
                    );
                  })}
                </ul>
              </section>
            </div>
          )}

          {activeMenu === "menu" && (
            <MenuDashboardView
              coupleName={coupleName}
              coupleInitials={coupleInitials}
              weddingDate={weddingDate}
              akadTime={akadTime}
              receptionTime={receptionTime}
              venueLabel={venueLabel}
              daysRemaining={daysRemaining}
              readinessScore={readinessScore}
              schedulesCount={scheduledCount}
              collectedFund={collectedFund}
              fundPct={fundPct}
              seserahanBoughtCount={seserahanBoughtCount}
              seserahanTotalCount={seserahan.length}
              surveyVendorCount={surveyVendorCount}
              bookedVendorCount={bookedVendorCount}
              attendingGuestsCount={attendingGuestsCount}
              completedTasks={completedTasks}
              totalTasks={totalTasks}
              hariHOpen={menuHariHOpen}
              onHariHOpenChange={setMenuHariHOpen}
              backLabel={backTargetInfo.label}
              onBack={handleBackNavigation}
              onBackToBeranda={() => handleSelectMenu("beranda")}
              onSelectMenu={handleSelectMenu}
              onShowToast={showToast}
            />
          )}

          {activeMenu === "aktivitas" && (
            <AktivitasView
              progressReplayKey={progressReplayKey}
              categories={taskCategories}
              tasks={tasks}
              budgets={budgets}
              payments={payments}
              onAddCategory={(name) =>
                setTaskCategories((prev) =>
                  prev.includes(name) ? prev : [...prev, name]
                )
              }
              onRenameCategory={(oldName, newName) => {
                setTaskCategories((prev) =>
                  prev.map((c) => (c === oldName ? newName : c))
                );

                setTasks((prev) =>
                  prev.map((t) =>
                    t.category === oldName ? { ...t, category: newName } : t
                  )
                );
              }}
              onDeleteCategory={(name) =>
                setTaskCategories((prev) => prev.filter((c) => c !== name))
              }
              onChangeStatus={handleChangeTaskStatus}
              onScheduleTask={handleScheduleTask}
              onSaveTaskBudget={handleSaveTaskBudget}
              onDisconnectTaskBudget={handleDisconnectTaskBudget}
              onGoToAnggaran={() => handleSelectMenu("anggaran")}
              onAddTask={(title, category, assignee, dueDate) => {
                const now = new Date().toISOString();

                setTasks((prev) => [
                  {
                    id: `task-${Date.now()}`,
                    title,
                    category,
                    assignee,
                    status: "Belum Dimulai",
                    done: false,
                    dueDate,
                    createdAt: now,
                    updatedAt: now,
                  },
                  ...prev,
                ]);
              }}
              onUpdateTask={(id, title, assignee, dueDate) => {
                const now = new Date().toISOString();

                setTasks((prev) =>
                  prev.map((t) =>
                    t.id === id
                      ? { ...t, title, assignee, dueDate, updatedAt: now }
                      : t
                  )
                );

                setPayments((prev) =>
                  prev.map((p) =>
                    p.activityId === id
                      ? { ...p, title, updatedAt: now }
                      : p
                  )
                );
              }}
              onDeleteTask={(id) =>
                setTasks((prev) => prev.filter((t) => t.id !== id))
              }
              selectedCategory={aktivitasCategory}
              onCategoryChange={setAktivitasCategory}
            />
          )}

          {activeMenu === "jadwal" && (
            <JadwalView
              coupleName={coupleName}
              weddingDate={weddingDate}
              progressReplayKey={progressReplayKey}
              taskCategories={taskCategories}
              tasks={tasks}
              onChangeStatus={handleChangeTaskStatus}
              onScheduleTask={handleScheduleTask}
              onClearSchedule={handleClearTaskSchedule}
              onAddScheduledAgenda={(payload) => {
                const now = new Date().toISOString();
                setTasks((prev) => [
                  {
                    id: `task-${Date.now()}`,
                    title: payload.title,
                    category: payload.category,
                    assignee: payload.assignee,
                    status: "Belum Dimulai",
                    done: false,
                    scheduledDate: payload.scheduledDate,
                    startTime: payload.startTime,
                    endTime: payload.endTime,
                    location: payload.location,
                    createdAt: now,
                    updatedAt: now,
                  },
                  ...prev,
                ]);
              }}
              onSelectMenu={handleSelectMenu}
              onShowToast={showToast}
              onBack={handleBackNavigation}
              backLabel={backTargetInfo.label}
            />
          )}

          {activeMenu === "anggaran" && (
            <AnggaranView
              activeSubTab={anggaranSubTab}
              onSubTabChange={setAnggaranSubTab}
              daysRemaining={daysRemaining}
              hasWeddingDate={Boolean(weddingDate)}
              savingsDeposits={savingsDeposits}
              onQuickDeposit={handleAddSavingsDeposit}
              onDeleteSavingsDeposit={handleDeleteSavingsDeposit}
              targetBudget={targetBudget}
              collectedFund={collectedFund}
              onUpdateTargetBudget={setTargetBudget}
              onUpdateCollectedFund={handleSetCollectedFundManual}
              budgets={budgets}
              seserahanItems={seserahan}
              maharItems={extrasState.maharItems}
              maharCategories={extrasState.maharCategories}
              honeymoon={extrasState.honeymoon}
              payments={payments}
              tasks={tasks}
              vendors={vendors}
              vendorCategories={vendorCategories}
              seserahanCategories={seserahanCategories}
              taskCategories={taskCategories}
              onAddBudget={(item) =>
                setBudgets((prev) => [
                  { id: `bud-${Date.now()}`, ...item },
                  ...prev,
                ])
              }
              onUpdateBudget={(id, updated) =>
                setBudgets((prev) =>
                  prev.map((b) => (b.id === id ? { id, ...updated } : b))
                )
              }
              onTogglePaid={(id) =>
                setBudgets((prev) =>
                  prev.map((b) =>
                    b.id === id ? { ...b, paid: !b.paid } : b
                  )
                )
              }
              onDeleteBudget={(id) => {
                setBudgets((prev) => prev.filter((b) => b.id !== id));

                if (id.startsWith("bud-ven-")) {
                  const vendorId = id.replace("bud-ven-", "");

                  setVendors((prev) =>
                    prev.map((v) =>
                      v.id === vendorId ? { ...v, inBudget: false } : v
                    )
                  );
                }
              }}
              onAddPayment={(tx) => {
                const now = new Date().toISOString();

                setPayments((prev) => [
                  {
                    id: `pay-${Date.now()}`,
                    createdAt: now,
                    updatedAt: now,
                    ...tx,
                  },
                  ...prev,
                ]);
              }}
              onUpdatePayment={(id, tx) => {
                const now = new Date().toISOString();

                setPayments((prev) =>
                  prev.map((p) =>
                    p.id === id ? { ...p, ...tx, updatedAt: now } : p
                  )
                );
              }}
              onDeletePayment={(id) =>
                setPayments((prev) => prev.filter((p) => p.id !== id))
              }
              onGoToAktivitas={() => handleSelectMenu("aktivitas")}
              onGoToVendor={() => handleSelectMenu("vendor")}
              onGoToSeserahan={() => handleSelectMenu("seserahan")}
              onGoToMahar={() => handleSelectMenu("mahar")}
              onGoToBulanMadu={() => handleSelectMenu("bulan-madu")}
            />
          )}

          {activeMenu === "seserahan" && (
            <SeserahanView
              categories={seserahanCategories}
              items={seserahan}
              payments={payments}
              onAddCategory={(name) =>
                setSeserahanCategories((prev) =>
                  prev.includes(name) ? prev : [...prev, name]
                )
              }
              onRenameCategory={(oldName, newName) => {
                setSeserahanCategories((prev) =>
                  prev.map((c) => (c === oldName ? newName : c))
                );

                setSeserahan((prev) =>
                  prev.map((item) =>
                    item.category === oldName
                      ? { ...item, category: newName }
                      : item
                  )
                );
              }}
              onDeleteCategory={(name) =>
                setSeserahanCategories((prev) => prev.filter((c) => c !== name))
              }
              onChangeStatus={(id, status) =>
                setSeserahan((prev) =>
                  prev.map((s) =>
                    s.id === id
                      ? {
                        ...s,
                        status,
                        bought:
                          status === "Sudah Dibeli" ||
                          status === "Sudah Dikemas" ||
                          status === "Siap Diserahkan",
                      }
                      : s
                  )
                )
              }
              onAddItem={(item) =>
                setSeserahan((prev) => [
                  {
                    id: `ses-${Date.now()}`,
                    ...item,
                  },
                  ...prev,
                ])
              }
              onUpdateItem={(id, updated) =>
                setSeserahan((prev) =>
                  prev.map((s) => (s.id === id ? { id, ...updated } : s))
                )
              }
              onDeleteItem={(id) =>
                setSeserahan((prev) => prev.filter((s) => s.id !== id))
              }
              selectedCategory={seserahanCategory}
              onCategoryChange={setSeserahanCategory}
              isDetailOpen={seserahanDetailOpen}
              onDetailOpenChange={setSeserahanDetailOpen}
            />
          )}

          {activeMenu === "vendor" && (
            <VendorView
              categories={vendorCategories}
              vendors={vendors}
              onAddCategory={(name) =>
                setVendorCategories((prev) =>
                  prev.includes(name) ? prev : [...prev, name]
                )
              }
              onRenameCategory={(oldName, newName) => {
                setVendorCategories((prev) =>
                  prev.map((c) => (c === oldName ? newName : c))
                );

                setVendors((prev) =>
                  prev.map((v) =>
                    v.category === oldName ? { ...v, category: newName } : v
                  )
                );
              }}
              onDeleteCategory={(name) =>
                setVendorCategories((prev) => prev.filter((c) => c !== name))
              }
              onAddVendor={(vendor) => {
                const newId = `ven-${Date.now()}`;

                setVendors((prev) => [{ id: newId, ...vendor }, ...prev]);
              }}
              onUpdateVendor={(id, updated) => {
                setVendors((prev) =>
                  prev.map((v) => (v.id === id ? { id, ...updated } : v))
                );

                setBudgets((prev) =>
                  prev.filter((b) => b.id !== `bud-ven-${id}`)
                );
              }}
              onChangeStatus={(id, status) =>
                setVendors((prev) =>
                  prev.map((v) => (v.id === id ? { ...v, status } : v))
                )
              }
              onToggleBudget={handleToggleVendorBudget}
              onToggleFavorite={(id) =>
                setVendors((prev) =>
                  prev.map((v) =>
                    v.id === id ? { ...v, favorite: !v.favorite } : v
                  )
                )
              }
              onDeleteVendor={(id) => {
                setVendors((prev) => prev.filter((v) => v.id !== id));

                setBudgets((prev) =>
                  prev.filter((b) => b.id !== `bud-ven-${id}`)
                );
              }}
              selectedCategory={vendorCategory}
              onCategoryChange={setVendorCategory}
              isDetailOpen={vendorDetailOpen}
              onDetailOpenChange={setVendorDetailOpen}
            />
          )}

          {activeMenu === "tamu" && (
            <TamuView
              guests={guests}
              onAddGuest={(guest) =>
                setGuests((prev) => [
                  { id: `gst-${Date.now()}`, ...guest },
                  ...prev,
                ])
              }
              onCycleRsvp={(id) =>
                setGuests((prev) =>
                  prev.map((g) => {
                    if (g.id !== id) return g;

                    const next =
                      g.rsvp === "Menunggu"
                        ? "Hadir"
                        : g.rsvp === "Hadir"
                          ? "Berhalangan"
                          : "Menunggu";

                    return { ...g, rsvp: next };
                  })
                )
              }
              onDeleteGuest={(id) =>
                setGuests((prev) => prev.filter((g) => g.id !== id))
              }
            />
          )}

          {activeMenu === "pengaturan" && (
            <PengaturanView
              weddingDate={weddingDate}
              akadTime={akadTime}
              receptionTime={receptionTime}
              venueName={venueName}
              venueAddress={venueAddress}
              coupleName={coupleName}
              targetBudget={targetBudget}
              collectedFund={collectedFund}
              onSaveSettings={(
                name,
                budget,
                fund,
                date,
                akad,
                reception,
                venue,
                address
              ) => {
                setCoupleName(name);
                setTargetBudget(budget);
                setCollectedFund(fund);

                setWeddingDate(date);
                setAkadTime(akad);
                setReceptionTime(reception);
                setVenueName(venue);
                setVenueAddress(address);
              }}
              onResetDemo={handleResetDemo}
            />
          )}

          {activeMenu === "mahar" && (
            <MaharView
              categories={extrasState.maharCategories}
              items={extrasState.maharItems}
              payments={payments}
              hydrated={extrasHydrated}
              storageError={extrasStorageError}
              onDismissStorageError={clearExtrasStorageError}
              selectedCategory={maharCategory}
              onSelectCategory={setMaharCategory}
              selectedItemId={selectedMaharId}
              onSelectItem={setSelectedMaharId}
              isAddOpen={maharAddOpen}
              onAddOpenChange={setMaharAddOpen}
              onGoToAnggaran={(tab) =>
                handleSelectMenu("anggaran", { anggaranTab: tab ?? "budgeting" })
              }
              onAddCategory={(name) => {
                const trimmed = name.trim();
                if (!trimmed) return;
                setExtrasState((prev) => ({
                  ...prev,
                  maharCategories: prev.maharCategories.some(
                    (c) => c.toLowerCase() === trimmed.toLowerCase()
                  )
                    ? prev.maharCategories
                    : [...prev.maharCategories, trimmed],
                }));
              }}
              onRenameCategory={(oldName, newName) => {
                const trimmed = newName.trim();
                if (!trimmed || trimmed === oldName) return;
                const now = new Date().toISOString();
                if (maharCategory === oldName) {
                  setMaharCategory(trimmed);
                }
                setExtrasState((prev) => {
                  const hasConflict = prev.maharCategories.some(
                    (c) =>
                      c !== oldName &&
                      c.toLowerCase() === trimmed.toLowerCase()
                  );
                  const nextCategories = hasConflict
                    ? prev.maharCategories.filter((c) => c !== oldName)
                    : prev.maharCategories.map((c) =>
                        c === oldName ? trimmed : c
                      );
                  return {
                    ...prev,
                    maharCategories: nextCategories,
                    maharItems: prev.maharItems.map((m) =>
                      m.category === oldName
                        ? { ...m, category: trimmed, updatedAt: now }
                        : m
                    ),
                  };
                });
              }}
              onDeleteCategory={(name) => {
                const now = new Date().toISOString();
                if (maharCategory === name) {
                  setMaharCategory(null);
                }
                setExtrasState((prev) => {
                  const remaining = prev.maharCategories.filter(
                    (c) => c !== name
                  );
                  const hasItemsInCat = prev.maharItems.some(
                    (m) => m.category === name
                  );
                  const fallbackCategory =
                    remaining.find((c) => c === "Mahar Custom") ??
                    remaining[0] ??
                    "Mahar Custom";
                  const nextCategories =
                    remaining.length > 0 ? remaining : [fallbackCategory];

                  return {
                    ...prev,
                    maharCategories: nextCategories,
                    maharItems: hasItemsInCat
                      ? prev.maharItems.map((m) =>
                          m.category === name
                            ? { ...m, category: fallbackCategory, updatedAt: now }
                            : m
                        )
                      : prev.maharItems,
                  };
                });
              }}
              onAddPayment={(tx) => {
                const now = new Date().toISOString();
                setPayments((prev) => [
                  {
                    id: `pay-${Date.now()}`,
                    createdAt: now,
                    updatedAt: now,
                    ...tx,
                  },
                  ...prev,
                ]);
              }}
              onDeletePayment={(id) =>
                setPayments((prev) => prev.filter((p) => p.id !== id))
              }
              onAddItem={(item) => {
                const now = new Date().toISOString();
                setExtrasState((prev) => ({
                  ...prev,
                  maharItems: [
                    {
                      id: `mahar-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
                      createdAt: now,
                      updatedAt: now,
                      ...item,
                    },
                    ...prev.maharItems,
                  ],
                }));
              }}
              onUpdateItem={(id, updated) => {
                const now = new Date().toISOString();
                setExtrasState((prev) => ({
                  ...prev,
                  maharItems: prev.maharItems.map((m) =>
                    m.id === id ? { ...m, ...updated, updatedAt: now } : m
                  ),
                }));
                setPayments((prev) =>
                  prev.map((p) =>
                    p.maharItemId === id
                      ? { ...p, title: updated.name, updatedAt: now }
                      : p
                  )
                );
              }}
              onDeleteItem={(id) => {
                setExtrasState((prev) => ({
                  ...prev,
                  maharItems: prev.maharItems.filter((m) => m.id !== id),
                }));
                setPayments((prev) =>
                  prev.filter((p) => p.maharItemId !== id)
                );
              }}
              onChangeStatus={(id, status) => {
                const now = new Date().toISOString();
                setExtrasState((prev) => ({
                  ...prev,
                  maharItems: prev.maharItems.map((m) =>
                    m.id === id ? { ...m, status, updatedAt: now } : m
                  ),
                }));
              }}
              onUploadMedia={uploadMedia}
              onReadMedia={readMedia}
              onRemoveMedia={removeMedia}
              onShowToast={showToast}
            />
          )}

          {activeMenu === "moodboard" && (
            <MoodboardView
              items={extrasState.moodboardItems}
              hydrated={extrasHydrated}
              storageError={extrasStorageError}
              onDismissStorageError={clearExtrasStorageError}
              isAddOpen={moodboardAddOpen}
              onAddOpenChange={setMoodboardAddOpen}
              onAddItem={(item) => {
                const now = new Date().toISOString();
                setExtrasState((prev) => ({
                  ...prev,
                  moodboardItems: [
                    {
                      id: `mood-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
                      createdAt: now,
                      updatedAt: now,
                      ...item,
                    },
                    ...prev.moodboardItems,
                  ],
                }));
              }}
              onUpdateItem={(id, updated) => {
                const now = new Date().toISOString();
                setExtrasState((prev) => ({
                  ...prev,
                  moodboardItems: prev.moodboardItems.map((m) =>
                    m.id === id ? { ...m, ...updated, updatedAt: now } : m
                  ),
                }));
              }}
              onDeleteItem={(id) => {
                setExtrasState((prev) => ({
                  ...prev,
                  moodboardItems: prev.moodboardItems.filter((m) => m.id !== id),
                }));
              }}
              onToggleFavorite={(id) => {
                const now = new Date().toISOString();
                setExtrasState((prev) => ({
                  ...prev,
                  moodboardItems: prev.moodboardItems.map((m) =>
                    m.id === id
                      ? { ...m, favorite: !m.favorite, updatedAt: now }
                      : m
                  ),
                }));
              }}
              onUploadMedia={uploadMedia}
              onReadMedia={readMedia}
              onRemoveMedia={removeMedia}
              onShowToast={showToast}
            />
          )}

          {activeMenu === "catatan" && (
            <CatatanView
              notes={extrasState.notes}
              hydrated={extrasHydrated}
              storageError={extrasStorageError}
              onDismissStorageError={clearExtrasStorageError}
              selectedNoteId={selectedNoteId}
              onSelectNote={setSelectedNoteId}
              isAddOpen={catatanAddOpen}
              onAddOpenChange={setCatatanAddOpen}
              onAddNote={(note) => {
                const now = new Date().toISOString();
                setExtrasState((prev) => ({
                  ...prev,
                  notes: [
                    {
                      id: `note-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
                      createdAt: now,
                      updatedAt: now,
                      ...note,
                    },
                    ...prev.notes,
                  ],
                }));
              }}
              onUpdateNote={(id, patch) => {
                const now = new Date().toISOString();
                setExtrasState((prev) => ({
                  ...prev,
                  notes: prev.notes.map((n) =>
                    n.id === id ? { ...n, ...patch, updatedAt: now } : n
                  ),
                }));
              }}
              onDeleteNote={(id) => {
                setExtrasState((prev) => ({
                  ...prev,
                  notes: prev.notes.filter((n) => n.id !== id),
                }));
              }}
              onShowToast={showToast}
            />
          )}

          {activeMenu === "dokumen" && (
            <DokumenView
              documents={extrasState.documents}
              hydrated={extrasHydrated}
              storageError={extrasStorageError}
              onDismissStorageError={clearExtrasStorageError}
              isAddOpen={dokumenAddOpen}
              onAddOpenChange={setDokumenAddOpen}
              onAddDocument={(doc) => {
                const now = new Date().toISOString();
                setExtrasState((prev) => ({
                  ...prev,
                  documents: [
                    {
                      id: `doc-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
                      createdAt: now,
                      updatedAt: now,
                      ...doc,
                    },
                    ...prev.documents,
                  ],
                }));
              }}
              onUpdateDocument={(id, updated) => {
                const now = new Date().toISOString();
                setExtrasState((prev) => ({
                  ...prev,
                  documents: prev.documents.map((d) =>
                    d.id === id ? { ...d, ...updated, updatedAt: now } : d
                  ),
                }));
              }}
              onDeleteDocument={(id) => {
                setExtrasState((prev) => ({
                  ...prev,
                  documents: prev.documents.filter((d) => d.id !== id),
                }));
              }}
              onUploadMedia={uploadMedia}
              onReadMedia={readMedia}
              onRemoveMedia={removeMedia}
              onShowToast={showToast}
            />
          )}

          {activeMenu === "bulan-madu" && (
            <BulanMaduView
              honeymoon={extrasState.honeymoon}
              payments={payments}
              hydrated={extrasHydrated}
              storageError={extrasStorageError}
              onDismissStorageError={clearExtrasStorageError}
              isAddOpen={bulanMaduAddOpen}
              onAddOpenChange={setBulanMaduAddOpen}
              onUpdateHoneymoon={(updater) =>
                setExtrasState((prev) => ({
                  ...prev,
                  honeymoon: updater(prev.honeymoon),
                }))
              }
              onAddPayment={(tx) => {
                const now = new Date().toISOString();
                setPayments((prev) => [
                  {
                    id: `pay-${Date.now()}`,
                    createdAt: now,
                    updatedAt: now,
                    ...tx,
                  },
                  ...prev,
                ]);
              }}
              onDeletePayment={(id) =>
                setPayments((prev) => prev.filter((p) => p.id !== id))
              }
              onGoToAnggaran={(tab) =>
                handleSelectMenu("anggaran", { anggaranTab: tab ?? "budgeting" })
              }
              onUploadMedia={uploadMedia}
              onReadMedia={readMedia}
              onRemoveMedia={removeMedia}
              onShowToast={showToast}
            />
          )}

          {activeMenu === "keluarga" && (
            <SectionPanel className="space-y-3">
              <p className="text-sm font-medium text-foreground">
                {PAGE_TITLES[activeMenu].title}
              </p>
              <p className="text-xs text-secondary-foreground">
                Fondasi penyimpanan dan navigasi internal telah siap.
              </p>
              <button
                type="button"
                onClick={handleBackNavigation}
                className="inline-flex items-center rounded-full border border-border bg-surface-subtle px-4 py-2 text-xs font-semibold text-foreground transition hover:bg-surface-muted"
              >
                {backTargetInfo.label}
              </button>
            </SectionPanel>
          )}
        </PageTransition>

        {/* Footer */}
        <footer className="mt-9 px-2 pb-2 text-center text-xs text-accent-sage md:pb-4">
          Made with love for your forever story ♡
        </footer>
      </section>

      {!addActionMeta.disabled && (
        <motion.button
          type="button"
          onClick={handleContextualAdd}
          aria-label={addActionMeta.label}
          title={addActionMeta.label}
          whileHover={{ y: -2 }}
          whileTap={{ scale: 0.96 }}
          transition={MOTION_TRANSITIONS.micro}
          className="fixed bottom-6 right-6 z-40 hidden items-center gap-2 rounded-full bg-primary px-5 py-3 text-xs font-semibold text-primary-foreground shadow-lg transition hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-sage md:inline-flex"
        >
          <span className="text-base leading-none" aria-hidden="true">
            +
          </span>
          <span>{addActionMeta.label}</span>
        </motion.button>
      )}

      <MobileBottomDock
        activeMenu={activeMenu}
        onSelectMenu={(key) => handleSelectMenu(key, { navigationMode: "root" })}
        onOpenQuickAction={handleContextualAdd}
        addLabel={addActionMeta.label}
        addDisabled={addActionMeta.disabled}
      />

      <AnimatePresence>
        {toastMessage && (
          <motion.div
            role="status"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={MOTION_TRANSITIONS.micro}
            className="pointer-events-none fixed bottom-24 left-1/2 z-50 -translate-x-1/2 whitespace-nowrap rounded-full bg-foreground px-4 py-2 text-[13px] font-medium text-surface shadow-md"
          >
            {toastMessage}
          </motion.div>
        )}
      </AnimatePresence>

      <QuickActionModal
        isOpen={showQuickAction}
        onClose={() => setShowQuickAction(false)}
        activeMenu={activeMenu}
        anggaranSubTab={anggaranSubTab}
        aktivitasCategory={aktivitasCategory}
        seserahanCategory={seserahanCategory}
        vendorCategory={vendorCategory}
        taskCategories={taskCategories}
        seserahanCategories={seserahanCategories}
        maharCategories={extrasState.maharCategories}
        vendorCategories={vendorCategories}
        tasks={tasks}
        budgets={budgets}
        payments={payments}
        seserahanItems={seserahan}
        maharItems={extrasState.maharItems}
        honeymoon={extrasState.honeymoon}
        vendors={vendors}
        onAddTask={(title, category, assignee, dueDate) => {
          const now = new Date().toISOString();

          setTasks((prev) => [
            {
              id: `task-${Date.now()}`,
              title,
              category,
              assignee,
              status: "Belum Dimulai",
              done: false,
              dueDate,
              createdAt: now,
              updatedAt: now,
            },
            ...prev,
          ]);
        }}
        onAddTaskCategory={(name) =>
          setTaskCategories((prev) =>
            prev.includes(name) ? prev : [...prev, name]
          )
        }
        onAddScheduledAgenda={(payload) => {
          const now = new Date().toISOString();
          setTasks((prev) => [
            {
              id: `task-${Date.now()}`,
              title: payload.title,
              category: payload.category,
              assignee: payload.assignee,
              status: "Belum Dimulai",
              done: false,
              scheduledDate: payload.scheduledDate,
              startTime: payload.startTime,
              endTime: payload.endTime,
              location: payload.location,
              createdAt: now,
              updatedAt: now,
            },
            ...prev,
          ]);
        }}
        onAddBudget={(item) =>
          setBudgets((prev) => [{ id: `bud-${Date.now()}`, ...item }, ...prev])
        }
        onAddSavingsDeposit={handleAddSavingsDeposit}
        onAddPayment={(tx) => {
          const now = new Date().toISOString();

          setPayments((prev) => [
            {
              id: `pay-${Date.now()}`,
              createdAt: now,
              updatedAt: now,
              ...tx,
            },
            ...prev,
          ]);
        }}
        onAddSeserahanCategory={(name) =>
          setSeserahanCategories((prev) =>
            prev.includes(name) ? prev : [...prev, name]
          )
        }
        onAddSeserahanItem={(item) =>
          setSeserahan((prev) => [{ id: `ses-${Date.now()}`, ...item }, ...prev])
        }
        onAddVendorCategory={(name) =>
          setVendorCategories((prev) =>
            prev.includes(name) ? prev : [...prev, name]
          )
        }
        onAddVendor={(vendor) => {
          const newId = `ven-${Date.now()}`;

          setVendors((prev) => [{ id: newId, ...vendor }, ...prev]);

          if (vendor.inBudget) {
            setBudgets((prev) => [
              ...prev,
              {
                id: `bud-ven-${newId}`,
                title: vendor.category,
                vendor: vendor.name,
                category: vendor.category,
                amount: vendor.price,
                plan: "Plan A",
                paid: false,
              },
            ]);
          }
        }}
        onAddGuest={(guest) =>
          setGuests((prev) => [{ id: `gst-${Date.now()}`, ...guest }, ...prev])
        }
        onShowToast={showToast}
      />
    </main>
  );
}
