"use client";

import { useEffect, useRef, useState } from "react";
import { BudgetItem, TaskItem, formatRupiah } from "../../data/planner";
import {
  AnimatedCollapse,
  AnimatedModal,
  MOTION_TRANSITIONS,
  motion,
} from "../motion";

type LinkBudgetModalProps = {
  task: TaskItem | null;
  budgets: BudgetItem[];
  onCancel: () => void;
  onConfirm: (taskId: string, budgetItemId: string) => void;
};

type LinkBudgetModalContentProps = {
  task: TaskItem;
  budgets: BudgetItem[];
  onCancel: () => void;
  onConfirm: (taskId: string, budgetItemId: string) => void;
};

function LinkBudgetModalContent({
  task,
  budgets,
  onCancel,
  onConfirm,
}: LinkBudgetModalContentProps) {
  const categories = Array.from(new Set(budgets.map((b) => b.category)));
  const currentLinked = task.budgetItemId
    ? budgets.find((b) => b.id === task.budgetItemId)
    : undefined;

  const [selectedCategory, setSelectedCategory] = useState<string>(
    currentLinked?.category ?? "Semua"
  );
  const filteredBudgets =
    selectedCategory === "Semua"
      ? budgets
      : budgets.filter((b) => b.category === selectedCategory);

  const [selectedBudgetId, setSelectedBudgetId] = useState<string>(
    currentLinked?.id ?? filteredBudgets[0]?.id ?? ""
  );

  const activeBudget = budgets.find((b) => b.id === selectedBudgetId);

  const handleCategoryChange = (cat: string) => {
    setSelectedCategory(cat);
    const nextList =
      cat === "Semua" ? budgets : budgets.filter((b) => b.category === cat);
    setSelectedBudgetId(nextList[0]?.id ?? "");
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedBudgetId) return;
    onConfirm(task.id, selectedBudgetId);
  };

  return (
    <>
      <div className="mb-4 border-b border-[#E8EFE6] pb-3">
        <h3
          id="link-budget-modal-title"
          className="text-lg font-bold text-[#0F3D2E]"
        >
          Hubungkan ke Anggaran
        </h3>
        <p className="mt-0.5 text-xs text-[#6B8F71]">
          Pilih kebutuhan anggaran untuk dihubungkan secara manual dengan{" "}
          <span className="font-semibold text-[#0F3D2E]">{task.title}</span>.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="mb-1.5 block text-xs font-semibold text-[#0F3D2E]">
            1. Pilih Kategori Anggaran
          </label>
          <select
            value={selectedCategory}
            onChange={(e) => handleCategoryChange(e.target.value)}
            className="w-full rounded-xl border border-[#DCE6DA] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#0F3D2E] outline-none focus:border-[#0F3D2E]"
          >
            <option value="Semua">Semua Kategori ({budgets.length})</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold text-[#0F3D2E]">
            2. Pilih Kebutuhan Anggaran yang Tersedia
          </label>
          <select
            value={selectedBudgetId}
            onChange={(e) => setSelectedBudgetId(e.target.value)}
            className="w-full rounded-xl border border-[#DCE6DA] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#0F3D2E] outline-none focus:border-[#0F3D2E]"
          >
            {filteredBudgets.length === 0 ? (
              <option value="">Belum ada kebutuhan anggaran tersedia</option>
            ) : (
              filteredBudgets.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.title} — {formatRupiah(b.amount)} ({b.plan})
                </option>
              ))
            )}
          </select>
        </div>

        <AnimatedCollapse isOpen={Boolean(activeBudget)}>
          <div className="rounded-2xl border border-[#DCE6DA] bg-[#FAF9F6] p-4">
            <p className="text-[11px] font-semibold tracking-wider text-[#6B8F71] uppercase">
              Informasi Budget Terpilih
            </p>
            <div className="mt-2 flex items-center justify-between gap-3">
              <div>
                <p className="text-sm font-bold text-[#0F3D2E]">
                  {activeBudget?.title}
                </p>
                <p className="text-xs text-[#556B5C]">
                  Vendor: {activeBudget?.vendor} • {activeBudget?.plan}
                </p>
              </div>
              <p className="text-base font-bold text-[#0F3D2E]">
                {formatRupiah(activeBudget?.amount ?? 0)}
              </p>
            </div>
          </div>
        </AnimatedCollapse>

        <div className="flex justify-end gap-2.5 pt-2">
          <motion.button
            type="button"
            onClick={onCancel}
            whileTap={{ scale: 0.97 }}
            transition={MOTION_TRANSITIONS.micro}
            className="rounded-xl border border-[#DCE6DA] bg-white px-5 py-2.5 text-xs font-semibold text-[#556B5C] transition hover:bg-[#E8EFE6] hover:text-[#0F3D2E]"
          >
            Batal
          </motion.button>
          <motion.button
            type="submit"
            disabled={!selectedBudgetId}
            whileTap={selectedBudgetId ? { scale: 0.97 } : undefined}
            transition={MOTION_TRANSITIONS.micro}
            className="rounded-xl bg-[#0F3D2E] px-5 py-2.5 text-xs font-semibold text-[#FAF9F6] transition hover:bg-[#184F3C] disabled:opacity-50"
          >
            Hubungkan
          </motion.button>
        </div>
      </form>
    </>
  );
}

export function LinkBudgetModal({
  task,
  budgets,
  onCancel,
  onConfirm,
}: LinkBudgetModalProps) {
  const isOpen = Boolean(task);
  const onCancelRef = useRef(onCancel);

  useEffect(() => {
    onCancelRef.current = onCancel;
  }, [onCancel]);

  useEffect(() => {
    if (!isOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onCancelRef.current();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  return (
    <AnimatedModal
      isOpen={isOpen}
      ariaLabelledBy="link-budget-modal-title"
      backdropClassName="fixed inset-0 z-50 flex items-center justify-center bg-[#0F3D2E]/40 p-4 backdrop-blur-[2px]"
      panelClassName="w-full max-w-lg rounded-3xl border border-[#DCE6DA] bg-white p-6 shadow-xl outline-none"
    >
      {task && (
        <LinkBudgetModalContent
          key={task.id}
          task={task}
          budgets={budgets}
          onCancel={onCancel}
          onConfirm={onConfirm}
        />
      )}
    </AnimatedModal>
  );
}
