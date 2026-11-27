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
  HeartIcon,
  SparklesIcon,
  UserIcon,
  UsersIcon,
} from "./components/IosIcons";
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

export default function Home() {
  const [activeMenu, setActiveMenu] = useState<MenuKey>("beranda");
  const [coupleName, setCoupleName] = useState("Adam & Hawa");
  const [daysRemaining, setDaysRemaining] = useState(72);
  const [targetBudget, setTargetBudget] = useState(100000000);
  const [collectedFund, setCollectedFund] = useState(60000000);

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
  const [notice, setNotice] = useState<string | null>(null);

  const STORAGE_KEY = "wedding-planner-state-v1";

  useEffect(() => {
    try {
      // Jalankan pembacaan storage langsung setelah komponen ter-mount.
      // Tidak bergantung pada queueMicrotask agar lebih kompatibel dengan browser mobile.
      const raw = window.localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed.coupleName) setCoupleName(parsed.coupleName);
          if (typeof parsed.daysRemaining === "number")
            setDaysRemaining(parsed.daysRemaining);
          if (typeof parsed.targetBudget === "number")
            setTargetBudget(parsed.targetBudget);
          if (typeof parsed.collectedFund === "number")
            setCollectedFund(parsed.collectedFund);
          if (Array.isArray(parsed.taskCategories))
            setTaskCategories(parsed.taskCategories);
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
          if (Array.isArray(parsed.budgets)) setBudgets(parsed.budgets);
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
          if (Array.isArray(parsed.seserahanCategories))
            setSeserahanCategories(parsed.seserahanCategories);
          if (Array.isArray(parsed.seserahan)) setSeserahan(parsed.seserahan);
          if (Array.isArray(parsed.vendorCategories))
            setVendorCategories(parsed.vendorCategories);
          if (Array.isArray(parsed.vendors)) setVendors(parsed.vendors);
          if (Array.isArray(parsed.guests)) setGuests(parsed.guests);
        }
    } catch {
      // Storage bisa tidak tersedia pada mode private / browser dengan kebijakan ketat.
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          coupleName,
          daysRemaining,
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
    daysRemaining,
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

  // Derived schedules from Single Source of Truth (tasks) for CalendarWidget
  const schedules: ScheduleItem[] = useMemo(
    () =>
      tasks.filter(isTaskScheduled).map((t) => ({
        id: t.id,
        date: t.scheduledDate!,
        title: t.title,
        time: t.endTime ? `${t.startTime}–${t.endTime} WIB` : `${t.startTime} WIB`,
        location: t.location ?? "",
        assignee: t.assignee,
        done: t.status === "Selesai",
      })),
    [tasks]
  );

  const completedTasks = tasks.filter((task) => task.status === "Selesai").length;
  const totalTasks = tasks.length;
  const remainingTasks = totalTasks - completedTasks;
  const progress =
    totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  const getCollaborationStats = (assignee: Assignee) => {
    const groupTasks = tasks.filter((t) => t.assignee === assignee);
    const doneCount = groupTasks.filter((t) => t.done).length;
    const totalCount = groupTasks.length;
    const pct = totalCount > 0 ? Math.round((doneCount / totalCount) * 100) : 0;
    return { doneCount, totalCount, pct };
  };

  const adamStats = getCollaborationStats("Adam");
  const hawaStats = getCollaborationStats("Hawa");
  const bersamaStats = getCollaborationStats("Bersama");

  const shortageFund = Math.max(0, targetBudget - collectedFund);
  const fundPct =
    targetBudget > 0
      ? Math.min(100, Math.round((collectedFund / targetBudget) * 100))
      : 0;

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
    setDaysRemaining(72);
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
    setActiveMenu("beranda");
    setNotice("Sesi direset ke data awal.");
    setTimeout(() => setNotice(null), 2500);
  };

  const handleChangeTaskStatus = (id: string, status: ActivityStatus) => {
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
          (b) => b.id !== `bud-ven-${vendorId}` && b.vendor !== targetVendor.name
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
        onSelectMenu={setActiveMenu}
        onResetDemo={handleResetDemo}
      />

      <section className="w-full min-w-0 flex-1 px-4 py-4 sm:px-5 sm:py-6 lg:px-8 xl:px-9">
        {/* Interactive Preview Notice */}
        <div className="mb-6 flex flex-col gap-2.5 rounded-2xl border border-dashed border-[#6B8F71] bg-[#E8EFE6]/75 px-4 py-3 text-xs text-[#355240] sm:flex-row sm:items-center sm:justify-between sm:text-sm">
          <div className="flex items-center gap-2.5">
            <SparklesIcon className="h-4 w-4 shrink-0 text-[#D4AF37]" />
            <p>
              <span className="font-semibold text-[#0F3D2E]">
                Coba Langsung Fiturnya:
              </span>{" "}
              Klik checklist tugas di bawah atau jelajahi menu untuk merasakan
              pengalaman pakai Wedding Planner!
            </p>
          </div>
          {notice && (
            <span className="shrink-0 rounded-full bg-white px-3 py-1 text-xs font-semibold text-[#0F3D2E]">
              {notice}
            </span>
          )}
        </div>

        {/* Dashboard Header */}
        <header className="mb-6 flex flex-col items-start justify-between gap-4 sm:mb-7 sm:flex-row sm:items-center">
          <div>
            <h1 className="max-w-full break-words text-xl font-bold tracking-tight text-[#0F3D2E] sm:text-2xl md:text-3xl [overflow-wrap:anywhere]">
              {headerInfo.title}
            </h1>
            <p className="mt-1.5 max-w-full break-words text-sm text-[#556B5C] [overflow-wrap:anywhere]">
              {headerInfo.subtitle}
            </p>
          </div>

          <div className="flex w-full items-center justify-between gap-3 sm:w-auto sm:justify-end">
            <div className="hidden text-right sm:block">
              <p className="text-sm font-semibold text-[#0F3D2E]">
                Wedding Workspace
              </p>
              <p className="text-xs text-[#6B8F71]">Personal Workspace</p>
            </div>

            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#E8EFE6] text-[#184F3C]">
              <HeartIcon className="h-5 w-5" />
            </div>
          </div>
        </header>

        {/* Active Submenu Content */}
        {activeMenu === "beranda" && (
          <>
            <div className="mb-7 grid min-w-0 grid-cols-1 gap-4 sm:gap-6 xl:grid-cols-12">
              {/* Left Column */}
              <div className="flex min-w-0 flex-col gap-4 sm:gap-6 xl:col-span-7">
                <CountdownCard totalDays={daysRemaining} />

                {/* Progres Keseluruhan (Circular Ring) & Progres Kolaborasi */}
                <div className="flex min-w-0 flex-1 flex-col justify-between rounded-3xl border border-[#DCE6DA] bg-white p-4 shadow-xs sm:p-6">
                  <div className="flex items-center justify-between gap-3 border-b border-[#E8EFE6] pb-4">
                    <h2 className="text-base font-bold text-[#0F3D2E]">
                      Progres Keseluruhan
                    </h2>
                    <button
                      type="button"
                      onClick={() => setActiveMenu("aktivitas")}
                      className="text-xs font-semibold text-[#0F3D2E] hover:text-[#184F3C]"
                    >
                      Lihat Semua
                    </button>
                  </div>

                  {/* Centered Circular Progress Ring */}
                  <div className="flex flex-col items-center justify-center py-7">
                    <div className="relative flex h-44 w-44 items-center justify-center">
                      <svg
                        className="h-44 w-44 -rotate-90"
                        viewBox="0 0 160 160"
                      >
                        <circle
                          cx="80"
                          cy="80"
                          r={circleRadius}
                          fill="transparent"
                          stroke="#E8EFE6"
                          strokeWidth="12"
                        />
                        <circle
                          cx="80"
                          cy="80"
                          r={circleRadius}
                          fill="transparent"
                          stroke="#0F3D2E"
                          strokeWidth="12"
                          strokeLinecap="round"
                          strokeDasharray={circleCircumference}
                          strokeDashoffset={strokeDashoffset}
                          className="transition-all duration-500"
                        />
                      </svg>
                      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                        <span className="text-3xl font-bold text-[#0F3D2E]">
                          {progress}%
                        </span>
                        <span className="mt-1.5 rounded-full bg-[#E8EFE6] px-3 py-0.5 text-[11px] font-medium text-[#0F3D2E]">
                          {remainingTasks} tersisa
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Progres Kolaborasi Pasangan (3 Kartu) */}
                  <div className="border-t border-[#E8EFE6] pt-5">
                    <p className="mb-3 text-xs font-semibold tracking-wider text-[#6B8F71] uppercase">
                      Progres Kolaborasi Pasangan
                    </p>
                    <div className="grid gap-3 sm:grid-cols-3">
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
                        <div
                          key={card.label}
                          className={`rounded-2xl border border-[#DCE6DA] border-l-4 ${card.borderClass} bg-white p-3.5`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="flex items-center gap-1.5 text-xs font-semibold text-[#0F3D2E]">
                              <span className="text-[#6B8F71]">
                                {card.icon === "group" ? (
                                  <UsersIcon className="h-3.5 w-3.5" />
                                ) : (
                                  <UserIcon className="h-3.5 w-3.5" />
                                )}
                              </span>
                              {card.label}
                            </span>
                            <span className="text-xs font-bold text-[#0F3D2E]">
                              {card.stats.pct}%
                            </span>
                          </div>
                          <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-[#E8EFE6]">
                            <div
                              className={`h-full rounded-full ${card.barClass} transition-all duration-300`}
                              style={{ width: `${card.stats.pct}%` }}
                            />
                          </div>
                          <p className="mt-2 text-[11px] text-[#556B5C]">
                            {card.stats.doneCount} / {card.stats.totalCount}{" "}
                            selesai
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Column */}
              <div className="flex min-w-0 flex-col gap-4 sm:gap-6 xl:col-span-5">
                <CalendarWidget
                  schedules={schedules}
                  onOpenFullSchedule={() => setActiveMenu("jadwal")}
                />

                {/* Ringkasan Anggaran */}
                <div className="flex min-w-0 flex-1 flex-col justify-between rounded-3xl border border-[#DCE6DA] bg-white p-4 shadow-xs sm:p-6">
                  <div>
                    <div className="mb-5 flex items-center justify-between border-b border-[#E8EFE6] pb-4">
                      <h2 className="text-base font-bold text-[#0F3D2E]">
                        Ringkasan Anggaran
                      </h2>
                      <button
                        type="button"
                        onClick={() => setActiveMenu("anggaran")}
                        className="text-xs font-semibold text-[#0F3D2E] hover:text-[#184F3C]"
                      >
                        Lihat Semua
                      </button>
                    </div>

                    <div className="flex flex-wrap gap-3">
                      <div className="min-w-[150px] flex-1 rounded-2xl border border-[#DCE6DA] bg-white p-3.5">
                        <p className="text-[11px] text-[#556B5C]">
                          Target Anggaran
                        </p>
                        <p className="mt-1 text-sm font-bold whitespace-nowrap text-[#0F3D2E]">
                          {formatRupiah(targetBudget)}
                        </p>
                      </div>

                      <div className="min-w-[150px] flex-1 rounded-2xl border border-[#DCE6DA] bg-white p-3.5">
                        <p className="text-[11px] text-[#556B5C]">
                          Dana Terkumpul
                        </p>
                        <p className="mt-1 text-sm font-bold whitespace-nowrap text-[#0F3D2E]">
                          {formatRupiah(collectedFund)}
                        </p>
                      </div>

                      <div className="min-w-[150px] flex-1 rounded-2xl border border-[#DCE6DA] bg-white p-3.5">
                        <p className="text-[11px] text-[#556B5C]">
                          Kekurangan Dana
                        </p>
                        <p className="mt-1 text-sm font-bold whitespace-nowrap text-[#0F3D2E]">
                          {shortageFund > 0
                            ? `-${formatRupiah(shortageFund)}`
                            : formatRupiah(0)}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="mt-5">
                    <div className="h-2.5 overflow-hidden rounded-full bg-[#E8EFE6]">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#184F3C] to-[#6B8F71] transition-all duration-300"
                        style={{ width: `${fundPct}%` }}
                      />
                    </div>

                    <p className="mt-3 text-xs font-medium text-[#0F3D2E]">
                      {shortageFund > 0
                        ? `Kurang ${formatRupiah(shortageFund)} (${fundPct}% terkumpul)`
                        : `Target terpenuhi (${fundPct}% terkumpul)`}
                    </p>
                  </div>
                </div>
              </div>
            </div>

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
            onGoToAnggaran={() => setActiveMenu("anggaran")}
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
                prev.map((b) => (b.id === id ? { ...b, paid: !b.paid } : b))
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
            onGoToSeserahan={() => setActiveMenu("seserahan")}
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
                setBudgets((prev) => prev.filter((b) => b.id !== budgetId));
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
            coupleName={coupleName}
            daysRemaining={daysRemaining}
            targetBudget={targetBudget}
            collectedFund={collectedFund}
            onSaveSettings={(name, days, budget, fund) => {
              setCoupleName(name);
              setDaysRemaining(days);
              setTargetBudget(budget);
              setCollectedFund(fund);
            }}
            onResetDemo={handleResetDemo}
          />
        )}

        {/* Footer */}
        <footer className="mt-9 px-2 pb-[max(1.25rem,env(safe-area-inset-bottom))] text-center text-xs text-[#6B8F71]">
          Made with love for your forever story ♡
        </footer>
      </section>
    </main>
  );
}
