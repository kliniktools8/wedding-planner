"use client";

import { useState } from "react";
import {
  ActivityStatus,
  Assignee,
  BudgetItem,
  PaymentTransaction,
  ScheduleItem,
  TaskItem,
  formatRupiah,
  isTaskScheduled,
} from "../../data/planner";
import CalendarWidget from "../CalendarWidget";
import { CalendarIcon, EditIcon, TrashIcon } from "../IosIcons";
import {
  AnimatedCollapse,
  AnimatedPercentage,
  AnimatedProgressBar,
  AnimatePresence,
  MOTION_SPRINGS,
  MOTION_TRANSITIONS,
  listItemVariants,
  motion,
  pageVariants,
} from "../motion";
import { ConfirmDeleteScheduleModal, ScheduleModal } from "./ScheduleModal";
import { LinkBudgetModal } from "./LinkBudgetModal";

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
  "Belum Dimulai": "bg-[#E8EFE6] text-[#556B5C]",
  "Sedang Dikerjakan": "bg-amber-50 text-amber-700",
  Selesai: "bg-[#0F3D2E] text-[#FAF9F6]",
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
  onLinkBudget: (taskId: string, budgetItemId: string | undefined) => void;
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
};

export function AktivitasView({
  progressReplayKey,
  categories,
  tasks,
  budgets,
  payments,
  onAddCategory,
  onRenameCategory,
  onDeleteCategory,
  onChangeStatus,
  onScheduleTask,
  onLinkBudget,
  onGoToAnggaran,
  onAddTask,
  onUpdateTask,
  onDeleteTask,
}: AktivitasViewProps) {
  const [viewMode, setViewMode] = useState<"categories" | "all">("categories");
  const [activityFilter, setActivityFilter] =
    useState<ActivityFilter>("Semua Aktivitas");
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [showCategorySearch, setShowCategorySearch] = useState(false);
  const [categorySearch, setCategorySearch] = useState("");
  const [showAddCategory, setShowAddCategory] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState("");
  const [editingCategory, setEditingCategory] = useState<string | null>(null);
  const [editingCategoryInput, setEditingCategoryInput] = useState("");

  // Modal Jadwalkan & Modal Hubungkan Anggaran
  const [schedulingTask, setSchedulingTask] = useState<TaskItem | null>(null);
  const [linkingTask, setLinkingTask] = useState<TaskItem | null>(null);

  // Add / Edit task states
  const [assigneeFilter, setAssigneeFilter] = useState<"Semua" | Assignee>(
    "Semua"
  );
  const [showAddForm, setShowAddForm] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newAssignee, setNewAssignee] = useState<Assignee>("Bersama");
  const [newDueDate, setNewDueDate] = useState("");

  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);
  const [editTaskTitle, setEditTaskTitle] = useState("");
  const [editTaskAssignee, setEditTaskAssignee] =
    useState<Assignee>("Bersama");
  const [editTaskDueDate, setEditTaskDueDate] = useState("");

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
    const linkedBudget = task.budgetItemId
      ? budgets.find((b) => b.id === task.budgetItemId)
      : undefined;
    const budgetRealisasi = linkedBudget
      ? payments
        .filter(
          (p) =>
            !p.seserahanItemId && p.category === linkedBudget.category
        )
        .reduce((sum, p) => sum + p.amount, 0)
      : 0;

    return (
      <motion.div
        key={task.id}
        variants={listItemVariants}
        initial="initial"
        animate="animate"
        exit="exit"
      >
        {editingTaskId === task.id ? (
          <motion.form
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={MOTION_TRANSITIONS.listItem}
            onSubmit={(e) => handleSaveEditTask(e, task.id)}
            className="grid gap-2.5 rounded-2xl border border-[#0F3D2E] bg-[#FAF9F6] p-3.5 sm:grid-cols-12"
          >
            <input
              type="text"
              autoFocus
              value={editTaskTitle}
              onChange={(e) => setEditTaskTitle(e.target.value)}
              className="rounded-xl border border-[#DCE6DA] bg-white px-3 py-2 text-xs text-[#0F3D2E] outline-none focus:border-[#0F3D2E] sm:col-span-5"
            />
            <select
              value={editTaskAssignee}
              onChange={(e) => setEditTaskAssignee(e.target.value as Assignee)}
              className="rounded-xl border border-[#DCE6DA] bg-white px-3 py-2 text-xs text-[#0F3D2E] outline-none focus:border-[#0F3D2E] sm:col-span-3"
            >
              <option value="Bersama">Tugas Bersama</option>
              <option value="Adam">Tugas Adam</option>
              <option value="Hawa">Tugas Hawa</option>
            </select>
            <input
              type="date"
              value={editTaskDueDate}
              onChange={(e) => setEditTaskDueDate(e.target.value)}
              className="rounded-xl border border-[#DCE6DA] bg-white px-3 py-2 text-xs text-[#0F3D2E] outline-none focus:border-[#0F3D2E] sm:col-span-2"
            />
            <div className="flex gap-1.5 sm:col-span-2">
              <motion.button
                type="submit"
                whileTap={{ scale: 0.95 }}
                transition={MOTION_TRANSITIONS.micro}
                className="flex-1 rounded-xl bg-[#0F3D2E] py-2 text-xs font-semibold text-white"
              >
                ✓
              </motion.button>
              <motion.button
                type="button"
                onClick={() => setEditingTaskId(null)}
                whileTap={{ scale: 0.95 }}
                transition={MOTION_TRANSITIONS.micro}
                className="flex-1 rounded-xl border border-[#DCE6DA] bg-white py-2 text-xs font-semibold text-[#556B5C]"
              >
                ✕
              </motion.button>
            </div>
          </motion.form>
        ) : (
          <div className="space-y-3 rounded-2xl border border-[#DCE6DA] bg-[#FAF9F6] px-4 py-3.5 transition hover:bg-[#E8EFE6]/40">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div className="flex min-w-0 flex-1 items-start gap-3">
                <motion.button
                  type="button"
                  onClick={() =>
                    onChangeStatus(task.id, isDone ? "Belum Dimulai" : "Selesai")
                  }
                  aria-label="Toggle selesai"
                  whileTap={{ scale: 0.88 }}
                  transition={MOTION_TRANSITIONS.micro}
                  className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border text-[11px] transition ${isDone
                    ? "border-[#0F3D2E] bg-[#0F3D2E] text-white"
                    : "border-[#C5D4C2] bg-white text-transparent hover:border-[#0F3D2E]"
                    }`}
                >
                  ✓
                </motion.button>

                <div className="min-w-0 flex-1">
                  <p
                    className={`text-sm transition-colors ${isDone
                      ? "text-[#6B8F71] line-through"
                      : "font-semibold text-[#0F3D2E]"
                      }`}
                  >
                    {task.title}
                  </p>
                  <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-[11px]">
                    <span className="rounded-md bg-white px-2 py-0.5 font-medium text-[#556B5C]">
                      {task.category}
                    </span>
                    <span className="rounded-md bg-[#E8EFE6] px-2 py-0.5 font-semibold text-[#0F3D2E]">
                      {task.assignee === "Bersama"
                        ? "Tugas Bersama"
                        : `Tugas ${task.assignee}`}
                    </span>
                    {task.dueDate && (
                      <span className="text-[#6B8F71]">Deadline: {task.dueDate}</span>
                    )}
                    {scheduled ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 font-semibold text-emerald-700">
                        <CalendarIcon className="h-3 w-3" />
                        {task.scheduledDate} • {task.startTime}
                        {task.endTime ? `–${task.endTime}` : ""}
                      </span>
                    ) : (
                      <span className="rounded-full bg-white px-2.5 py-0.5 font-medium text-[#6B8F71]">
                        Belum Terjadwal
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex w-full min-w-0 flex-nowrap items-center gap-1.5 sm:w-auto sm:shrink-0 sm:gap-2">
                <select
                  value={taskStatus}
                  onChange={(e) =>
                    onChangeStatus(task.id, e.target.value as ActivityStatus)
                  }
                  className={`min-w-0 shrink rounded-full px-2.5 py-1 text-[11px] font-semibold outline-none transition-colors ${STATUS_BADGE_CLASS[taskStatus]}`}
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
                  className="shrink-0 whitespace-nowrap rounded-xl border border-[#DCE6DA] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#0F3D2E] transition hover:bg-[#E8EFE6]"
                >
                  {scheduled ? "Edit Jadwal" : "Jadwalkan"}
                </motion.button>

                <div className="flex shrink-0 items-center gap-1">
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
                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-[#556B5C] transition hover:bg-white hover:text-[#0F3D2E]"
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
                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-[#6B8F71] transition hover:bg-red-50 hover:text-red-600"
                  >
                    <TrashIcon className="h-3.5 w-3.5" />
                  </motion.button>
                </div>
              </div>
            </div>

            {/* Integrasi Anggaran */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#DCE6DA] pt-2.5 text-xs">
              {linkedBudget ? (
                <>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[10px] font-bold tracking-wider text-[#6B8F71] uppercase">
                      Integrasi Anggaran:
                    </span>
                    <span className="rounded-full bg-[#E8EFE6] px-2.5 py-0.5 text-[11px] font-semibold text-[#0F3D2E]">
                      {linkedBudget.title} — {formatRupiah(linkedBudget.amount)}
                    </span>
                    {budgetRealisasi > 0 && (
                      <span className="text-[11px] text-[#556B5C]">
                        (Realisasi kategori: {formatRupiah(budgetRealisasi)})
                      </span>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={onGoToAnggaran}
                      className="text-[11px] font-semibold text-[#0F3D2E] underline hover:text-[#184F3C]"
                    >
                      Lihat Anggaran
                    </button>
                    <motion.button
                      type="button"
                      onClick={() => setLinkingTask(task)}
                      whileTap={{ scale: 0.96 }}
                      transition={MOTION_TRANSITIONS.micro}
                      className="rounded-lg border border-[#DCE6DA] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#0F3D2E] hover:bg-[#E8EFE6]"
                    >
                      Ubah Hubungan
                    </motion.button>
                    <button
                      type="button"
                      onClick={() => onLinkBudget(task.id, undefined)}
                      className="rounded-lg px-2 py-1 text-[11px] font-medium text-[#6B8F71] hover:bg-red-50 hover:text-red-600"
                    >
                      Putuskan Hubungan
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <span className="text-[11px] text-[#6B8F71]">
                    Integrasi Anggaran: Belum terhubung
                  </span>
                  <motion.button
                    type="button"
                    onClick={() => setLinkingTask(task)}
                    whileTap={{ scale: 0.96 }}
                    transition={MOTION_TRANSITIONS.micro}
                    className="rounded-xl border border-[#DCE6DA] bg-white px-3 py-1 text-[11px] font-semibold text-[#0F3D2E] transition hover:bg-[#E8EFE6]"
                  >
                    + Hubungkan ke Anggaran
                  </motion.button>
                </>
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

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !selectedCategory) return;
    onAddTask(
      newTitle.trim(),
      selectedCategory,
      newAssignee,
      newDueDate || undefined
    );
    setNewTitle("");
    setNewDueDate("");
    setShowAddForm(false);
  };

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
        onCancel={() => setLinkingTask(null)}
        onConfirm={(id, budgetItemId) => {
          onLinkBudget(id, budgetItemId);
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
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-[#DCE6DA] bg-white p-6 shadow-xs">
              <div>
                <motion.button
                  type="button"
                  onClick={() => {
                    setSelectedCategory(null);
                    setShowAddForm(false);
                    setEditingTaskId(null);
                    setAssigneeFilter("Semua");
                  }}
                  whileTap={{ scale: 0.97 }}
                  transition={MOTION_TRANSITIONS.micro}
                  className="mb-2 inline-flex items-center gap-1 text-xs font-semibold text-[#6B8F71] transition hover:text-[#0F3D2E]"
                >
                  ‹ Kembali ke Daftar Aktivitas
                </motion.button>
                <h2 className="text-xl font-bold text-[#0F3D2E]">
                  {selectedCategory}
                </h2>
                <p className="mt-1 text-xs text-[#556B5C]">
                  {categoryTasks.filter((t) => t.status === "Selesai").length} dari{" "}
                  {categoryTasks.length} tugas selesai
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <motion.button
                  type="button"
                  onClick={() => setShowAddForm((p) => !p)}
                  whileTap={{ scale: 0.97 }}
                  transition={MOTION_TRANSITIONS.micro}
                  className="rounded-xl bg-[#0F3D2E] px-4 py-2.5 text-xs font-semibold text-[#FAF9F6] transition hover:bg-[#184F3C]"
                >
                  + Tambah Tugas
                </motion.button>
              </div>
            </div>

            {/* Task List Card */}
            <div className="rounded-3xl border border-[#DCE6DA] bg-white p-6 shadow-xs">
              <div className="flex flex-wrap gap-2">
                {(
                  [
                    { key: "Semua", label: `Semua ${categoryTasks.length}` },
                    { key: "Adam", label: `Tugas Adam ${countByAssignee("Adam")}` },
                    { key: "Hawa", label: `Tugas Hawa ${countByAssignee("Hawa")}` },
                    {
                      key: "Bersama",
                      label: `Tugas Bersama ${countByAssignee("Bersama")}`,
                    },
                  ] as const
                ).map((pill) => {
                  const isSelected = assigneeFilter === pill.key;
                  return (
                    <motion.button
                      key={pill.key}
                      type="button"
                      onClick={() => setAssigneeFilter(pill.key)}
                      whileTap={{ scale: 0.97 }}
                      transition={MOTION_TRANSITIONS.micro}
                      className={`relative rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${isSelected
                        ? "text-white"
                        : "bg-[#E8EFE6] text-[#556B5C] hover:bg-[#DCE6DA]"
                        }`}
                    >
                      {isSelected && (
                        <motion.span
                          layoutId="aktivitas-assignee-pill"
                          transition={MOTION_SPRINGS.snappy}
                          className="absolute inset-0 rounded-full bg-[#0F3D2E]"
                          aria-hidden="true"
                        />
                      )}
                      <span className="relative z-10">{pill.label}</span>
                    </motion.button>
                  );
                })}
              </div>

              <AnimatedCollapse isOpen={showAddForm}>
                <form
                  onSubmit={handleAddSubmit}
                  className="mt-4 grid gap-3 rounded-2xl border border-[#DCE6DA] bg-[#FAF9F6] p-4 sm:grid-cols-12"
                >
                  <input
                    type="text"
                    autoFocus
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    placeholder={`Tambah tugas untuk ${selectedCategory}...`}
                    className="rounded-xl border border-[#DCE6DA] bg-white px-3 py-2 text-xs text-[#0F3D2E] outline-none focus:border-[#0F3D2E] sm:col-span-5"
                  />
                  <select
                    value={newAssignee}
                    onChange={(e) => setNewAssignee(e.target.value as Assignee)}
                    className="rounded-xl border border-[#DCE6DA] bg-white px-3 py-2 text-xs text-[#0F3D2E] outline-none focus:border-[#0F3D2E] sm:col-span-3"
                  >
                    <option value="Bersama">Tugas Bersama</option>
                    <option value="Adam">Tugas Adam</option>
                    <option value="Hawa">Tugas Hawa</option>
                  </select>
                  <input
                    type="date"
                    value={newDueDate}
                    onChange={(e) => setNewDueDate(e.target.value)}
                    className="rounded-xl border border-[#DCE6DA] bg-white px-3 py-2 text-xs text-[#0F3D2E] outline-none focus:border-[#0F3D2E] sm:col-span-2"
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

              <div className="mt-5 space-y-2.5">
                <AnimatePresence initial={false}>
                  {filteredTasks.map(renderTaskCard)}
                </AnimatePresence>

                {filteredTasks.length === 0 && (
                  <div className="py-10 text-center">
                    <p className="text-sm text-[#556B5C]">
                      Belum ada tugas di kategori {selectedCategory}.
                    </p>
                    <motion.button
                      type="button"
                      onClick={() => setShowAddForm(true)}
                      whileTap={{ scale: 0.97 }}
                      transition={MOTION_TRANSITIONS.micro}
                      className="mt-4 rounded-xl bg-[#0F3D2E] px-4 py-2 text-xs font-semibold text-[#FAF9F6] hover:bg-[#184F3C]"
                    >
                      + Tambah Tugas Pertama
                    </motion.button>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="level-1"
            variants={pageVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            className="space-y-6"
          >
            {/* Progress Aktivitas */}
            <div className="rounded-3xl border border-[#DCE6DA] bg-white p-3 shadow-xs sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-xs text-[#6B8F71]">Progress Aktivitas</p>
                  <p className="mt-1 text-3xl font-bold text-[#0F3D2E]">
                    <AnimatedPercentage
                      key={progressReplayKey}
                      value={overallPct}
                    />
                  </p>
                </div>
                <div className="flex flex-wrap gap-3 text-xs">
                  <span className="rounded-full bg-[#E8EFE6] px-3 py-1 font-semibold text-[#0F3D2E]">
                    {completedTotal}/{totalCount} selesai
                  </span>
                  <span className="rounded-full bg-emerald-50 px-3 py-1 font-semibold text-emerald-700">
                    {scheduledCount} terjadwal
                  </span>
                  <span className="rounded-full bg-[#FAF9F6] px-3 py-1 font-semibold text-[#556B5C]">
                    {unscheduledCount} belum terjadwal
                  </span>
                </div>
              </div>
              <AnimatedProgressBar
                key={progressReplayKey}
                value={overallPct}
              />
            </div>

            {/* Daftar Aktivitas */}
            <div className="rounded-3xl border border-[#DCE6DA] bg-white p-6 shadow-xs">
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
                      <h2 className="whitespace-nowrap text-xs font-semibold text-[#0F3D2E] sm:text-base">
                        Daftar Aktivitas
                      </h2>
                      <p className="whitespace-nowrap text-[9px] text-[#6B8F71] sm:text-[10px]">
                        {categories.length} kategori • {totalCount} aktivitas
                      </p>
                    </div>

                    {/* TOMBOL KANAN */}
                    <div className="ml-auto flex shrink-0 items-center gap-1">
                      {viewMode === "categories" && (
                        <>
                          <motion.button
                            type="button"
                            onClick={() => setShowCategorySearch(true)}
                            aria-label="Cari kategori"
                            title="Cari kategori"
                            whileTap={{ scale: 0.92 }}
                            transition={MOTION_TRANSITIONS.micro}
                            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[#6B8F71] hover:bg-[#E8EFE6] sm:h-9 sm:w-9"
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

                          <motion.button
                            type="button"
                            onClick={() => setShowAddCategory((p) => !p)}
                            whileTap={{ scale: 0.97 }}
                            transition={MOTION_TRANSITIONS.micro}
                            className="shrink-0 whitespace-nowrap rounded-lg bg-[#0F3D2E] px-2 py-1.5 text-[9px] font-semibold text-white sm:rounded-xl sm:px-4 sm:py-2 sm:text-xs"
                          >
                            + Tambah Kolom
                          </motion.button>
                        </>
                      )}

                      {/* TAB */}
                      <div className="flex shrink-0 rounded-lg bg-[#E8EFE6] p-0.5 sm:rounded-xl sm:p-1">
                        <button
                          type="button"
                          onClick={() => {
                            setViewMode("categories");
                            setShowCategorySearch(false);
                          }}
                          className={`relative whitespace-nowrap rounded-md px-2 py-1.5 text-[9px] font-semibold transition-colors sm:rounded-lg sm:px-3 sm:text-xs ${viewMode === "categories"
                            ? "text-white"
                            : "text-[#556B5C] hover:text-[#0F3D2E]"
                            }`}
                        >
                          {viewMode === "categories" && (
                            <motion.span
                              layoutId="aktivitas-viewmode-pill"
                              transition={MOTION_SPRINGS.snappy}
                              className="absolute inset-0 rounded-md bg-[#0F3D2E] sm:rounded-lg"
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
                            setShowAddCategory(false);
                          }}
                          className={`relative whitespace-nowrap rounded-md px-2 py-1.5 text-[9px] font-semibold transition-colors sm:rounded-lg sm:px-3 sm:text-xs ${viewMode === "all"
                            ? "text-white"
                            : "text-[#556B5C] hover:text-[#0F3D2E]"
                            }`}
                        >
                          {viewMode === "all" && (
                            <motion.span
                              layoutId="aktivitas-viewmode-pill"
                              transition={MOTION_SPRINGS.snappy}
                              className="absolute inset-0 rounded-md bg-[#0F3D2E] sm:rounded-lg"
                              aria-hidden="true"
                            />
                          )}
                          <span className="relative z-10">Semua Aktivitas</span>
                        </button>
                      </div>
                    </div>
                  </motion.div>
                ) : (
                  <motion.div
                    key="search-bar"
                    initial={{ opacity: 0, y: 3 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -3 }}
                    transition={MOTION_TRANSITIONS.listItem}
                    className="flex w-full min-w-0 items-center gap-2.5 rounded-2xl border border-[#0F3D2E]/30 bg-[#FAF9F6] px-3.5 py-2.5"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      className="h-4 w-4 shrink-0 text-[#6B8F71]"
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
                      className="w-full min-w-0 bg-transparent text-sm text-[#0F3D2E] outline-none placeholder:text-[#6B8F71]"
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
                      className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs text-[#6B8F71] hover:bg-[#E8EFE6]"
                    >
                      ✕
                    </motion.button>
                  </motion.div>
                )}
              </AnimatePresence>

              <AnimatedCollapse
                isOpen={viewMode === "categories" && showAddCategory}
              >
                <form
                  onSubmit={handleAddCategorySubmit}
                  className="mt-4 flex flex-wrap gap-3 rounded-2xl border border-[#DCE6DA] bg-[#FAF9F6] p-4"
                >
                  <input
                    type="text"
                    autoFocus
                    value={newCategoryName}
                    onChange={(e) => setNewCategoryName(e.target.value)}
                    placeholder="Nama kolom kategori baru..."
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
                    onClick={() => {
                      setShowAddCategory(false);
                      setNewCategoryName("");
                    }}
                    whileTap={{ scale: 0.97 }}
                    transition={MOTION_TRANSITIONS.micro}
                    className="rounded-xl border border-[#DCE6DA] bg-white px-4 py-2 text-xs font-semibold text-[#556B5C] hover:bg-[#E8EFE6]"
                  >
                    Batal
                  </motion.button>
                </form>
              </AnimatedCollapse>

              <AnimatePresence mode="wait" initial={false}>
                {viewMode === "categories" ? (
                  <motion.div
                    key="view-categories"
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={MOTION_TRANSITIONS.listItem}
                    className="mt-5 grid gap-4 md:grid-cols-2"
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
                            ) : (
                              <motion.div
                                role="button"
                                tabIndex={0}
                                onClick={() => setSelectedCategory(cat)}
                                onKeyDown={(e) => {
                                  if (e.key === "Enter" || e.key === " ") {
                                    e.preventDefault();
                                    setSelectedCategory(cat);
                                  }
                                }}
                                whileHover={{
                                  y: -2,
                                  transition: MOTION_TRANSITIONS.micro,
                                }}
                                whileTap={{ scale: 0.99 }}
                                className="flex w-full min-w-0 flex-col items-start gap-3 rounded-2xl border border-[#DCE6DA] bg-[#FAF9F6] p-3 text-left transition hover:border-[#0F3D2E] hover:bg-[#E8EFE6]/60 sm:p-4"
                              >
                                <div className="min-w-0">
                                  <h3
                                    className={`truncate text-xs font-bold tracking-wide uppercase ${isAllCompleted
                                      ? "text-[#6B8F71] line-through"
                                      : "text-[#0F3D2E]"
                                      }`}
                                  >
                                    {cat}
                                  </h3>
                                  <p className="mt-1 text-[11px] text-[#6B8F71]">
                                    {isAllCompleted
                                      ? "Semua tugas telah selesai"
                                      : "Klik untuk lihat daftar & tambah tugas"}
                                  </p>
                                </div>

                                <div className="flex w-full min-w-0 flex-wrap items-center gap-1.5">
                                  <span
                                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${isAllCompleted
                                      ? "bg-[#0F3D2E] text-[#FAF9F6]"
                                      : "bg-[#E8EFE6] text-[#0F3D2E]"
                                      }`}
                                  >
                                    {isAllCompleted
                                      ? `✓ ${catTasks.length} tugas`
                                      : `${catTasks.length} tugas`}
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
                    {filteredCategories.length === 0 && (
                      <p className="col-span-full py-6 text-center text-xs text-[#6B8F71]">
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
                    className="mt-5 space-y-4"
                  >
                    {/* 8 Filters */}
                    <div className="flex flex-wrap gap-2">
                      {ACTIVITY_FILTERS.map((f) => {
                        const isSelected = activityFilter === f;
                        return (
                          <motion.button
                            key={f}
                            type="button"
                            onClick={() => setActivityFilter(f)}
                            whileTap={{ scale: 0.97 }}
                            transition={MOTION_TRANSITIONS.micro}
                            className={`relative rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${isSelected
                              ? "text-white"
                              : "bg-[#E8EFE6] text-[#556B5C] hover:bg-[#DCE6DA]"
                              }`}
                          >
                            {isSelected && (
                              <motion.span
                                layoutId="aktivitas-all-filter-pill"
                                transition={MOTION_SPRINGS.snappy}
                                className="absolute inset-0 rounded-full bg-[#0F3D2E]"
                                aria-hidden="true"
                              />
                            )}
                            <span className="relative z-10">{f}</span>
                          </motion.button>
                        );
                      })}
                    </div>

                    <div className="space-y-2.5">
                      <AnimatePresence initial={false}>
                        {allFilteredTasks.map(renderTaskCard)}
                      </AnimatePresence>
                      {allFilteredTasks.length === 0 && (
                        <p className="py-8 text-center text-xs text-[#6B8F71]">
                          Tidak ada aktivitas pada filter &ldquo;{activityFilter}
                          &rdquo;.
                        </p>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

/* ---------------- JADWAL (SINGLE SOURCE OF TRUTH) ---------------- */
type JadwalViewProps = {
  progressReplayKey: number;
  coupleName: string;
  tasks: TaskItem[];
  schedules: ScheduleItem[];
  onChangeStatus: (id: string, status: ActivityStatus) => void;
  onScheduleTask: (taskId: string, payload: SchedulePayload) => void;
  onClearSchedule: (taskId: string) => void;
};

const MONTH_LABEL: Record<string, string> = {
  "01": "Januari",
  "02": "Februari",
  "03": "Maret",
  "04": "April",
  "05": "Mei",
  "06": "Juni",
  "07": "Juli",
  "08": "Agustus",
  "09": "September",
  "10": "Oktober",
  "11": "November",
  "12": "Desember",
};

export function JadwalView({
  progressReplayKey,
  coupleName,
  tasks,
  schedules,
  onChangeStatus,
  onScheduleTask,
  onClearSchedule,
}: JadwalViewProps) {
  const [modalTask, setModalTask] = useState<TaskItem | null>(null);
  const [confirmClearTask, setConfirmClearTask] = useState<TaskItem | null>(
    null
  );

  const totalCount = tasks.length;
  const completedCount = tasks.filter((t) => t.status === "Selesai").length;
  const incompleteCount = totalCount - completedCount;
  const scheduledTasks = tasks
    .filter(isTaskScheduled)
    .sort((a, b) => {
      const dateCmp = (a.scheduledDate ?? "").localeCompare(
        b.scheduledDate ?? ""
      );
      if (dateCmp !== 0) return dateCmp;
      return (a.startTime ?? "").localeCompare(b.startTime ?? "");
    });
  const unscheduledTasks = tasks.filter((t) => !isTaskScheduled(t));

  const progress =
    totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  // Group scheduled tasks by YYYY-MM
  const grouped = scheduledTasks.reduce<Record<string, TaskItem[]>>(
    (acc, item) => {
      const ym = (item.scheduledDate ?? "").slice(0, 7);
      acc[ym] = acc[ym] ? [...acc[ym], item] : [item];
      return acc;
    },
    {}
  );

  return (
    <div className="space-y-6">
      <ScheduleModal
        task={modalTask}
        onCancel={() => setModalTask(null)}
        onSave={(id, payload) => {
          onScheduleTask(id, payload);
          setModalTask(null);
        }}
      />

      <ConfirmDeleteScheduleModal
        task={confirmClearTask}
        onCancel={() => setConfirmClearTask(null)}
        onConfirm={() => {
          if (confirmClearTask) {
            onClearSchedule(confirmClearTask.id);
          }
          setConfirmClearTask(null);
        }}
      />

      {/* Dynamic Stats + Progress Bar */}
      <div className="w-full min-w-0 overflow-hidden rounded-3xl border border-[#DCE6DA] bg-white px-2.5 py-5 shadow-xs sm:px-5 md:p-6">

        <div className="grid w-full min-w-0 grid-cols-[1.18fr_0.88fr_0.96fr_0.96fr_1.08fr] gap-1 sm:grid-cols-5 sm:gap-3 md:gap-5">

          {/* Progress Keseluruhan */}
          <div className="flex min-w-0 flex-col justify-between">
            <p className="text-[9.5px] leading-[1.25] text-[#6B8F71] sm:text-[11px] sm:leading-tight md:text-xs">
              Progres Keseluruhan
            </p>
            <p className="mt-2 whitespace-nowrap text-[15px] font-bold leading-none text-[#0F3D2E] sm:text-xl md:text-3xl">
              <AnimatedPercentage value={progress} />
            </p>
          </div>

          {/* Total Aktivitas */}
          <div className="flex min-w-0 flex-col justify-between">
            <p className="text-[9.5px] leading-[1.25] text-[#6B8F71] sm:text-[11px] sm:leading-tight md:text-xs">
              Total Aktivitas
            </p>
            <p className="mt-2 whitespace-nowrap text-[15px] font-bold leading-none text-[#0F3D2E] sm:text-xl md:text-3xl">
              {totalCount}
            </p>
          </div>

          {/* Aktivitas Terjadwal */}
          <div className="flex min-w-0 flex-col justify-between">
            <p className="text-[9.5px] leading-[1.25] text-[#6B8F71] sm:text-[11px] sm:leading-tight md:text-xs">
              Aktivitas Terjadwal
            </p>
            <p className="mt-2 whitespace-nowrap text-[15px] font-bold leading-none text-emerald-700 sm:text-xl md:text-3xl">
              {scheduledTasks.length}
            </p>
          </div>

          {/* Belum Terjadwal */}
          <div className="flex min-w-0 flex-col justify-between">
            <p className="text-[9.5px] leading-[1.25] text-[#6B8F71] sm:text-[11px] sm:leading-tight md:text-xs">
              Belum Terjadwal
            </p>
            <p className="mt-2 whitespace-nowrap text-[15px] font-bold leading-none text-[#556B5C] sm:text-xl md:text-3xl">
              {unscheduledTasks.length}
            </p>
          </div>

          {/* Selesai / Belum */}
          <div className="flex min-w-0 flex-col justify-between">
            <p className="text-[9.5px] leading-[1.25] text-[#6B8F71] sm:text-[11px] sm:leading-tight md:text-xs">
              Selesai / Belum
            </p>
            <p className="mt-2 whitespace-nowrap text-[15px] font-bold leading-none text-[#0F3D2E] sm:text-xl md:text-3xl">
              {completedCount} / {incompleteCount}
            </p>
          </div>

        </div>

        {/* Progress Bar */}
        <div className="mt-6 h-2.5 w-full overflow-hidden rounded-full bg-[#E8EFE6]">
          <motion.div
            key={progressReplayKey}
            className="h-full rounded-full bg-[#0F3D2E]"
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            transition={{
              duration: 1,
              ease: [0.22, 1, 0.36, 1],
            }}
          />
        </div>

      </div>
      {/* Timeline (Left) & Tugas Belum Terjadwal + Calendar (Right) */}
      <div className="grid min-w-0 items-start gap-5 lg:grid-cols-12">
        {/* A. Timeline */}
        <div className="min-w-0 w-full rounded-3xl border border-[#DCE6DA] bg-white p-4 shadow-xs sm:p-6 lg:col-span-7">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-semibold text-[#0F3D2E]">Timeline</h2>
              <p className="text-xs text-[#6B8F71]">
                Menampilkan seluruh aktivitas terjadwal urut waktu paling awal
              </p>
            </div>
            <div className="flex items-center gap-3 text-xs text-[#556B5C]">
              <span>● Selesai</span>
              <span>○ Terjadwal</span>
            </div>
          </div>

          <div className="min-w-0 space-y-6 border-l-2 border-[#E8EFE6] pl-3 sm:pl-5">
            <AnimatePresence initial={false}>
              {Object.entries(grouped).map(([ym, items]) => {
                const [yr, mo] = ym.split("-");
                return (
                  <motion.div
                    key={ym}
                    variants={listItemVariants}
                    initial="initial"
                    animate="animate"
                    exit="exit"
                    className="space-y-3"
                  >
                    <span className="inline-block rounded-full bg-[#0F3D2E] px-3 py-1 text-xs font-semibold text-white">
                      {MONTH_LABEL[mo] ?? mo} {yr}
                    </span>

                    <AnimatePresence initial={false}>
                      {items.map((item) => {
                        const isDone = item.status === "Selesai";
                        return (
                          <motion.div
                            key={item.id}
                            variants={listItemVariants}
                            initial="initial"
                            animate="animate"
                            exit="exit"
                            className="flex items-start justify-between gap-3 rounded-2xl border border-[#DCE6DA] bg-[#FAF9F6] px-4 py-3.5"
                          >
                            <button
                              type="button"
                              onClick={() =>
                                onChangeStatus(
                                  item.id,
                                  isDone ? "Belum Dimulai" : "Selesai"
                                )
                              }
                              className="flex min-w-0 flex-1 items-start gap-3 text-left"
                            >
                              <motion.span
                                whileTap={{ scale: 0.88 }}
                                transition={MOTION_TRANSITIONS.micro}
                                className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border text-[11px] transition ${isDone
                                  ? "border-[#0F3D2E] bg-[#0F3D2E] text-white"
                                  : "border-[#C5D4C2] bg-white text-transparent"
                                  }`}
                              >
                                ✓
                              </motion.span>
                              <div className="min-w-0 flex-1">
                                <p
                                  className={`text-sm font-semibold transition-colors ${isDone
                                    ? "text-[#6B8F71] line-through"
                                    : "text-[#0F3D2E]"
                                    }`}
                                >
                                  {item.title}
                                </p>
                                <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px] text-[#556B5C]">
                                  <span className="font-medium text-[#0F3D2E]">
                                    {item.scheduledDate} • {item.startTime}
                                    {item.endTime ? `–${item.endTime}` : ""} WIB
                                  </span>
                                  <span className="rounded-md bg-white px-2 py-0.5 text-[#556B5C]">
                                    {item.category}
                                  </span>
                                  <span className="rounded-md bg-[#E8EFE6] px-2 py-0.5 font-semibold text-[#0F3D2E]">
                                    {item.assignee === "Bersama"
                                      ? "Tugas Bersama"
                                      : `Tugas ${item.assignee}`}
                                  </span>
                                </div>
                                {(item.location || item.notes) && (
                                  <p className="mt-1 text-[11px] text-[#6B8F71]">
                                    {item.location ? `Lokasi: ${item.location}` : ""}
                                    {item.location && item.notes ? " • " : ""}
                                    {item.notes ? item.notes : ""}
                                  </p>
                                )}
                              </div>
                            </button>

                            <div className="flex shrink-0 flex-col items-end gap-1.5">
                              <div className="flex items-center gap-1">
                                <motion.button
                                  type="button"
                                  onClick={() => setModalTask(item)}
                                  aria-label="Edit jadwal"
                                  title="Edit jadwal"
                                  whileTap={{ scale: 0.92 }}
                                  transition={MOTION_TRANSITIONS.micro}
                                  className="flex h-7 w-7 items-center justify-center rounded-lg text-[#556B5C] transition hover:bg-white hover:text-[#0F3D2E]"
                                >
                                  <EditIcon className="h-3.5 w-3.5" />
                                </motion.button>
                                <motion.button
                                  type="button"
                                  onClick={() => setConfirmClearTask(item)}
                                  aria-label="Hapus jadwal"
                                  title="Hapus jadwal (kembalikan ke belum terjadwal)"
                                  whileTap={{ scale: 0.92 }}
                                  transition={MOTION_TRANSITIONS.micro}
                                  className="flex h-7 w-7 items-center justify-center rounded-lg text-[#6B8F71] transition hover:bg-red-50 hover:text-red-600"
                                >
                                  <TrashIcon className="h-3.5 w-3.5" />
                                </motion.button>
                              </div>
                              <span
                                className={`rounded-full px-2 py-0.5 text-[10px] font-semibold transition-colors ${STATUS_BADGE_CLASS[item.status]}`}
                              >
                                {item.status}
                              </span>
                            </div>
                          </motion.div>
                        );
                      })}
                    </AnimatePresence>
                  </motion.div>
                );
              })}
            </AnimatePresence>

            {scheduledTasks.length === 0 && (
              <p className="py-6 text-xs text-[#6B8F71]">
                Belum ada aktivitas yang dijadwalkan. Klik &ldquo;Jadwalkan&rdquo;
                pada panel Tugas Belum Terjadwal.
              </p>
            )}

            {/* Hari H Milestone */}
            <div className="space-y-2">
              <span className="inline-block rounded-full bg-[#0F3D2E] px-3 py-1 text-xs font-semibold text-white">
                Desember 2026
              </span>
              <div className="flex items-center justify-between rounded-2xl bg-gradient-to-r from-[#0F3D2E] to-[#184F3C] p-4 text-white">
                <div>
                  <p className="text-sm font-bold">
                    Hari Pernikahan {coupleName}
                  </p>
                  <p className="mt-0.5 text-xs text-[#E8EFE6]/90">
                    Sabtu, 12 Desember 2026
                  </p>
                </div>
                <span className="rounded-full bg-white/20 px-3 py-1 text-xs font-semibold">
                  Hari H
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* B. Tugas Belum Terjadwal + Calendar */}
        <div className="min-w-0 w-full self-start space-y-5 lg:col-span-5">
          <div className="rounded-3xl border border-[#DCE6DA] bg-white p-6 shadow-xs">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-[#0F3D2E]">
                Tugas Belum Terjadwal
              </h2>
              <span className="rounded-full bg-[#E8EFE6] px-2.5 py-0.5 text-[11px] font-semibold text-[#0F3D2E]">
                {unscheduledTasks.length} tugas
              </span>
            </div>
            <p className="mt-1 text-xs text-[#6B8F71]">
              Aktivitas yang belum memiliki tanggal &amp; jam pelaksanaan.
            </p>

            <div className="mt-4 space-y-2.5">
              <AnimatePresence initial={false}>
                {unscheduledTasks.map((t) => (
                  <motion.div
                    key={t.id}
                    variants={listItemVariants}
                    initial="initial"
                    animate="animate"
                    exit="exit"
                    className="flex items-center justify-between gap-2 rounded-2xl border border-[#DCE6DA] bg-[#FAF9F6] px-3.5 py-2.5"
                  >
                    <div className="min-w-0 flex-1">
                      <p
                        className={`truncate text-xs font-semibold ${t.status === "Selesai"
                          ? "text-[#6B8F71] line-through"
                          : "text-[#0F3D2E]"
                          }`}
                      >
                        {t.title}
                      </p>
                      <div className="mt-1 flex flex-wrap items-center gap-1.5">
                        <span className="text-[10px] text-[#556B5C]">
                          {t.category}
                        </span>
                        <span className="rounded-md bg-[#E8EFE6] px-2 py-0.5 text-[10px] font-semibold text-[#0F3D2E]">
                          {t.assignee}
                        </span>
                      </div>
                    </div>
                    <motion.button
                      type="button"
                      onClick={() => setModalTask(t)}
                      whileTap={{ scale: 0.96 }}
                      transition={MOTION_TRANSITIONS.micro}
                      className="shrink-0 rounded-xl bg-[#0F3D2E] px-3 py-1.5 text-[11px] font-semibold text-[#FAF9F6] transition hover:bg-[#184F3C]"
                    >
                      Jadwalkan
                    </motion.button>
                  </motion.div>
                ))}
              </AnimatePresence>
              {unscheduledTasks.length === 0 && (
                <p className="py-4 text-center text-xs text-[#6B8F71]">
                  Semua aktivitas sudah terjadwal!
                </p>
              )}
            </div>
          </div>

          <CalendarWidget schedules={schedules} />
        </div>
      </div>
    </div>
  );
}
