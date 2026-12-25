"use client";

import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import {
  ActivityPaymentStatus,
  BudgetItem,
  PaymentTransaction,
  TaskItem,
  formatRupiah,
} from "../../data/planner";
import {
  AnimatedModal,
  MOTION_TRANSITIONS,
  motion,
} from "../motion";
import { StatusPill } from "../ui";

export type TaskBudgetSavePayload = {
  budgetEstimate: number;
  paidAmount: number;
  paymentStatus: ActivityPaymentStatus;
  budgetNotes?: string;
};

type LinkBudgetModalProps = {
  task: TaskItem | null;
  budgets: BudgetItem[];
  payments: PaymentTransaction[];
  onCancel: () => void;
  onConfirm: (taskId: string, payload: TaskBudgetSavePayload) => void;
};

type LinkBudgetModalContentProps = {
  task: TaskItem;
  budgets: BudgetItem[];
  payments: PaymentTransaction[];
  onCancel: () => void;
  onConfirm: (taskId: string, payload: TaskBudgetSavePayload) => void;
};

const PAYMENT_STATUS_OPTIONS: ActivityPaymentStatus[] = [
  "Belum Dibayar",
  "Sebagian",
  "Lunas",
];

function formatCurrencyDigits(rawDigits: string): string {
  const digits = rawDigits.replace(/\D/g, "");
  if (!digits) return "";
  return `Rp ${new Intl.NumberFormat("id-ID").format(Number(digits))}`;
}

function parseCurrencyDigits(value: string): number {
  const digits = value.replace(/\D/g, "");
  return digits ? Number(digits) : 0;
}

function derivePaymentStatus(
  estimate: number,
  paid: number
): ActivityPaymentStatus {
  if (estimate > 0 && paid >= estimate) return "Lunas";
  if (paid > 0) return "Sebagian";
  return "Belum Dibayar";
}

function LinkBudgetModalContent({
  task,
  budgets,
  payments,
  onCancel,
  onConfirm,
}: LinkBudgetModalContentProps) {
  const legacyLinkedBudget = task.budgetItemId
    ? budgets.find((b) => b.id === task.budgetItemId)
    : undefined;

  const existingPaidTotal = payments
    .filter(
      (p) =>
        p.activityId === task.id ||
        (legacyLinkedBudget && p.budgetItemId === legacyLinkedBudget.id)
    )
    .reduce((sum, p) => sum + p.amount, 0);

  const initialEstimate = task.budgetEstimate ?? legacyLinkedBudget?.amount ?? 0;

  const [estimateInput, setEstimateInput] = useState(
    initialEstimate > 0 ? formatCurrencyDigits(String(initialEstimate)) : ""
  );
  const [paidInput, setPaidInput] = useState(
    existingPaidTotal > 0
      ? formatCurrencyDigits(String(existingPaidTotal))
      : ""
  );
  const [paymentStatus, setPaymentStatus] = useState<ActivityPaymentStatus>(
    task.paymentStatus ?? derivePaymentStatus(initialEstimate, existingPaidTotal)
  );
  const [notesInput, setNotesInput] = useState(task.budgetNotes ?? "");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const paidFieldRef = useRef<HTMLInputElement>(null);

  const estimateAmount = parseCurrencyDigits(estimateInput);
  const paidAmount = parseCurrencyDigits(paidInput);
  const remainingAmount = Math.max(0, estimateAmount - paidAmount);

  const handleEstimateChange = (raw: string) => {
    const formatted = formatCurrencyDigits(raw);
    const nextEstimate = parseCurrencyDigits(formatted);
    setEstimateInput(formatted);
    setPaymentStatus(derivePaymentStatus(nextEstimate, paidAmount));
    if (errorMsg) setErrorMsg(null);
  };

  const handlePaidChange = (raw: string) => {
    const formatted = formatCurrencyDigits(raw);
    const nextPaid = parseCurrencyDigits(formatted);
    setPaidInput(formatted);
    setPaymentStatus(derivePaymentStatus(estimateAmount, nextPaid));
    if (errorMsg) setErrorMsg(null);
  };

  const handleStatusSelect = (nextStatus: ActivityPaymentStatus) => {
    setPaymentStatus(nextStatus);
    if (nextStatus === "Belum Dibayar") {
      setPaidInput("");
    } else if (nextStatus === "Lunas") {
      if (estimateAmount > 0) {
        setPaidInput(formatCurrencyDigits(String(estimateAmount)));
      }
    } else if (paidAmount <= 0 || (estimateAmount > 0 && paidAmount >= estimateAmount)) {
      paidFieldRef.current?.focus();
    }
    if (errorMsg) setErrorMsg(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (estimateAmount <= 0) {
      setErrorMsg("Estimasi biaya aktivitas harus lebih dari Rp 0.");
      return;
    }
    if (paymentStatus === "Sebagian" && paidAmount <= 0) {
      setErrorMsg(
        "Masukkan nominal yang sudah dibayar untuk status pembayaran Sebagian."
      );
      return;
    }

    const resolvedStatus =
      paymentStatus === "Lunas" && paidAmount < estimateAmount
        ? derivePaymentStatus(estimateAmount, paidAmount)
        : paymentStatus === "Belum Dibayar" && paidAmount > 0
          ? derivePaymentStatus(estimateAmount, paidAmount)
          : derivePaymentStatus(estimateAmount, paidAmount);

    onConfirm(task.id, {
      budgetEstimate: estimateAmount,
      paidAmount,
      paymentStatus: resolvedStatus,
      budgetNotes: notesInput.trim() || undefined,
    });
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex shrink-0 items-start justify-between gap-3 border-b border-divider px-5 py-4">
        <div className="min-w-0 flex-1">
          <h3
            id="link-budget-modal-title"
            className="font-serif text-lg font-medium text-foreground sm:text-xl"
          >
            Hubungkan Anggaran Aktivitas
          </h3>
          <p className="mt-0.5 text-xs text-secondary-foreground">
            Estimasi biaya otomatis masuk ke Budgeting kategori Aktivitas.
          </p>
        </div>

        <button
          type="button"
          onClick={onCancel}
          aria-label="Tutup form anggaran aktivitas"
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-border bg-surface-subtle text-secondary-foreground transition hover:bg-surface-muted hover:text-foreground"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <form
        onSubmit={handleSubmit}
        className="min-h-0 flex-1 space-y-3.5 overflow-y-auto px-5 py-4 pb-[calc(18px+env(safe-area-inset-bottom,0px))] sm:pb-5"
      >
        {errorMsg && (
          <div className="rounded-xl border border-accent-rose/35 bg-accent-rose-soft px-3.5 py-2.5 text-xs font-medium text-accent-rose">
            {errorMsg}
          </div>
        )}

        {/* Nama Aktivitas & Kategori Anggaran Otomatis */}
        <div className="grid grid-cols-1 gap-2.5 rounded-2xl border border-border bg-surface-subtle p-3.5 sm:grid-cols-2">
          <div className="min-w-0">
            <p className="text-[11px] font-medium text-muted-foreground">
              Nama Aktivitas
            </p>
            <p className="mt-0.5 break-words text-sm font-semibold text-foreground">
              {task.title}
            </p>
          </div>
          <div className="min-w-0">
            <p className="text-[11px] font-medium text-muted-foreground">
              Kategori Anggaran
            </p>
            <div className="mt-1 flex items-center gap-1.5">
              <span className="text-sm font-semibold text-foreground">
                Aktivitas
              </span>
              <StatusPill tone="ok">Otomatis</StatusPill>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label
              htmlFor="task-budget-estimate"
              className="mb-1.5 block text-xs font-semibold text-foreground"
            >
              Estimasi biaya (Rp) <span className="text-accent-gold">*</span>
            </label>
            <input
              id="task-budget-estimate"
              type="text"
              inputMode="numeric"
              autoFocus
              value={estimateInput}
              onChange={(e) => handleEstimateChange(e.target.value)}
              placeholder="Rp 2.500.000"
              className="min-h-11 w-full rounded-xl border border-border bg-surface-subtle px-3.5 text-sm text-foreground outline-none transition placeholder:text-muted-foreground focus:border-primary tabular-nums-wedding"
            />
          </div>

          <div>
            <label
              htmlFor="task-budget-paid"
              className="mb-1.5 block text-xs font-semibold text-foreground"
            >
              Nominal sudah dibayar (Rp)
            </label>
            <input
              id="task-budget-paid"
              ref={paidFieldRef}
              type="text"
              inputMode="numeric"
              value={paidInput}
              onChange={(e) => handlePaidChange(e.target.value)}
              placeholder="Rp 0"
              className="min-h-11 w-full rounded-xl border border-border bg-surface-subtle px-3.5 text-sm text-foreground outline-none transition placeholder:text-muted-foreground focus:border-primary tabular-nums-wedding"
            />
          </div>
        </div>

        {/* Sisa Pembayaran Otomatis */}
        <div className="flex items-center justify-between gap-3 rounded-2xl border border-border bg-surface-subtle/70 px-3.5 py-2.5">
          <span className="text-xs font-medium text-secondary-foreground">
            Sisa pembayaran (otomatis)
          </span>
          <span
            className={`font-serif text-base font-medium tabular-nums-wedding ${
              remainingAmount === 0 && estimateAmount > 0
                ? "text-status-ok"
                : "text-foreground"
            }`}
          >
            {formatRupiah(remainingAmount)}
          </span>
        </div>

        {/* Status Pembayaran */}
        <div>
          <span className="mb-1.5 block text-xs font-semibold text-foreground">
            Status pembayaran
          </span>
          <div
            className="grid grid-cols-3 gap-1.5"
            role="group"
            aria-label="Status pembayaran aktivitas"
          >
            {PAYMENT_STATUS_OPTIONS.map((opt) => {
              const active = paymentStatus === opt;
              return (
                <button
                  key={opt}
                  type="button"
                  onClick={() => handleStatusSelect(opt)}
                  aria-pressed={active}
                  className={`min-h-10 rounded-xl border px-2 text-xs font-semibold transition ${
                    active
                      ? opt === "Lunas"
                        ? "border-status-ok bg-status-ok-soft text-status-ok"
                        : opt === "Sebagian"
                          ? "border-accent-gold bg-accent-gold-soft text-[#5C4212] dark:text-[#F4E9D0]"
                          : "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-surface-subtle text-secondary-foreground hover:border-accent-sage hover:text-foreground"
                  }`}
                >
                  {opt}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <label
            htmlFor="task-budget-notes"
            className="mb-1.5 block text-xs font-semibold text-foreground"
          >
            Catatan tambahan{" "}
            <span className="font-normal text-muted-foreground">(opsional)</span>
          </label>
          <textarea
            id="task-budget-notes"
            rows={2}
            value={notesInput}
            onChange={(e) => setNotesInput(e.target.value)}
            placeholder="Contoh: DP tahap 1 via transfer BCA / jadwal pelunasan..."
            className="w-full resize-none rounded-xl border border-border bg-surface-subtle px-3.5 py-2.5 text-sm text-foreground outline-none transition placeholder:text-muted-foreground focus:border-primary"
          />
        </div>

        <div className="flex justify-end gap-2.5 pt-1">
          <motion.button
            type="button"
            onClick={onCancel}
            whileTap={{ scale: 0.97 }}
            transition={MOTION_TRANSITIONS.micro}
            className="min-h-11 rounded-full border border-border bg-surface px-5 text-xs font-semibold text-secondary-foreground transition hover:bg-surface-muted hover:text-foreground"
          >
            Batal
          </motion.button>
          <motion.button
            type="submit"
            whileTap={{ scale: 0.97 }}
            transition={MOTION_TRANSITIONS.micro}
            className="min-h-11 rounded-full bg-primary px-5 text-xs font-semibold text-primary-foreground transition hover:bg-primary-hover"
          >
            Simpan Anggaran
          </motion.button>
        </div>
      </form>
    </div>
  );
}

export function LinkBudgetModal({
  task,
  budgets,
  payments,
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

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onCancelRef.current();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  return (
    <AnimatedModal
      isOpen={isOpen}
      onBackdropClick={onCancel}
      ariaLabelledBy="link-budget-modal-title"
      backdropClassName="fixed inset-0 z-50 flex items-end justify-center overscroll-contain bg-black/48 p-0 dark:bg-black/68 sm:items-center sm:p-4"
      panelClassName="flex max-h-[90dvh] w-full max-w-lg flex-col overflow-hidden overscroll-contain rounded-t-[28px] border border-border bg-surface text-foreground shadow-xl outline-none sm:rounded-3xl"
    >
      {task && (
        <LinkBudgetModalContent
          key={task.id}
          task={task}
          budgets={budgets}
          payments={payments}
          onCancel={onCancel}
          onConfirm={onConfirm}
        />
      )}
    </AnimatedModal>
  );
}
