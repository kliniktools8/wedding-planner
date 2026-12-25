"use client";

import { useCallback, useMemo, useState } from "react";
import { useReducedMotion } from "motion/react";
import { CalendarDays, Clock, MapPin, Tag, User } from "lucide-react";
import {
  ActivityPaymentStatus,
  ActivityStatus,
  Assignee,
  BudgetItem,
  PaymentTransaction,
  TaskItem,
  formatRupiah,
  isTaskScheduled,
} from "../../data/planner";
import { CalendarIcon, ChevronLeftIcon, ChevronRightIcon, EditIcon, TrashIcon } from "../IosIcons";
import type { MenuKey } from "../Sidebar";
import {
  AnimatedNumber,
  AnimatedPercentage,
  AnimatePresence,
  LayoutGroup,
  MOTION_SPRINGS,
  MOTION_TRANSITIONS,
  listItemVariants,
  motion,
  pageVariants,
} from "../motion";
import { BackButton, ProgressTrack, SectionPanel, StatusPill } from "../ui";
import { ConfirmDeleteScheduleModal, ScheduleModal } from "./ScheduleModal";
import {
  LinkBudgetModal,
  type TaskBudgetSavePayload,
} from "./LinkBudgetModal";

type SchedulePayload = {
  assignee: Assignee;
  scheduledDate: string;
  startTime: string;
  endTime?: string;
  location?: string;
  notes?: string;
};

type ActivityFilter =
  | "Semua Aktivitas"
  | "Tugas Adam"
  | "Tugas Hawa"
  | "Tugas Bersama"
  | "Belum Selesai"
  | "Sudah Selesai"
  | "Sudah Terjadwal"
  | "Belum Terjadwal";

const ACTIVITY_FILTERS: ActivityFilter[] = [
  "Semua Aktivitas",
  "Tugas Adam",
  "Tugas Hawa",
  "Tugas Bersama",
  "Belum Selesai",
  "Sudah Selesai",
  "Sudah Terjadwal",
  "Belum Terjadwal",
];

const STATUS_BADGE_CLASS: Record<ActivityStatus, string> = {
  "Belum Dimulai": "bg-surface-muted text-secondary-foreground",
  "Sedang Dikerjakan": "bg-accent-gold-soft text-[#5C4212] dark:text-[#F4E9D0]",
  Selesai: "bg-primary text-primary-foreground",
};

/* ---------------- AKTIVITAS ---------------- */
type AktivitasViewProps = {
  progressReplayKey: number;
  categories: string[];
  tasks: TaskItem[];
  budgets: BudgetItem[];
  payments: PaymentTransaction[];
  onAddCategory: (name: string) => void;
  onRenameCategory: (oldName: string, newName: string) => void;
  onDeleteCategory: (name: string) => void;
  onChangeStatus: (id: string, status: ActivityStatus) => void;
  onScheduleTask: (taskId: string, payload: SchedulePayload) => void;
  onSaveTaskBudget: (taskId: string, payload: TaskBudgetSavePayload) => void;
  onDisconnectTaskBudget: (taskId: string) => void;
  onGoToAnggaran: () => void;
  onAddTask: (
    title: string,
    category: string,
    assignee: Assignee,
    dueDate?: string
  ) => void;
  onUpdateTask: (
    id: string,
    title: string,
    assignee: Assignee,
    dueDate?: string
  ) => void;
  onDeleteTask: (id: string) => void;
  selectedCategory?: string | null;
  onCategoryChange?: (category: string | null) => void;
};

export function AktivitasView({
  progressReplayKey,
  categories,
  tasks,
  budgets,
  payments,
  onRenameCategory,
  onDeleteCategory,
  onChangeStatus,
  onScheduleTask,
  onSaveTaskBudget,
  onDisconnectTaskBudget,
  onGoToAnggaran,
  onUpdateTask,
  onDeleteTask,
  selectedCategory: controlledCategory,
  onCategoryChange,
}: AktivitasViewProps) {
  const [viewMode, setViewMode] = useState<"categories" | "all">("categories");
  const [activityFilter, setActivityFilter] =
    useState<ActivityFilter>("Semua Aktivitas");
  const [internalSelectedCategory, setInternalSelectedCategory] = useState<
    string | null
  >(null);
  const selectedCategory =
    controlledCategory !== undefined
      ? controlledCategory
      : internalSelectedCategory;
  const [showCategorySearch, setShowCategorySearch] = useState(false);
  const [categorySearch, setCategorySearch] = useState("");
  const [editingCategory, setEditingCategory] = useState<string | null>(null);
  const [editingCategoryInput, setEditingCategoryInput] = useState("");

  // Modal Jadwalkan & Modal Hubungkan Anggaran
  const [schedulingTask, setSchedulingTask] = useState<TaskItem | null>(null);
  const [linkingTask, setLinkingTask] = useState<TaskItem | null>(null);

  // Edit task states (tambah tugas & kolom dipusatkan lewat FAB `+`)
  const [assigneeFilter, setAssigneeFilter] = useState<"Semua" | Assignee>(
    "Semua"
  );

  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);
  const [editTaskTitle, setEditTaskTitle] = useState("");
  const [editTaskAssignee, setEditTaskAssignee] =
    useState<Assignee>("Bersama");
  const [editTaskDueDate, setEditTaskDueDate] = useState("");

  const selectCategory = useCallback(
    (category: string | null) => {
      setInternalSelectedCategory(category);
      onCategoryChange?.(category);
    },
    [onCategoryChange]
  );

  const completedTotal = tasks.filter((t) => t.status === "Selesai").length;
  const totalCount = tasks.length;
  const scheduledCount = tasks.filter(isTaskScheduled).length;
  const unscheduledCount = totalCount - scheduledCount;
  const overallPct =
    totalCount > 0 ? Math.round((completedTotal / totalCount) * 100) : 0;
  const filteredCategories = categories.filter((cat) =>
    cat.toLowerCase().includes(categorySearch.toLowerCase())
  );

  const filterAllTasks = (list: TaskItem[]) =>
    list.filter((t) => {
      switch (activityFilter) {
        case "Tugas Adam":
          return t.assignee === "Adam";
        case "Tugas Hawa":
          return t.assignee === "Hawa";
        case "Tugas Bersama":
          return t.assignee === "Bersama";
        case "Belum Selesai":
          return t.status !== "Selesai";
        case "Sudah Selesai":
          return t.status === "Selesai";
        case "Sudah Terjadwal":
          return isTaskScheduled(t);
        case "Belum Terjadwal":
          return !isTaskScheduled(t);
        default:
          return true;
      }
    });

  const handleRenameSubmit = (e: React.FormEvent, oldName: string) => {
    e.preventDefault();
    const trimmed = editingCategoryInput.trim();
    if (trimmed && trimmed !== oldName) {
      onRenameCategory(oldName, trimmed);
    }
    setEditingCategory(null);
    setEditingCategoryInput("");
  };

  const handleSaveEditTask = (e: React.FormEvent, id: string) => {
    e.preventDefault();
    if (!editTaskTitle.trim()) return;
    onUpdateTask(
      id,
      editTaskTitle.trim(),
      editTaskAssignee,
      editTaskDueDate || undefined
    );
    setEditingTaskId(null);
  };

  const renderTaskCard = (task: TaskItem) => {
    const scheduled = isTaskScheduled(task);
    const taskStatus: ActivityStatus =
      task.status ?? (task.done ? "Selesai" : "Belum Dimulai");
    const isDone = taskStatus === "Selesai";
    const isEditing = editingTaskId === task.id;
    const legacyLinkedBudget = task.budgetItemId
      ? budgets.find((b) => b.id === task.budgetItemId)
      : undefined;
    const effectiveEstimate =
      typeof task.budgetEstimate === "number" && task.budgetEstimate > 0
        ? task.budgetEstimate
        : (legacyLinkedBudget?.amount ?? 0);
    const hasTaskBudget = effectiveEstimate > 0;
    const taskPaidAmount = hasTaskBudget
      ? payments
        .filter(
          (p) =>
            p.activityId === task.id ||
            (legacyLinkedBudget && p.budgetItemId === legacyLinkedBudget.id)
        )
        .reduce((sum, p) => sum + p.amount, 0)
      : 0;
    const taskRemainingAmount = Math.max(0, effectiveEstimate - taskPaidAmount);
    const taskPaymentStatus: ActivityPaymentStatus =
      hasTaskBudget && taskPaidAmount >= effectiveEstimate
        ? "Lunas"
        : taskPaidAmount > 0
          ? "Sebagian"
          : (task.paymentStatus ?? "Belum Dibayar");

    return (
      <motion.div
        key={task.id}
        variants={listItemVariants}
        initial="initial"
        animate="animate"
        exit="exit"
        className={isEditing ? "min-w-0 sm:col-span-2" : "h-full min-w-0"}
      >
        {isEditing ? (
          <motion.form
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={MOTION_TRANSITIONS.listItem}
            onSubmit={(e) => handleSaveEditTask(e, task.id)}
            className="grid gap-2.5 rounded-2xl border border-primary bg-surface-subtle p-3.5 sm:grid-cols-12"
          >
            <input
              type="text"
              autoFocus
              value={editTaskTitle}
              onChange={(e) => setEditTaskTitle(e.target.value)}
              className="rounded-xl border border-border bg-surface px-3 py-2 text-xs text-foreground outline-none focus:border-primary sm:col-span-5"
            />
            <select
              value={editTaskAssignee}
              onChange={(e) => setEditTaskAssignee(e.target.value as Assignee)}
              className="rounded-xl border border-border bg-surface px-3 py-2 text-xs text-foreground outline-none focus:border-primary sm:col-span-3"
            >
              <option value="Bersama">Tugas Bersama</option>
              <option value="Adam">Tugas Adam</option>
              <option value="Hawa">Tugas Hawa</option>
            </select>
            <input
              type="date"
              value={editTaskDueDate}
              onChange={(e) => setEditTaskDueDate(e.target.value)}
              className="rounded-xl border border-border bg-surface px-3 py-2 text-xs text-foreground outline-none focus:border-primary sm:col-span-2"
            />
            <div className="flex gap-1.5 sm:col-span-2">
              <motion.button
                type="submit"
                whileTap={{ scale: 0.95 }}
                transition={MOTION_TRANSITIONS.micro}
                className="flex-1 rounded-xl bg-primary py-2 text-xs font-semibold text-primary-foreground hover:bg-primary-hover"
              >
                ✓
              </motion.button>
              <motion.button
                type="button"
                onClick={() => setEditingTaskId(null)}
                whileTap={{ scale: 0.95 }}
                transition={MOTION_TRANSITIONS.micro}
                className="flex-1 rounded-xl border border-border bg-surface py-2 text-xs font-semibold text-secondary-foreground"
              >
                ✕
              </motion.button>
            </div>
          </motion.form>
        ) : (
          <div className="flex h-full min-w-0 flex-col justify-between gap-2.5 rounded-2xl border border-border bg-surface-subtle p-3 transition-colors hover:bg-surface-muted/40 sm:p-3.5">
            <div className="space-y-2.5">
              {/* Baris atas: checkbox + judul + tombol aksi di kanan atas */}
              <div className="flex items-start justify-between gap-2">
                <div className="flex min-w-0 flex-1 items-start gap-2.5">
                  <motion.button
                    type="button"
                    onClick={() =>
                      onChangeStatus(task.id, isDone ? "Belum Dimulai" : "Selesai")
                    }
                    aria-label="Toggle selesai"
                    whileTap={{ scale: 0.88 }}
                    transition={MOTION_TRANSITIONS.micro}
                    className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border text-[11px] transition ${isDone
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-muted-foreground/50 bg-surface text-transparent hover:border-primary"
                      }`}
                  >
                    ✓
                  </motion.button>

                  <p
                    className={`min-w-0 flex-1 break-words text-sm leading-snug transition-colors ${isDone
                      ? "text-muted-foreground line-through"
                      : "font-semibold text-foreground"
                      }`}
                  >
                    {task.title}
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-0.5">
                  <motion.button
                    type="button"
                    onClick={() => {
                      setEditingTaskId(task.id);
                      setEditTaskTitle(task.title);
                      setEditTaskAssignee(task.assignee);
                      setEditTaskDueDate(task.dueDate ?? "");
                    }}
                    aria-label="Edit tugas"
                    title="Edit tugas"
                    whileTap={{ scale: 0.92 }}
                    transition={MOTION_TRANSITIONS.micro}
                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-secondary-foreground transition hover:bg-surface hover:text-foreground"
                  >
                    <EditIcon className="h-3.5 w-3.5" />
                  </motion.button>
                  <motion.button
                    type="button"
                    onClick={() => onDeleteTask(task.id)}
                    aria-label="Hapus tugas"
                    title="Hapus tugas"
                    whileTap={{ scale: 0.92 }}
                    transition={MOTION_TRANSITIONS.micro}
                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition hover:bg-accent-rose-soft hover:text-accent-rose"
                  >
                    <TrashIcon className="h-3.5 w-3.5" />
                  </motion.button>
                </div>
              </div>

              {/* Metadata: kategori, penanggung jawab, tanggal/jadwal */}
              <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                <span className="rounded-md bg-surface px-2 py-0.5 font-medium text-secondary-foreground">
                  {task.category}
                </span>
                <span className="rounded-md bg-surface-muted px-2 py-0.5 font-semibold text-foreground">
                  {task.assignee === "Bersama"
                    ? "Tugas Bersama"
                    : `Tugas ${task.assignee}`}
                </span>
                {task.dueDate && (
                  <span className="inline-flex items-center gap-1 rounded-md bg-surface px-2 py-0.5 text-secondary-foreground tabular-nums-wedding">
                    Tanggal: {task.dueDate}
                  </span>
                )}
                {scheduled ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-status-ok-soft px-2 py-0.5 font-semibold text-status-ok tabular-nums-wedding">
                    <CalendarIcon className="h-3 w-3 shrink-0" />
                    <span>
                      {task.scheduledDate} · {task.startTime}
                      {task.endTime ? `–${task.endTime}` : ""}
                    </span>
                  </span>
                ) : (
                  <span className="rounded-full bg-surface px-2 py-0.5 font-medium text-muted-foreground">
                    Belum Terjadwal
                  </span>
                )}
              </div>

              {/* Kontrol status & penjadwalan */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <select
                  value={taskStatus}
                  onChange={(e) =>
                    onChangeStatus(task.id, e.target.value as ActivityStatus)
                  }
                  aria-label={`Status tugas ${task.title}`}
                  className={`min-w-0 shrink-0 rounded-full px-2.5 py-1 text-[11px] font-semibold outline-none transition-colors ${STATUS_BADGE_CLASS[taskStatus]}`}
                >
                  <option value="Belum Dimulai">Belum Dimulai</option>
                  <option value="Sedang Dikerjakan">Sedang Dikerjakan</option>
                  <option value="Selesai">Selesai</option>
                </select>

                <motion.button
                  type="button"
                  onClick={() => setSchedulingTask(task)}
                  whileTap={{ scale: 0.96 }}
                  transition={MOTION_TRANSITIONS.micro}
                  className="shrink-0 whitespace-nowrap rounded-full border border-border bg-surface px-2.5 py-1 text-[11px] font-semibold text-foreground transition hover:bg-surface-muted"
                >
                  {scheduled ? "Edit Jadwal" : "Jadwalkan"}
                </motion.button>
              </div>
            </div>

            {/* Integrasi Anggaran */}
            <div className="mt-auto flex flex-col gap-2 border-t border-divider pt-2 text-[11px]">
              {hasTaskBudget ? (
                <>
                  <div className="flex flex-wrap items-center justify-between gap-1.5">
                    <div className="flex min-w-0 flex-wrap items-center gap-1.5">
                      <StatusPill
                        tone={
                          taskPaymentStatus === "Lunas"
                            ? "ok"
                            : taskPaymentStatus === "Sebagian"
                              ? "warning"
                              : "muted"
                        }
                      >
                        {taskPaymentStatus}
                      </StatusPill>
                      <span className="font-semibold text-foreground tabular-nums-wedding">
                        {formatRupiah(effectiveEstimate)}
                      </span>
                    </div>
                    <span className="text-[11px] text-secondary-foreground tabular-nums-wedding">
                      Dibayar {formatRupiah(taskPaidAmount)} • Sisa{" "}
                      {formatRupiah(taskRemainingAmount)}
                    </span>
                  </div>

                  {task.budgetNotes && (
                    <p className="break-words text-[11px] text-muted-foreground">
                      {task.budgetNotes}
                    </p>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={onGoToAnggaran}
                      className="text-[11px] font-semibold text-primary underline hover:opacity-80"
                    >
                      Lihat Anggaran
                    </button>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <motion.button
                        type="button"
                        onClick={() => setLinkingTask(task)}
                        whileTap={{ scale: 0.96 }}
                        transition={MOTION_TRANSITIONS.micro}
                        className="rounded-full border border-border bg-surface px-2.5 py-0.5 text-[11px] font-semibold text-foreground hover:bg-surface-muted"
                      >
                        Ubah
                      </motion.button>
                      <button
                        type="button"
                        onClick={() => onDisconnectTaskBudget(task.id)}
                        className="rounded-full px-2 py-0.5 text-[11px] font-medium text-muted-foreground hover:bg-accent-rose-soft hover:text-accent-rose"
                      >
                        Putuskan
                      </button>
                    </div>
                  </div>
                </>
              ) : (
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[11px] text-muted-foreground">
                    Anggaran: Belum terhubung
                  </span>
                  <motion.button
                    type="button"
                    onClick={() => setLinkingTask(task)}
                    whileTap={{ scale: 0.96 }}
                    transition={MOTION_TRANSITIONS.micro}
                    className="shrink-0 rounded-full border border-border bg-surface px-2.5 py-1 text-[11px] font-semibold text-foreground transition hover:bg-surface-muted"
                  >
                    + Hubungkan Anggaran
                  </motion.button>
                </div>
              )}
            </div>
          </div>
        )}
      </motion.div>
    );
  };

  const categoryTasks = selectedCategory
    ? tasks.filter((t) => t.category === selectedCategory)
    : [];
  const filteredTasks = selectedCategory
    ? categoryTasks.filter((t) =>
      assigneeFilter === "Semua" ? true : t.assignee === assigneeFilter
    )
    : [];
  const countByAssignee = (assignee: Assignee) =>
    categoryTasks.filter((t) => t.assignee === assignee).length;

  const allFilteredTasks = filterAllTasks(tasks);

  return (
    <>
      <ScheduleModal
        task={schedulingTask}
        onCancel={() => setSchedulingTask(null)}
        onSave={(id, payload) => {
          onScheduleTask(id, payload);
          setSchedulingTask(null);
        }}
      />

      <LinkBudgetModal
        task={linkingTask}
        budgets={budgets}
        payments={payments}
        onCancel={() => setLinkingTask(null)}
        onConfirm={(id, payload) => {
          onSaveTaskBudget(id, payload);
          setLinkingTask(null);
        }}
      />

      <AnimatePresence mode="wait" initial={false}>
        {selectedCategory ? (
          <motion.div
            key={`cat-${selectedCategory}`}
            variants={pageVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            className="space-y-6"
          >
            {/* Category Header */}
            <SectionPanel className="!p-4 sm:!p-5">
              <div>
                <h2 className="font-serif text-xl font-medium text-foreground">
                  {selectedCategory}
                </h2>
                <p className="mt-1 text-xs text-secondary-foreground">
                  {categoryTasks.filter((t) => t.status === "Selesai").length} dari{" "}
                  {categoryTasks.length} tugas selesai
                </p>
              </div>
            </SectionPanel>

            {/* Task List Card */}
            <SectionPanel className="!p-3.5 sm:!p-5">
              <LayoutGroup id="aktivitas-assignee-tabs">
                <div
                  className="-mx-1 flex flex-nowrap items-center gap-1.5 overflow-x-auto px-1 py-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
                  role="tablist"
                  aria-label="Filter penanggung jawab tugas"
                >
                {(
                  [
                    { key: "Semua", label: `Semua (${categoryTasks.length})` },
                    { key: "Adam", label: `Tugas Adam (${countByAssignee("Adam")})` },
                    { key: "Hawa", label: `Tugas Hawa (${countByAssignee("Hawa")})` },
                    {
                      key: "Bersama",
                      label: `Tugas Bersama (${countByAssignee("Bersama")})`,
                    },
                  ] as const
                ).map((pill) => {
                  const isSelected = assigneeFilter === pill.key;
                  return (
                    <motion.button
                      key={pill.key}
                      type="button"
                      role="tab"
                      aria-selected={isSelected}
                      onClick={() => setAssigneeFilter(pill.key)}
                      whileTap={{ scale: 0.97 }}
                      transition={MOTION_TRANSITIONS.micro}
                      className={`relative shrink-0 whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${isSelected
                        ? "text-primary-foreground"
                        : "bg-surface-muted text-secondary-foreground hover:text-foreground"
                        }`}
                    >
                      {isSelected && (
                        <motion.span
                          layoutId="aktivitas-assignee-pill"
                          transition={MOTION_SPRINGS.snappy}
                          className="absolute inset-0 rounded-full bg-primary"
                          aria-hidden="true"
                        />
                      )}
                      <span className="relative z-10">{pill.label}</span>
                    </motion.button>
                  );
                })}
              </div>
              </LayoutGroup>

              <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2 sm:gap-3">
                <AnimatePresence initial={false}>
                  {filteredTasks.map(renderTaskCard)}
                </AnimatePresence>

                {filteredTasks.length === 0 && (
                  <div className="col-span-full py-10 text-center">
                    <p className="text-sm text-secondary-foreground">
                      Belum ada tugas di kategori {selectedCategory}. Gunakan
                      tombol (+) untuk menambahkan tugas baru.
                    </p>
                  </div>
                )}
              </div>
            </SectionPanel>
          </motion.div>
        ) : (
          <motion.div
            key="level-1"
            variants={pageVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            className="space-y-5"
          >
            {/* Progress Aktivitas */}
            <SectionPanel variant="warm">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-xs text-secondary-foreground">Progress Aktivitas</p>
                  <p className="mt-1 font-serif text-3xl font-normal text-primary tabular-nums-wedding">
                    <AnimatedPercentage
                      key={progressReplayKey}
                      value={overallPct}
                    />
                  </p>
                </div>
                <div className="flex flex-wrap gap-2 text-xs">
                  <StatusPill tone="muted">
                    <AnimatedNumber
                      value={completedTotal}
                      formatter={(v) => String(Math.round(v))}
                    />
                    /
                    <AnimatedNumber
                      value={totalCount}
                      formatter={(v) => String(Math.round(v))}
                    />{" "}
                    selesai
                  </StatusPill>
                  <StatusPill tone="ok">
                    <AnimatedNumber
                      value={scheduledCount}
                      formatter={(v) => String(Math.round(v))}
                    />{" "}
                    terjadwal
                  </StatusPill>
                  <StatusPill tone="warning">
                    <AnimatedNumber
                      value={unscheduledCount}
                      formatter={(v) => String(Math.round(v))}
                    />{" "}
                    belum terjadwal
                  </StatusPill>
                </div>
              </div>
              <div className="mt-3">
                <ProgressTrack
                  key={progressReplayKey}
                  value={overallPct}
                  variant="solid"
                  size="sm"
                  className="!bg-border"
                />
              </div>
            </SectionPanel>

            {/* Daftar Aktivitas */}
            <SectionPanel>
              <AnimatePresence mode="wait" initial={false}>
                {!showCategorySearch ? (
                  <motion.div
                    key="header-bar"
                    initial={{ opacity: 0, y: 3 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -3 }}
                    transition={MOTION_TRANSITIONS.listItem}
                    className="flex w-full min-w-0 items-center gap-2 overflow-x-auto"
                  >
                    {/* JUDUL */}
                    <div className="shrink-0">
                      <h2 className="whitespace-nowrap font-serif text-base font-medium text-foreground sm:text-lg">
                        Daftar Aktivitas
                      </h2>
                      <p className="whitespace-nowrap text-[10px] text-secondary-foreground sm:text-xs">
                        {categories.length} kategori • {totalCount} aktivitas
                      </p>
                    </div>

                    {/* TOMBOL KANAN */}
                    <div className="ml-auto flex shrink-0 items-center gap-1.5">
                      {viewMode === "categories" && (
                        <>
                          <motion.button
                            type="button"
                            onClick={() => setShowCategorySearch(true)}
                            aria-label="Cari kategori"
                            title="Cari kategori"
                            whileTap={{ scale: 0.92 }}
                            transition={MOTION_TRANSITIONS.micro}
                            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-secondary-foreground transition hover:bg-surface-muted hover:text-foreground sm:h-9 sm:w-9"
                          >
                            <svg
                              viewBox="0 0 24 24"
                              className="h-4 w-4 sm:h-5 sm:w-5"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            >
                              <circle cx="11" cy="11" r="8" />
                              <path d="m21 21-4.3-4.3" />
                            </svg>
                          </motion.button>
                        </>
                      )}

                      {/* TAB */}
                      <LayoutGroup id="aktivitas-viewmode-tabs">
                        <div className="flex shrink-0 rounded-full border border-border bg-surface-subtle p-0.5 sm:p-1">
                        <button
                          type="button"
                          onClick={() => {
                            setViewMode("categories");
                            setShowCategorySearch(false);
                          }}
                          className={`relative whitespace-nowrap rounded-full px-2.5 py-1 text-[10px] font-semibold transition-colors sm:px-3 sm:py-1.5 sm:text-xs ${viewMode === "categories"
                            ? "text-primary-foreground"
                            : "text-secondary-foreground hover:text-foreground"
                            }`}
                        >
                          {viewMode === "categories" && (
                            <motion.span
                              layoutId="aktivitas-viewmode-pill"
                              transition={MOTION_SPRINGS.snappy}
                              className="absolute inset-0 rounded-full bg-primary"
                              aria-hidden="true"
                            />
                          )}
                          <span className="relative z-10">Per Kategori</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            setViewMode("all");
                            setShowCategorySearch(false);
                          }}
                          className={`relative whitespace-nowrap rounded-full px-2.5 py-1 text-[10px] font-semibold transition-colors sm:px-3 sm:py-1.5 sm:text-xs ${viewMode === "all"
                            ? "text-primary-foreground"
                            : "text-secondary-foreground hover:text-foreground"
                            }`}
                        >
                          {viewMode === "all" && (
                            <motion.span
                              layoutId="aktivitas-viewmode-pill"
                              transition={MOTION_SPRINGS.snappy}
                              className="absolute inset-0 rounded-full bg-primary"
                              aria-hidden="true"
                            />
                          )}
                          <span className="relative z-10">Semua Aktivitas</span>
                        </button>
                      </div>
                      </LayoutGroup>
                    </div>
                  </motion.div>
                ) : (
                  <motion.div
                    key="search-bar"
                    initial={{ opacity: 0, y: 3 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -3 }}
                    transition={MOTION_TRANSITIONS.listItem}
                    className="flex w-full min-w-0 items-center gap-2.5 rounded-full border border-primary/40 bg-surface-subtle px-4 py-2"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      className="h-4 w-4 shrink-0 text-accent-sage"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <circle cx="11" cy="11" r="8" />
                      <path d="m21 21-4.3-4.3" />
                    </svg>

                    <input
                      type="text"
                      autoFocus
                      value={categorySearch}
                      onChange={(e) => setCategorySearch(e.target.value)}
                      placeholder="Cari kategori..."
                      className="w-full min-w-0 bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground"
                    />

                    <motion.button
                      type="button"
                      onClick={() => {
                        setCategorySearch("");
                        setShowCategorySearch(false);
                      }}
                      aria-label="Tutup pencarian"
                      whileTap={{ scale: 0.92 }}
                      transition={MOTION_TRANSITIONS.micro}
                      className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs text-secondary-foreground hover:bg-surface-muted"
                    >
                      ✕
                    </motion.button>
                  </motion.div>
                )}
              </AnimatePresence>

              <AnimatePresence mode="wait" initial={false}>
                {viewMode === "categories" ? (
                  <motion.div
                    key="view-categories"
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={MOTION_TRANSITIONS.listItem}
                    className="mt-4 grid grid-cols-1 gap-2.5 min-[360px]:grid-cols-2 sm:gap-3"
                  >
                    <AnimatePresence initial={false}>
                      {filteredCategories.map((cat) => {
                        const catTasks = tasks.filter((t) => t.category === cat);
                        const isAllCompleted =
                          catTasks.length > 0 &&
                          catTasks.every((t) => t.status === "Selesai");
                        const isEditing = editingCategory === cat;

                        return (
                          <motion.div
                            key={cat}
                            variants={listItemVariants}
                            initial="initial"
                            animate="animate"
                            exit="exit"
                            className="h-full min-w-0"
                          >
                            {isEditing ? (
                              <form
                                onSubmit={(e) => handleRenameSubmit(e, cat)}
                                className="flex items-center gap-2 rounded-2xl border border-primary bg-surface-subtle p-3.5"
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
                                <button
                                  type="submit"
                                  className="rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground hover:bg-primary-hover"
                                >
                                  ✓
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setEditingCategory(null);
                                    setEditingCategoryInput("");
                                  }}
                                  className="rounded-lg border border-border bg-surface px-3 py-1.5 text-xs font-semibold text-secondary-foreground"
                                >
                                  ✕
                                </button>
                              </form>
                            ) : (
                              <motion.div
                                role="button"
                                tabIndex={0}
                                onClick={() => selectCategory(cat)}
                                onKeyDown={(e) => {
                                  if (e.key === "Enter" || e.key === " ") {
                                    e.preventDefault();
                                    selectCategory(cat);
                                  }
                                }}
                                whileHover={{
                                  y: -2,
                                  transition: MOTION_TRANSITIONS.micro,
                                }}
                                whileTap={{ scale: 0.99 }}
                                className={`flex h-full w-full min-w-0 cursor-pointer flex-col justify-between gap-2.5 rounded-2xl border border-border p-3 text-left transition hover:border-accent-sage sm:p-3.5 ${isAllCompleted
                                  ? "bg-status-ok-soft/35"
                                  : "bg-surface-subtle hover:bg-surface-muted/50"
                                  }`}
                              >
                                <div className="w-full min-w-0">
                                  <h3
                                    className={`w-full break-words text-xs font-bold leading-snug tracking-wide uppercase ${isAllCompleted
                                      ? "text-muted-foreground line-through"
                                      : "text-foreground"
                                      }`}
                                  >
                                    {cat}
                                  </h3>
                                  <p className="mt-1 text-[11px] leading-snug text-secondary-foreground">
                                    {isAllCompleted
                                      ? "Semua tugas selesai"
                                      : "Lihat daftar & kelola tugas"}
                                  </p>
                                </div>

                                <div className="mt-auto flex w-full min-w-0 items-center justify-between gap-1">
                                  <StatusPill
                                    tone={isAllCompleted ? "ok" : "warning"}
                                    className="px-2 py-0.5 text-[11px]"
                                  >
                                    {isAllCompleted
                                      ? `✓ ${catTasks.length} tugas`
                                      : `${catTasks.length} tugas`}
                                  </StatusPill>
                                  <div className="flex shrink-0 items-center gap-0.5">
                                    <button
                                      type="button"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        setEditingCategory(cat);
                                        setEditingCategoryInput(cat);
                                      }}
                                      aria-label={`Edit kolom ${cat}`}
                                      title="Edit nama kolom"
                                      className="flex h-7 w-7 items-center justify-center rounded-lg text-secondary-foreground transition hover:bg-surface-muted hover:text-foreground"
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
                                      className="flex h-7 w-7 items-center justify-center rounded-lg text-muted-foreground transition hover:bg-accent-rose-soft hover:text-accent-rose"
                                    >
                                      <TrashIcon className="h-3.5 w-3.5" />
                                    </button>
                                    <span
                                      className="pl-0.5 text-xs text-secondary-foreground"
                                      aria-hidden="true"
                                    >
                                      ›
                                    </span>
                                  </div>
                                </div>
                              </motion.div>
                            )}
                          </motion.div>
                        );
                      })}
                    </AnimatePresence>
                    {filteredCategories.length === 0 && (
                      <p className="col-span-full py-6 text-center text-xs text-muted-foreground">
                        Kategori tidak ditemukan.
                      </p>
                    )}
                  </motion.div>
                ) : (
                  <motion.div
                    key="view-all"
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={MOTION_TRANSITIONS.listItem}
                    className="mt-4 space-y-3.5"
                  >
                    {/* 8 Filters — Satu baris horizontal scroll halus */}
                    <LayoutGroup id="aktivitas-all-filter-tabs">
                      <div
                        className="-mx-1 flex flex-nowrap items-center gap-1.5 overflow-x-auto px-1 py-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
                        role="tablist"
                        aria-label="Filter semua aktivitas"
                      >
                        {ACTIVITY_FILTERS.map((f) => {
                          const isSelected = activityFilter === f;
                          return (
                            <motion.button
                              key={f}
                              type="button"
                              role="tab"
                              aria-selected={isSelected}
                              onClick={() => setActivityFilter(f)}
                              whileTap={{ scale: 0.97 }}
                              transition={MOTION_TRANSITIONS.micro}
                              className={`relative shrink-0 whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${isSelected
                                ? "text-primary-foreground"
                                : "bg-surface-muted text-secondary-foreground hover:text-foreground"
                                }`}
                            >
                              {isSelected && (
                                <motion.span
                                  layoutId="aktivitas-all-filter-pill"
                                  transition={MOTION_SPRINGS.snappy}
                                  className="absolute inset-0 rounded-full bg-primary"
                                  aria-hidden="true"
                                />
                              )}
                              <span className="relative z-10">{f}</span>
                            </motion.button>
                          );
                        })}
                      </div>
                    </LayoutGroup>

                    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 sm:gap-3">
                      <AnimatePresence initial={false}>
                        {allFilteredTasks.map(renderTaskCard)}
                      </AnimatePresence>
                      {allFilteredTasks.length === 0 && (
                        <p className="col-span-full py-8 text-center text-xs text-muted-foreground">
                          Tidak ada aktivitas pada filter &ldquo;{activityFilter}
                          &rdquo;.
                        </p>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </SectionPanel>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

/* ---------------- JADWAL ---------------- */
type JadwalViewProps = {
  coupleName: string;
  weddingDate: string;
  progressReplayKey?: number;
  taskCategories: string[];
  tasks: TaskItem[];
  onChangeStatus: (id: string, status: ActivityStatus) => void;
  onScheduleTask: (taskId: string, payload: SchedulePayload) => void;
  onClearSchedule: (taskId: string) => void;
  onAddScheduledAgenda: (payload: {
    title: string;
    category: string;
    assignee: Assignee;
    scheduledDate: string;
    startTime: string;
    endTime?: string;
    location?: string;
  }) => void;
  onSelectMenu: (menu: MenuKey) => void;
  onShowToast: (message: string) => void;
  onBack?: () => void;
  backLabel?: string;
};

const KALENDER_MONTH_NAMES = [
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
];

const KALENDER_SHORT_MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "Mei",
  "Jun",
  "Jul",
  "Agu",
  "Sep",
  "Okt",
  "Nov",
  "Des",
];

const WEEKDAY_LABELS = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"];

const STATUS_PILL_TONE: Record<ActivityStatus, "muted" | "warning" | "ok"> = {
  "Belum Dimulai": "muted",
  "Sedang Dikerjakan": "warning",
  Selesai: "ok",
};

function parseDateParts(dateStr: string): { year: number; month: number; day: number } | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr.trim());
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]) - 1;
  const day = Number(match[3]);
  if (!Number.isFinite(year) || month < 0 || month > 11 || day < 1 || day > 31) {
    return null;
  }
  return { year, month, day };
}

function formatDateBadgeLabel(dateStr: string): string {
  const parts = parseDateParts(dateStr);
  if (!parts) return dateStr;
  return `${parts.day} ${KALENDER_SHORT_MONTHS[parts.month]} ${parts.year}`;
}

type TimelineEntry =
  | {
    kind: "milestone";
    id: string;
    date: string;
    day: number;
    title: string;
  }
  | {
    kind: "task";
    id: string;
    date: string;
    day: number;
    startTime: string;
    task: TaskItem;
  };

export function JadwalView({
  coupleName,
  weddingDate,
  progressReplayKey = 0,
  tasks,
  onChangeStatus,
  onScheduleTask,
  onClearSchedule,
  onSelectMenu,
  onShowToast,
  onBack,
  backLabel = "Kembali ke Beranda",
}: JadwalViewProps) {
  const prefersReducedMotion = useReducedMotion();
  const [modalTask, setModalTask] = useState<TaskItem | null>(null);
  const [confirmClearTask, setConfirmClearTask] = useState<TaskItem | null>(null);
  const [showAllUnscheduled, setShowAllUnscheduled] = useState(false);

  const scheduledTasks = useMemo(
    () =>
      tasks
        .filter(isTaskScheduled)
        .sort((a, b) => {
          const dateCmp = (a.scheduledDate ?? "").localeCompare(
            b.scheduledDate ?? ""
          );
          if (dateCmp !== 0) return dateCmp;
          return (a.startTime ?? "").localeCompare(b.startTime ?? "");
        }),
    [tasks]
  );

  const unscheduledTasks = useMemo(
    () => tasks.filter((t) => !isTaskScheduled(t)),
    [tasks]
  );

  const totalCount = tasks.length;
  const completedCount = useMemo(
    () => tasks.filter((t) => t.status === "Selesai").length,
    [tasks]
  );
  const overallPct =
    totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  // Inisialisasi bulan/tanggal aktif dari weddingDate, jadwal pertama, atau tanggal hari ini
  const initialFocus = useMemo(() => {
    const parsedWedding = weddingDate ? parseDateParts(weddingDate) : null;
    if (parsedWedding) return parsedWedding;
    const firstScheduled = scheduledTasks[0]?.scheduledDate
      ? parseDateParts(scheduledTasks[0].scheduledDate)
      : null;
    if (firstScheduled) return firstScheduled;
    const now = new Date();
    return {
      year: now.getFullYear(),
      month: now.getMonth(),
      day: now.getDate(),
    };
  }, [weddingDate, scheduledTasks]);

  const [currentYear, setCurrentYear] = useState(initialFocus.year);
  const [currentMonth, setCurrentMonth] = useState(initialFocus.month);
  const [selectedDay, setSelectedDay] = useState<number>(initialFocus.day);

  const monthPrefix = `${currentYear}-${String(currentMonth + 1).padStart(2, "0")}-`;
  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
  const mondayFirstOffset =
    (new Date(currentYear, currentMonth, 1).getDay() + 6) % 7;

  const weddingParts = weddingDate ? parseDateParts(weddingDate) : null;
  const weddingInCurrentMonth =
    weddingParts &&
      weddingParts.year === currentYear &&
      weddingParts.month === currentMonth
      ? weddingParts.day
      : null;

  const monthTasks = useMemo(
    () =>
      scheduledTasks.filter((t) =>
        (t.scheduledDate ?? "").startsWith(monthPrefix)
      ),
    [scheduledTasks, monthPrefix]
  );

  const daysWithEvents = useMemo(() => {
    const map = new Map<number, TaskItem[]>();
    for (const item of monthTasks) {
      const dayNum = Number((item.scheduledDate ?? "").slice(8, 10));
      if (!Number.isFinite(dayNum)) continue;
      const existing = map.get(dayNum);
      if (existing) {
        existing.push(item);
      } else {
        map.set(dayNum, [item]);
      }
    }
    return map;
  }, [monthTasks]);

  const clampedSelectedDay = Math.min(Math.max(selectedDay, 1), daysInMonth);
  const selectedDateStr = `${monthPrefix}${String(clampedSelectedDay).padStart(2, "0")}`;

  const selectedDayTasks = useMemo(
    () => monthTasks.filter((t) => t.scheduledDate === selectedDateStr),
    [monthTasks, selectedDateStr]
  );

  const timelineGroups = useMemo(() => {
    const groupsMap = new Map<
      string,
      { key: string; label: string; entries: TimelineEntry[] }
    >();

    const ensureGroup = (dateStr: string) => {
      const parts = parseDateParts(dateStr);
      if (!parts) return null;
      const monthKey = `${parts.year}-${String(parts.month + 1).padStart(2, "0")}`;
      let group = groupsMap.get(monthKey);
      if (!group) {
        group = {
          key: monthKey,
          label: `${KALENDER_MONTH_NAMES[parts.month]} ${parts.year}`,
          entries: [],
        };
        groupsMap.set(monthKey, group);
      }
      return { group, parts };
    };

    for (const task of scheduledTasks) {
      if (!task.scheduledDate) continue;
      const resolved = ensureGroup(task.scheduledDate);
      if (!resolved) continue;
      resolved.group.entries.push({
        kind: "task",
        id: task.id,
        date: task.scheduledDate,
        day: resolved.parts.day,
        startTime: task.startTime ?? "",
        task,
      });
    }

    if (weddingDate) {
      const resolved = ensureGroup(weddingDate);
      if (resolved) {
        resolved.group.entries.push({
          kind: "milestone",
          id: "wedding-milestone",
          date: weddingDate,
          day: resolved.parts.day,
          title: `Hari Pernikahan ${coupleName}`,
        });
      }
    }

    return Array.from(groupsMap.values())
      .sort((a, b) => a.key.localeCompare(b.key))
      .map((group) => ({
        ...group,
        entries: [...group.entries].sort((a, b) => {
          const dateCmp = a.date.localeCompare(b.date);
          if (dateCmp !== 0) return dateCmp;
          if (a.kind === "milestone" && b.kind !== "milestone") return -1;
          if (b.kind === "milestone" && a.kind !== "milestone") return 1;
          const timeA = a.kind === "task" ? a.startTime : "";
          const timeB = b.kind === "task" ? b.startTime : "";
          return timeA.localeCompare(timeB);
        }),
      }));
  }, [coupleName, scheduledTasks, weddingDate]);

  const handlePrevMonth = () => {
    if (currentMonth === 0) {
      setCurrentYear((y) => y - 1);
      setCurrentMonth(11);
    } else {
      setCurrentMonth((m) => m - 1);
    }
    setSelectedDay(1);
  };

  const handleNextMonth = () => {
    if (currentMonth === 11) {
      setCurrentYear((y) => y + 1);
      setCurrentMonth(0);
    } else {
      setCurrentMonth((m) => m + 1);
    }
    setSelectedDay(1);
  };

  const handleJumpHariH = () => {
    if (!weddingParts) {
      onShowToast("Tanggal pernikahan belum diatur di Pengaturan");
      return;
    }
    setCurrentYear(weddingParts.year);
    setCurrentMonth(weddingParts.month);
    setSelectedDay(weddingParts.day);
    onShowToast("Menampilkan tanggal Hari-H");
  };

  const visibleUnscheduled = showAllUnscheduled
    ? unscheduledTasks
    : unscheduledTasks.slice(0, 6);

  return (
    <div className="space-y-4 sm:space-y-5">
      <ScheduleModal
        task={modalTask}
        onCancel={() => setModalTask(null)}
        onSave={(id, payload) => {
          onScheduleTask(id, payload);
          setModalTask(null);
          onShowToast("Jadwal diperbarui");
        }}
      />

      <ConfirmDeleteScheduleModal
        task={confirmClearTask}
        onCancel={() => setConfirmClearTask(null)}
        onConfirm={() => {
          if (confirmClearTask) {
            onClearSchedule(confirmClearTask.id);
            onShowToast("Jadwal dihapus");
          }
          setConfirmClearTask(null);
        }}
      />

      {/* 1. Page Header */}
      <header className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
        <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
          {onBack && <BackButton onClick={onBack} label={backLabel} />}
          <div className="min-w-0 flex-1">
            <h1 className="font-serif text-lg font-normal leading-tight tracking-[-0.2px] text-foreground break-words sm:text-[28px]">
              Jadwal Persiapan Pernikahan
            </h1>
            <p className="mt-0.5 max-w-full break-words text-xs leading-4 text-secondary-foreground sm:text-[13px] [overflow-wrap:anywhere]">
              Timeline agenda, progres persiapan, dan kalender hari bahagia
            </p>
          </div>
        </div>
      </header>

      {/* 2. Progress Overview */}
      <SectionPanel
        variant="warm"
        ariaLabel="Ringkasan progres jadwal"
        className="!p-3.5 sm:!p-4"
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-baseline gap-2">
            <p className="font-serif text-2xl font-normal leading-none text-primary tabular-nums-wedding sm:text-[28px]">
              <AnimatedPercentage key={progressReplayKey} value={overallPct} />
            </p>
            <p className="text-xs font-medium text-secondary-foreground">
              Progress keseluruhan
            </p>
          </div>

          <StatusPill tone={overallPct >= 50 ? "ok" : "warning"}>
            {completedCount}/{totalCount} selesai
          </StatusPill>
        </div>

        <div className="mt-2.5">
          <ProgressTrack
            key={progressReplayKey}
            value={overallPct}
            variant="solid"
            size="sm"
            className="!bg-border"
          />
        </div>

        <div className="mt-2.5 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {[
            {
              label: "Total aktivitas",
              value: totalCount,
              accent: "text-foreground",
            },
            {
              label: "Terjadwal",
              value: scheduledTasks.length,
              accent: "text-primary",
            },
            {
              label: "Belum terjadwal",
              value: unscheduledTasks.length,
              accent: "text-accent-gold",
            },
            {
              label: "Selesai",
              value: completedCount,
              accent: "text-status-ok",
            },
          ].map((stat) => (
            <div
              key={stat.label}
              className="flex items-baseline justify-between gap-2 rounded-xl border border-border bg-surface/85 px-2.5 py-2 sm:block"
            >
              <p className="truncate text-[11px] text-secondary-foreground sm:order-2">
                {stat.label}
              </p>
              <p
                className={`font-serif text-lg font-medium leading-none tabular-nums-wedding sm:mb-0.5 ${stat.accent}`}
              >
                <AnimatedNumber
                  value={stat.value}
                  formatter={(v) => String(Math.round(v))}
                />
              </p>
            </div>
          ))}
        </div>
      </SectionPanel>

      {/* 3. Timeline Jadwal */}
      <SectionPanel
        ariaLabel="Timeline jadwal persiapan"
        className="!p-3 sm:!p-4"
      >
        <div className="flex items-center justify-between gap-2 border-b border-divider pb-2.5">
          <div className="min-w-0">
            <h2 className="font-serif text-[17px] font-medium leading-snug text-foreground">
              Timeline Jadwal
            </h2>
            <p className="text-xs text-secondary-foreground">
              Dikelompokkan per bulan hingga hari pernikahan
            </p>
          </div>
          <StatusPill tone="muted" className="shrink-0">
            {scheduledTasks.length} terjadwal
          </StatusPill>
        </div>

        {timelineGroups.length > 0 ? (
          <div className="mt-3 space-y-4">
            {timelineGroups.map((group) => (
              <div key={group.key} className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-1.5">
                    <CalendarDays
                      className="h-3.5 w-3.5 shrink-0 text-primary"
                      strokeWidth={1.8}
                      aria-hidden="true"
                    />
                    <h3 className="truncate text-xs font-semibold tracking-wide text-foreground uppercase">
                      {group.label}
                    </h3>
                  </div>
                  <span className="shrink-0 text-[11px] font-medium text-secondary-foreground tabular-nums-wedding">
                    {group.entries.length} agenda
                  </span>
                </div>

                <ul className="relative space-y-2.5 before:absolute before:bottom-3 before:left-[15px] before:top-3 before:w-[1.5px] before:bg-border">
                  {group.entries.map((entry, entryIdx) => {
                    const revealTransition = prefersReducedMotion
                      ? { duration: 0 }
                      : {
                          ...MOTION_TRANSITIONS.listItem,
                          delay: Math.min(entryIdx * 0.04, 0.2),
                        };

                    if (entry.kind === "milestone") {
                      return (
                        <motion.li
                          key={entry.id}
                          initial={
                            prefersReducedMotion
                              ? false
                              : { opacity: 0, y: 8 }
                          }
                          whileInView={{ opacity: 1, y: 0 }}
                          viewport={{ once: true, amount: "some" }}
                          transition={revealTransition}
                          className="relative flex items-start gap-2.5"
                        >
                          <span className="relative z-10 mt-1 grid h-8 w-8 shrink-0 place-items-center rounded-full border border-accent-gold bg-surface font-serif text-xs font-semibold italic text-[#5C4212] shadow-2xs dark:text-[#F4E9D0] tabular-nums-wedding">
                            {entry.day}
                          </span>

                          <div className="min-w-0 flex-1 rounded-xl border border-accent-gold/60 bg-accent-gold-soft/55 px-3 py-2.5 dark:bg-accent-gold-soft/35">
                            <div className="flex flex-wrap items-center justify-between gap-1.5">
                              <p className="min-w-0 flex-1 break-words text-[13.5px] font-semibold leading-snug text-foreground">
                                {entry.title}
                              </p>
                              <StatusPill tone="primary" className="shrink-0">
                                Milestone Hari-H
                              </StatusPill>
                            </div>
                            <p className="mt-1 text-[11.5px] text-secondary-foreground">
                              {formatDateBadgeLabel(entry.date)} · Acara utama pernikahan
                            </p>
                          </div>
                        </motion.li>
                      );
                    }

                    const item = entry.task;
                    const taskStatus: ActivityStatus =
                      item.status ?? (item.done ? "Selesai" : "Belum Dimulai");
                    const isDone = taskStatus === "Selesai";
                    const timeRange = item.startTime
                      ? `${item.startTime}${item.endTime ? `–${item.endTime}` : ""} WIB`
                      : "Waktu belum diatur";
                    const extraDescription =
                      item.notes?.trim() || item.description?.trim();

                    return (
                      <motion.li
                        key={item.id}
                        initial={
                          prefersReducedMotion
                            ? false
                            : { opacity: 0, y: 8 }
                        }
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, amount: "some" }}
                        transition={revealTransition}
                        className="relative flex items-start gap-2.5"
                      >
                        <button
                          type="button"
                          onClick={() =>
                            onChangeStatus(
                              item.id,
                              isDone ? "Belum Dimulai" : "Selesai"
                            )
                          }
                          aria-label={
                            isDone
                              ? `Tandai ${item.title} belum selesai`
                              : `Tandai ${item.title} selesai`
                          }
                          title={
                            isDone ? "Tandai belum selesai" : "Tandai selesai"
                          }
                          className={`relative z-10 mt-1 grid h-8 w-8 shrink-0 place-items-center rounded-full border font-serif text-xs font-semibold italic leading-none transition tabular-nums-wedding ${isDone
                            ? "border-primary bg-primary text-primary-foreground"
                            : "border-accent-gold bg-accent-gold-soft text-[#5C4212] dark:text-[#F4E9D0]"
                            }`}
                        >
                          {entry.day}
                        </button>

                        <div
                          className={`min-w-0 flex-1 rounded-xl border border-border px-3 py-2.5 transition-colors ${isDone
                            ? "bg-status-ok-soft/30"
                            : "bg-surface-subtle"
                            }`}
                        >
                          {/* Baris atas: Judul aktivitas mendapat ruang lebar + tombol Edit & Hapus di kanan atas */}
                          <div className="flex items-start justify-between gap-2">
                            <p
                              className={`min-w-0 flex-1 break-words text-[13.5px] leading-snug ${isDone
                                ? "font-normal text-secondary-foreground line-through"
                                : "font-semibold text-foreground"
                                }`}
                            >
                              {item.title}
                            </p>

                            <div className="flex shrink-0 items-center gap-0.5">
                              <button
                                type="button"
                                onClick={() => setModalTask(item)}
                                aria-label={`Edit jadwal ${item.title}`}
                                title="Edit jadwal"
                                className="grid h-7 w-7 place-items-center rounded-lg text-secondary-foreground transition hover:bg-surface hover:text-foreground"
                              >
                                <EditIcon className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmClearTask(item)}
                                aria-label={`Hapus jadwal ${item.title}`}
                                title="Hapus jadwal"
                                className="grid h-7 w-7 place-items-center rounded-lg text-secondary-foreground transition hover:bg-accent-rose-soft hover:text-accent-rose"
                              >
                                <TrashIcon className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </div>

                          {/* Metadata sejajar dengan ikon kecil seragam */}
                          <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11.5px] text-secondary-foreground">
                            <span className="inline-flex items-center gap-1 tabular-nums-wedding">
                              <Clock
                                className="h-3 w-3 shrink-0 text-accent-sage"
                                aria-hidden="true"
                              />
                              <span>
                                {formatDateBadgeLabel(entry.date)} · {timeRange}
                              </span>
                            </span>

                            <span className="inline-flex items-center gap-1">
                              <User
                                className="h-3 w-3 shrink-0 text-accent-sage"
                                aria-hidden="true"
                              />
                              <span>{item.assignee}</span>
                            </span>

                            <span className="inline-flex items-center gap-1">
                              <Tag
                                className="h-3 w-3 shrink-0 text-accent-sage"
                                aria-hidden="true"
                              />
                              <span>{item.category}</span>
                            </span>

                            {taskStatus !== "Belum Dimulai" && (
                              <StatusPill
                                tone={STATUS_PILL_TONE[taskStatus]}
                                className="px-2 py-0.5 text-[10.5px]"
                              >
                                {taskStatus}
                              </StatusPill>
                            )}
                          </div>

                          {/* Lokasi & Deskripsi */}
                          {(item.location || extraDescription) && (
                            <div className="mt-1.5 space-y-0.5 border-t border-divider/60 pt-1.5 text-[11.5px] text-secondary-foreground">
                              {item.location && (
                                <p className="flex items-start gap-1.5">
                                  <MapPin
                                    className="mt-0.5 h-3 w-3 shrink-0 text-accent-sage"
                                    aria-hidden="true"
                                  />
                                  <span className="min-w-0 break-words">
                                    {item.location}
                                  </span>
                                </p>
                              )}
                              {extraDescription && (
                                <p className="line-clamp-2 break-words text-muted-foreground">
                                  {extraDescription}
                                </p>
                              )}
                            </div>
                          )}
                        </div>
                      </motion.li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </div>
        ) : (
          <div className="py-6 text-center">
            <p className="text-xs font-medium text-foreground">
              Belum ada aktivitas terjadwal
            </p>
            <p className="mt-0.5 text-[11px] text-secondary-foreground">
              Jadwalkan tugas di bawah atau tambah agenda lewat tombol (+).
            </p>
          </div>
        )}
      </SectionPanel>

      {/* 4. Tugas Belum Terjadwal */}
      <SectionPanel
        ariaLabel="Tugas belum terjadwal"
        className="!p-3.5 sm:!p-4"
      >
        <div className="flex items-center justify-between gap-2 border-b border-divider pb-2.5">
          <div className="min-w-0">
            <h2 className="font-serif text-[17px] font-medium leading-snug text-foreground">
              Tugas Belum Terjadwal
            </h2>
            <p className="text-xs text-secondary-foreground">
              Tetapkan tanggal agar tampil di timeline &amp; kalender
            </p>
          </div>
          <StatusPill tone={unscheduledTasks.length > 0 ? "warning" : "ok"}>
            {unscheduledTasks.length} tugas
          </StatusPill>
        </div>

        {unscheduledTasks.length > 0 ? (
          <>
            <ul className="mt-1 divide-y divide-border">
              {visibleUnscheduled.map((t) => (
                <li
                  key={t.id}
                  className="flex items-center justify-between gap-2.5 py-2"
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[13px] font-medium text-foreground">
                      {t.title}
                    </p>
                    <p className="truncate text-[11.5px] text-secondary-foreground">
                      {t.category} · {t.assignee}
                      {t.dueDate ? ` · Tanggal ${formatDateBadgeLabel(t.dueDate)}` : ""}
                    </p>
                  </div>
                  <motion.button
                    type="button"
                    onClick={() => setModalTask(t)}
                    whileTap={{ scale: 0.96 }}
                    transition={MOTION_TRANSITIONS.micro}
                    className="shrink-0 rounded-full bg-primary px-3 py-1 text-xs font-semibold text-primary-foreground transition hover:bg-primary-hover"
                  >
                    Jadwalkan
                  </motion.button>
                </li>
              ))}
            </ul>

            <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-divider pt-2">
              {unscheduledTasks.length > 6 ? (
                <button
                  type="button"
                  onClick={() => setShowAllUnscheduled((prev) => !prev)}
                  className="text-xs font-semibold text-primary hover:opacity-80"
                >
                  {showAllUnscheduled
                    ? "Tampilkan ringkas"
                    : `Lihat semua (${unscheduledTasks.length} tugas)`}
                </button>
              ) : (
                <span />
              )}
              <button
                type="button"
                onClick={() => onSelectMenu("aktivitas")}
                className="text-xs font-medium text-secondary-foreground transition hover:text-primary"
              >
                Kelola semua di Aktivitas →
              </button>
            </div>
          </>
        ) : (
          <div className="py-5 text-center">
            <p className="text-xs font-medium text-foreground">
              Semua aktivitas sudah memiliki jadwal
            </p>
          </div>
        )}
      </SectionPanel>

      {/* 5. Kalender Jadwal */}
      <SectionPanel
        ariaLabel="Kalender jadwal bulanan"
        className="!p-3.5 sm:!p-4"
      >
        <div className="mb-2.5 flex items-center justify-between gap-2 border-b border-divider pb-2.5">
          <div className="min-w-0">
            <h2 className="font-serif text-[17px] font-medium leading-snug text-foreground">
              Kalender Jadwal
            </h2>
            <p className="text-xs text-secondary-foreground">
              Ketuk tanggal untuk melihat agenda hari tersebut
            </p>
          </div>
          {weddingParts && (
            <button
              type="button"
              onClick={handleJumpHariH}
              className="shrink-0 rounded-full border border-border bg-surface-subtle px-3 py-1 text-xs font-semibold text-primary transition hover:border-accent-sage hover:bg-surface-muted"
            >
              Lihat Hari-H
            </button>
          )}
        </div>

        <div className="flex items-center justify-between gap-2">
          <motion.button
            type="button"
            onClick={handlePrevMonth}
            aria-label="Bulan sebelumnya"
            whileTap={{ scale: 0.95 }}
            transition={MOTION_TRANSITIONS.micro}
            className="grid h-8 w-8 place-items-center rounded-full border border-border bg-surface text-foreground transition hover:border-accent-sage"
          >
            <ChevronLeftIcon className="h-4 w-4" />
          </motion.button>

          <h3 className="font-serif text-[17px] font-medium leading-tight text-foreground">
            {KALENDER_MONTH_NAMES[currentMonth]} {currentYear}
          </h3>

          <motion.button
            type="button"
            onClick={handleNextMonth}
            aria-label="Bulan berikutnya"
            whileTap={{ scale: 0.95 }}
            transition={MOTION_TRANSITIONS.micro}
            className="grid h-8 w-8 place-items-center rounded-full border border-border bg-surface text-foreground transition hover:border-accent-sage"
          >
            <ChevronRightIcon className="h-4 w-4" />
          </motion.button>
        </div>

        <div className="mt-2 grid grid-cols-7 gap-1 text-center">
          {WEEKDAY_LABELS.map((dayLabel) => (
            <span
              key={dayLabel}
              className="py-1 text-[11px] font-semibold leading-none tracking-[0.1px] text-secondary-foreground"
            >
              {dayLabel}
            </span>
          ))}

          {Array.from({ length: mondayFirstOffset }).map((_, idx) => (
            <span key={`empty-${idx}`} aria-hidden="true" />
          ))}

          {Array.from({ length: daysInMonth }, (_, idx) => idx + 1).map(
            (dayNum) => {
              const isHariH = weddingInCurrentMonth === dayNum;
              const isSelected = clampedSelectedDay === dayNum;
              const hasEvent = daysWithEvents.has(dayNum);

              return (
                <button
                  key={dayNum}
                  type="button"
                  onClick={() => setSelectedDay(dayNum)}
                  aria-pressed={isSelected}
                  aria-label={`${dayNum} ${KALENDER_MONTH_NAMES[currentMonth]} ${currentYear}${isHariH ? " — Hari-H" : ""}${hasEvent ? " (ada agenda)" : ""}`}
                  className={`relative mx-auto grid h-9 w-9 place-items-center rounded-full text-[13px] transition-transform duration-150 active:scale-95 tabular-nums-wedding sm:w-10 ${isHariH
                    ? "bg-primary font-semibold text-primary-foreground"
                    : isSelected
                      ? "bg-surface-muted font-semibold text-foreground ring-2 ring-accent-gold"
                      : "text-foreground hover:bg-surface-muted"
                    } ${isSelected && isHariH ? "ring-2 ring-accent-gold" : ""}`}
                >
                  <span>{dayNum}</span>
                  {hasEvent && !isHariH && (
                    <span
                      className="absolute bottom-1 h-1 w-1 rounded-full bg-accent-gold"
                      aria-hidden="true"
                    />
                  )}
                </button>
              );
            }
          )}
        </div>

        {/* Daftar Aktivitas Berdasarkan Tanggal Terpilih */}
        <div className="mt-3 border-t border-divider pt-3">
          <div className="mb-2 flex items-center justify-between gap-2">
            <h3 className="text-xs font-semibold text-foreground">
              Agenda {clampedSelectedDay} {KALENDER_MONTH_NAMES[currentMonth]}{" "}
              {currentYear}
            </h3>
            <span className="text-[11px] text-secondary-foreground tabular-nums-wedding">
              {selectedDayTasks.length +
                (weddingInCurrentMonth === clampedSelectedDay ? 1 : 0)}{" "}
              item
            </span>
          </div>

          <ul className="divide-y divide-border rounded-xl border border-border bg-surface-subtle">
            {weddingInCurrentMonth === clampedSelectedDay && (
              <li className="flex items-center justify-between gap-2.5 px-3 py-2">
                <div className="min-w-0">
                  <p className="truncate text-[13px] font-semibold text-foreground">
                    Hari Pernikahan {coupleName}
                  </p>
                  <p className="text-[11px] text-secondary-foreground">
                    Milestone utama pernikahan
                  </p>
                </div>
                <StatusPill tone="primary">Hari-H</StatusPill>
              </li>
            )}

            {selectedDayTasks.map((item) => {
              const taskStatus: ActivityStatus =
                item.status ?? (item.done ? "Selesai" : "Belum Dimulai");
              return (
                <li
                  key={item.id}
                  className="flex items-center justify-between gap-2.5 px-3 py-2"
                >
                  <div className="min-w-0 flex-1">
                    <p
                      className={`truncate text-[13px] ${taskStatus === "Selesai"
                        ? "text-secondary-foreground line-through"
                        : "font-medium text-foreground"
                        }`}
                    >
                      {item.title}
                    </p>
                    <p className="truncate text-[11px] text-secondary-foreground">
                      {item.startTime}
                      {item.endTime ? `–${item.endTime}` : ""} WIB ·{" "}
                      {item.category} · {item.assignee}
                      {item.location ? ` · ${item.location}` : ""}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-1">
                    {taskStatus !== "Belum Dimulai" && (
                      <StatusPill
                        tone={STATUS_PILL_TONE[taskStatus]}
                        className="px-2 py-0.5 text-[10.5px]"
                      >
                        {taskStatus}
                      </StatusPill>
                    )}
                    <button
                      type="button"
                      onClick={() => setModalTask(item)}
                      aria-label={`Edit jadwal ${item.title}`}
                      className="grid h-7 w-7 place-items-center rounded-lg text-secondary-foreground transition hover:bg-surface hover:text-foreground"
                    >
                      <EditIcon className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </li>
              );
            })}

            {selectedDayTasks.length === 0 &&
              weddingInCurrentMonth !== clampedSelectedDay && (
                <li className="px-3 py-3.5 text-center text-xs text-secondary-foreground">
                  Tidak ada agenda pada tanggal {clampedSelectedDay}{" "}
                  {KALENDER_SHORT_MONTHS[currentMonth]} {currentYear}.
                </li>
              )}
          </ul>
        </div>
      </SectionPanel>
    </div>
  );
}
