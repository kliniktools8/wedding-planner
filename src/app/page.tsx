
"use client";

import { useEffect, useMemo, useState } from "react";
import {
  ActivityStatus,
  Assignee,
  BudgetItem,
  GuestItem,
  PaymentTransaction,
  SESERAHAN_CATEGORIES,
  ScheduleItem,
  SeserahanItem,
  TASK_CATEGORIES,
  TaskItem,
  VENDOR_CATEGORIES,
  VendorItem,
  formatRupiah,
  initialBudgets,
  initialGuests,
  initialPayments,
  initialSeserahan,
  initialTasks,
  initialVendors,
  isTaskScheduled,
} from "./data/planner";

import Sidebar, { MenuKey } from "./components/Sidebar";
import StatsCards from "./components/StatsCards";
import CountdownCard from "./components/CountdownCard";
import CalendarWidget from "./components/CalendarWidget";
import {
  AnimatedCollapse,
  MOTION_SPRINGS,
  MOTION_TRANSITIONS,
  PageTransition,
  motion,
  staggerContainerVariants,
  staggerItemVariants,
} from "./components/motion";

import {
  HeartIcon,
  UserIcon,
  UsersIcon,
} from "./components/IosIcons";

import {
  CalendarDays,
  Clock,
  MapPin,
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

const PAGE_TITLES: Record<MenuKey, { title: string; subtitle: string }> = {
  beranda: {
    title: "Halo, Adam & Hawa",
    subtitle: "Berikut adalah ringkasan persiapan pernikahan Anda hari ini.",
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
};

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
  const [activeMenu, setActiveMenu] = useState<MenuKey>("beranda");
  const [progressReplayKey, setProgressReplayKey] = useState(0);

  const handleSelectMenu = (menu: MenuKey) => {
    if (menu !== activeMenu && (menu === "aktivitas" || menu === "jadwal")) {
      setProgressReplayKey((prev) => prev + 1);
    }
    setActiveMenu(menu);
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
            setBudgets(parsed.budgets);
          }

          if (Array.isArray(parsed.payments)) {
            setPayments(
              parsed.payments.map((p: PaymentTransaction) => ({
                ...p,
                sourceType:
                  p.sourceType ?? (p.seserahanItemId ? "seserahan" : "other"),
                updatedAt: p.updatedAt ?? p.createdAt ?? new Date().toISOString(),
              }))
            );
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
    seserahanCategories,
    seserahan,
    vendorCategories,
    vendors,
    guests,
  ]);

  // Derived schedules from tasks untuk CalendarWidget
  const schedules: ScheduleItem[] = useMemo(
    () =>
      tasks.filter(isTaskScheduled).map((t) => ({
        id: t.id,
        date: t.scheduledDate!,
        title: t.title,
        time: t.endTime
          ? `${t.startTime}–${t.endTime} WIB`
          : `${t.startTime} WIB`,
        location: t.location ?? "",
        assignee: t.assignee,
        done: t.status === "Selesai",
      })),
    [tasks]
  );

  const completedTasks = tasks.filter(
    (task) => task.status === "Selesai"
  ).length;

  const totalTasks = tasks.length;
  const remainingTasks = totalTasks - completedTasks;

  const progress =
    totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  const getCollaborationStats = (assignee: Assignee) => {
    const groupTasks = tasks.filter((t) => t.assignee === assignee);
    const doneCount = groupTasks.filter((t) => t.done).length;
    const totalCount = groupTasks.length;

    const pct =
      totalCount > 0 ? Math.round((doneCount / totalCount) * 100) : 0;

    return { doneCount, totalCount, pct };
  };

  const adamStats = getCollaborationStats("Adam");
  const hawaStats = getCollaborationStats("Hawa");
  const bersamaStats = getCollaborationStats("Bersama");

  const totalGuests = guests.reduce((sum, g) => sum + g.pax, 0);

  const budgetShort =
    targetBudget >= 1000000
      ? `Rp ${Math.round(targetBudget / 1000000)} jt`
      : formatRupiah(targetBudget);

  // SVG Circular Progress calculation
  const circleRadius = 64;
  const circleCircumference = 2 * Math.PI * circleRadius;

  const strokeDashoffset =
    circleCircumference - (progress / 100) * circleCircumference;

  const handleLinkTaskBudget = (
    taskId: string,
    budgetItemId: string | undefined
  ) => {
    const now = new Date().toISOString();

    setTasks((prev) =>
      prev.map((task) =>
        task.id === taskId
          ? { ...task, budgetItemId, updatedAt: now }
          : task
      )
    );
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

    setSeserahanCategories([...SESERAHAN_CATEGORIES]);
    setSeserahan(initialSeserahan);

    setVendorCategories([...VENDOR_CATEGORIES]);
    setVendors(initialVendors);
    setGuests(initialGuests);

    handleSelectMenu("beranda");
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

    if (nextInBudget) {
      setBudgets((prev) => [
        ...prev,
        {
          id: `bud-ven-${vendorId}`,
          title: targetVendor.category,
          vendor: targetVendor.name,
          category: targetVendor.category,
          amount: targetVendor.price,
          plan: "Plan A",
          paid: false,
        },
      ]);
    } else {
      setBudgets((prev) =>
        prev.filter(
          (b) =>
            b.id !== `bud-ven-${vendorId}` &&
            b.vendor !== targetVendor.name
        )
      );
    }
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
    <main className="min-h-screen w-full min-w-0 overflow-x-hidden bg-[#FAF9F6] text-[#0F3D2E] md:flex">
      <Sidebar
        activeMenu={activeMenu}
        onSelectMenu={handleSelectMenu}
        onResetDemo={handleResetDemo}
      />

      <section className="w-full min-w-0 flex-1 px-4 py-4 sm:px-5 sm:py-6 lg:px-8 xl:px-9">
        {/* Dashboard Header */}
        <header className="mb-6 flex flex-row items-center justify-between gap-3 sm:mb-7">
          <div className="min-w-0 flex-1">
            <h1 className="max-w-full break-words text-xl font-bold tracking-tight text-[#0F3D2E] sm:text-2xl md:text-3xl [overflow-wrap:anywhere]">
              {headerInfo.title}
            </h1>

            <p className="mt-1.5 max-w-full break-words text-sm text-[#556B5C] [overflow-wrap:anywhere]">
              {headerInfo.subtitle}
            </p>
          </div>

          {activeMenu === "beranda" && (
            <motion.button
              type="button"
              onClick={() => setIsWeddingInfoOpen((prev) => !prev)}
              aria-expanded={isWeddingInfoOpen}
              aria-label="Info Pernikahan"
              title="Info Pernikahan"
              whileTap={{ scale: 0.94 }}
              transition={MOTION_TRANSITIONS.micro}
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#DCE6DA] bg-[#F1F5EF] text-[#0F3D2E] transition hover:bg-[#E8EFE6]"
            >
              <HeartIcon className="h-5 w-5" />
            </motion.button>
          )}
        </header>

        {/* Informasi Pernikahan - Hide / Show */}
        <AnimatedCollapse isOpen={activeMenu === "beranda" && isWeddingInfoOpen}>
          <section className="mb-5 rounded-2xl border border-[#DCE6DA] bg-white p-4 shadow-xs">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              {/* Foto Pasangan */}
              <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-[#E8EFE6]">
                <HeartIcon className="h-8 w-8 text-[#6B8F71]" />
              </div>

              {/* Detail Pernikahan */}
              <div className="min-w-0 flex-1">
                <h3 className="mb-3 text-sm font-bold text-[#0F3D2E]">
                  {coupleName}
                </h3>

                <div className="space-y-2 text-xs text-[#556B5C]">
                  <p className="flex items-center gap-2">
                    <CalendarDays className="h-4 w-4 shrink-0 text-[#6B8F71]" />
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
                    <Clock className="h-4 w-4 shrink-0 text-[#6B8F71]" />
                    <span>
                      Akad & Resepsi:{" "}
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
                    <MapPin className="h-4 w-4 shrink-0 text-[#6B8F71]" />
                    <span>
                      Lokasi:{" "}
                      {venueName || venueAddress
                        ? [venueName, venueAddress]
                          .filter(Boolean)
                          .join(" — ")
                        : "Belum diatur"}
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
            <>
              {/* Ringkasan utama: Countdown | Progres | Kalender */}
              <div className="mb-5 grid min-w-0 grid-cols-1 items-stretch gap-3 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)_minmax(0,1fr)]">
                {/* COUNTDOWN */}
                <CountdownCard totalDays={daysRemaining} />

                {/* PROGRES KESELURUHAN */}
                <motion.section
                  initial={hydrated ? { opacity: 0, y: 10 } : false}
                  animate={{ opacity: 1, y: 0 }}
                  transition={MOTION_TRANSITIONS.page}
                  className="flex h-[320px] min-w-0 flex-col justify-between rounded-3xl border border-[#DCE6DA] bg-white p-4 shadow-xs"
                >
                  <h2 className="text-base font-bold text-[#0F3D2E]">
                    Progres Keseluruhan
                  </h2>

                  <div className="mt-5 flex flex-col items-center gap-4">
                    <div className="relative flex h-28 w-28 shrink-0 items-center justify-center">
                      <svg
                        className="h-full w-full -rotate-90"
                        viewBox="0 0 160 160"
                        aria-label={`Progres ${progress}%`}
                      >
                        <circle
                          cx="80"
                          cy="80"
                          r={circleRadius}
                          fill="transparent"
                          stroke="#E8EFE6"
                          strokeWidth="12"
                        />

                        <motion.circle
                          cx="80"
                          cy="80"
                          r={circleRadius}
                          fill="transparent"
                          stroke="#0F3D2E"
                          strokeWidth="12"
                          strokeLinecap="round"
                          strokeDasharray={circleCircumference}
                          initial={
                            hydrated
                              ? { strokeDashoffset: circleCircumference }
                              : false
                          }
                          animate={{ strokeDashoffset }}
                          transition={MOTION_SPRINGS.gentle}
                        />
                      </svg>

                      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                        <span className="text-2xl font-bold text-[#0F3D2E]">
                          {progress}%
                        </span>

                        <span className="mt-0.5 text-[10px] text-[#556B5C]">
                          selesai
                        </span>
                      </div>
                    </div>

                    <div className="w-full min-w-0">
                      <div className="mb-2 flex flex-wrap items-center justify-between gap-1 text-xs">
                        <span className="text-[#556B5C]">Tugas selesai</span>

                        <span className="font-semibold text-[#0F3D2E]">
                          {completedTasks}/{totalTasks}
                        </span>
                      </div>

                      <div className="h-2 overflow-hidden rounded-full bg-[#E8EFE6]">
                        <motion.div
                          className="h-full rounded-full bg-[#6B8F71]"
                          initial={hydrated ? { width: "0%" } : false}
                          animate={{ width: `${progress}%` }}
                          transition={MOTION_SPRINGS.gentle}
                        />
                      </div>

                      <p className="mt-3 text-xs font-semibold text-[#0F3D2E]">
                        {remainingTasks === 0
                          ? "Semua persiapan selesai!"
                          : `${remainingTasks} tugas tersisa`}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleSelectMenu("aktivitas")}
                    className="mt-4 pt-2 text-xs font-semibold text-[#0F3D2E] hover:text-[#184F3C]"
                  >
                    Lihat tugas
                  </button>
                </motion.section>

                {/* KALENDER */}
                <div className="h-full min-w-0">
                  <CalendarWidget
                    schedules={schedules}
                    onOpenFullSchedule={() => handleSelectMenu("jadwal")}
                  />
                </div>
              </div>

              {/* Progres kolaborasi pasangan */}
              <section className="mb-5 rounded-3xl border border-[#DCE6DA] bg-white p-4 shadow-xs sm:p-5">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-base font-bold text-[#0F3D2E]">
                      Progres Kolaborasi Pasangan
                    </h2>

                    <p className="mt-1 text-xs text-[#6B7D70]">
                      Pembagian dan penyelesaian tugas Adam, Hawa, dan bersama.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleSelectMenu("aktivitas")}
                    className="text-xs font-semibold text-[#0F3D2E] hover:text-[#184F3C]"
                  >
                    Kelola aktivitas
                  </button>
                </div>

                <motion.div
                  variants={staggerContainerVariants}
                  initial={hydrated ? "initial" : false}
                  animate="animate"
                  className="grid min-w-0 gap-3 sm:grid-cols-3"
                >
                  {[
                    {
                      label: "Tugas Adam",
                      stats: adamStats,
                      borderClass: "border-l-[#6B8F71]",
                      barClass: "bg-[#6B8F71]",
                      icon: "single" as const,
                    },
                    {
                      label: "Tugas Hawa",
                      stats: hawaStats,
                      borderClass: "border-l-[#D4AF37]",
                      barClass: "bg-[#D4AF37]",
                      icon: "single" as const,
                    },
                    {
                      label: "Tugas Bersama",
                      stats: bersamaStats,
                      borderClass: "border-l-[#0F3D2E]",
                      barClass: "bg-[#0F3D2E]",
                      icon: "group" as const,
                    },
                  ].map((card) => (
                    <motion.div
                      key={card.label}
                      variants={staggerItemVariants}
                      whileHover={{ y: -2, transition: MOTION_TRANSITIONS.micro }}
                      className={`rounded-2xl border border-[#DCE6DA] border-l-4 ${card.borderClass} bg-[#FCFDFB] p-3.5`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="flex items-center gap-2 text-xs font-semibold text-[#0F3D2E]">
                          {card.icon === "group" ? (
                            <UsersIcon className="h-4 w-4 text-[#6B8F71]" />
                          ) : (
                            <UserIcon className="h-4 w-4 text-[#6B8F71]" />
                          )}
                          {card.label}
                        </span>

                        <span className="text-sm font-bold text-[#0F3D2E]">
                          {card.stats.pct}%
                        </span>
                      </div>

                      <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-[#E8EFE6]">
                        <motion.div
                          className={`h-full rounded-full ${card.barClass}`}
                          initial={hydrated ? { width: "0%" } : false}
                          animate={{ width: `${card.stats.pct}%` }}
                          transition={MOTION_SPRINGS.gentle}
                        />
                      </div>

                      <p className="mt-2 text-[11px] text-[#556B5C]">
                        {card.stats.doneCount} dari {card.stats.totalCount} tugas
                        selesai
                      </p>
                    </motion.div>
                  ))}
                </motion.div>
              </section>

              <StatsCards
                completedTasks={completedTasks}
                totalTasks={totalTasks}
                daysRemaining={daysRemaining}
                budgetText={budgetShort}
                guestCount={totalGuests}
              />
            </>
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
              onLinkBudget={handleLinkTaskBudget}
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
              }}
              onDeleteTask={(id) =>
                setTasks((prev) => prev.filter((t) => t.id !== id))
              }
            />
          )}

          {activeMenu === "jadwal" && (
            <JadwalView
              progressReplayKey={progressReplayKey}
              coupleName={coupleName}
              tasks={tasks}
              schedules={schedules}
              onChangeStatus={handleChangeTaskStatus}
              onScheduleTask={handleScheduleTask}
              onClearSchedule={handleClearTaskSchedule}
            />
          )}

          {activeMenu === "anggaran" && (
            <AnggaranView
              targetBudget={targetBudget}
              collectedFund={collectedFund}
              onUpdateTargetBudget={setTargetBudget}
              onUpdateCollectedFund={setCollectedFund}
              budgets={budgets}
              seserahanItems={seserahan}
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
              onGoToSeserahan={() => handleSelectMenu("seserahan")}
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
              onUpdateVendor={(id, updated) => {
                setVendors((prev) =>
                  prev.map((v) => (v.id === id ? { id, ...updated } : v))
                );

                const budgetId = `bud-ven-${id}`;

                if (updated.inBudget) {
                  setBudgets((prev) => {
                    const exists = prev.some((b) => b.id === budgetId);

                    if (exists) {
                      return prev.map((b) =>
                        b.id === budgetId
                          ? {
                            ...b,
                            title: updated.category,
                            vendor: updated.name,
                            category: updated.category,
                            amount: updated.price,
                          }
                          : b
                      );
                    }

                    return [
                      ...prev,
                      {
                        id: budgetId,
                        title: updated.category,
                        vendor: updated.name,
                        category: updated.category,
                        amount: updated.price,
                        plan: "Plan A",
                        paid: false,
                      },
                    ];
                  });
                } else {
                  setBudgets((prev) =>
                    prev.filter((b) => b.id !== budgetId)
                  );
                }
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
        </PageTransition>

        {/* Footer */}
        <footer className="mt-9 px-2 pb-[max(1.25rem,env(safe-area-inset-bottom))] text-center text-xs text-[#6B8F71]">
          Made with love for your forever story ♡
        </footer>
      </section>
    </main>
  );
}
