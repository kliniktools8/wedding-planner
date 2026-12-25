"use client";

import { useEffect, useState } from "react";
import { Assignee, TaskItem } from "../../data/planner";
import {
  AnimatedCollapse,
  AnimatedModal,
  MOTION_TRANSITIONS,
  motion,
} from "../motion";

type SchedulePayload = {
  assignee: Assignee;
  scheduledDate: string;
  startTime: string;
  endTime?: string;
  location?: string;
  notes?: string;
};

type ScheduleModalProps = {
  task: TaskItem | null;
  onCancel: () => void;
  onSave: (taskId: string, payload: SchedulePayload) => void;
};

type ScheduleModalContentProps = {
  task: TaskItem;
  onCancel: () => void;
  onSave: (taskId: string, payload: SchedulePayload) => void;
};

function ScheduleModalContent({
  task,
  onCancel,
  onSave,
}: ScheduleModalContentProps) {
  const [assignee, setAssignee] = useState<Assignee>(task.assignee);
  const [scheduledDate, setScheduledDate] = useState(
    task.scheduledDate ?? "2026-10-20"
  );
  const [startTime, setStartTime] = useState(task.startTime ?? "10:00");
  const [endTime, setEndTime] = useState(task.endTime ?? "");
  const [location, setLocation] = useState(task.location ?? "");
  const [notes, setNotes] = useState(task.notes ?? "");
  const [error, setError] = useState<string | null>(null);

  const isEdit = Boolean(task.scheduledDate && task.startTime);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!scheduledDate.trim() || !startTime.trim()) {
      setError("Tanggal pelaksanaan dan jam mulai wajib diisi.");
      return;
    }
    setError(null);
    onSave(task.id, {
      assignee,
      scheduledDate: scheduledDate.trim(),
      startTime: startTime.trim(),
      endTime: endTime.trim() || undefined,
      location: location.trim() || undefined,
      notes: notes.trim() || undefined,
    });
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
      {/* Header Modal */}
      <div className="shrink-0 border-b border-divider px-4 pt-4 pb-3 sm:px-6 sm:pt-5">
        <h3 className="font-serif text-lg font-medium leading-snug text-foreground">
          {isEdit ? "Edit Jadwal Aktivitas" : "Jadwalkan Aktivitas"}
        </h3>
        <p className="mt-0.5 text-xs leading-snug text-secondary-foreground">
          Jadwal akan langsung tersinkronisasi antara Aktivitas &amp; Timeline.
        </p>
      </div>

      {/* Scrollable Form + Pinned Footer Actions */}
      <form
        onSubmit={handleSubmit}
        className="flex min-h-0 flex-1 flex-col overflow-hidden"
      >
        <div className="min-h-0 flex-1 space-y-3 overflow-y-auto overflow-x-hidden px-4 py-3 sm:px-6 sm:py-4">
          <AnimatedCollapse isOpen={Boolean(error)}>
            {error && (
              <div className="rounded-xl border border-accent-gold bg-accent-gold-soft px-3.5 py-2 text-xs font-semibold text-[#5C4212] dark:text-[#F4E9D0]">
                {error}
              </div>
            )}
          </AnimatedCollapse>

          {/* Read-only Activity Info */}
          <div className="grid min-w-0 gap-2 rounded-2xl border border-border bg-surface-subtle p-3 sm:grid-cols-2 sm:gap-3">
            <div className="min-w-0">
              <label className="block text-[11px] font-semibold text-muted-foreground">
                Nama Aktivitas
              </label>
              <p className="mt-0.5 break-words text-sm font-semibold leading-snug text-foreground">
                {task.title}
              </p>
            </div>
            <div className="min-w-0">
              <label className="block text-[11px] font-semibold text-muted-foreground">
                Kategori
              </label>
              <p className="mt-0.5 break-words text-sm font-medium leading-snug text-foreground">
                {task.category}
              </p>
            </div>
          </div>

          <div className="min-w-0">
            <label className="mb-1 block text-xs font-semibold text-foreground">
              Penanggung Jawab
            </label>
            <select
              value={assignee}
              onChange={(e) => setAssignee(e.target.value as Assignee)}
              className="block box-border h-12 w-full min-w-0 max-w-full rounded-xl border border-border bg-surface-subtle px-3.5 text-sm text-foreground outline-none transition focus:border-primary"
            >
              <option value="Adam">Adam</option>
              <option value="Hawa">Hawa</option>
              <option value="Bersama">Bersama</option>
            </select>
          </div>

          <div className="grid w-full min-w-0 grid-cols-1 gap-2.5 sm:grid-cols-3 sm:gap-3">
            <div className="flex w-full min-w-0 flex-col">
              <label className="mb-1 block text-xs font-semibold text-foreground">
                Tanggal Pelaksanaan *
              </label>
              <input
                type="date"
                required
                value={scheduledDate}
                onChange={(e) => setScheduledDate(e.target.value)}
                className="block box-border h-12 w-full min-w-0 max-w-full rounded-xl border border-border bg-surface-subtle px-3 text-left text-sm text-foreground outline-none transition focus:border-primary [&::-webkit-date-and-time-value]:text-left"
              />
            </div>
            <div className="flex w-full min-w-0 flex-col">
              <label className="mb-1 block text-xs font-semibold text-foreground">
                Jam Mulai *
              </label>
              <input
                type="time"
                required
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                className="block box-border h-12 w-full min-w-0 max-w-full rounded-xl border border-border bg-surface-subtle px-3 text-left text-sm text-foreground outline-none transition focus:border-primary [&::-webkit-date-and-time-value]:text-left"
              />
            </div>
            <div className="flex w-full min-w-0 flex-col">
              <label className="mb-1 block text-xs font-semibold text-foreground">
                Jam Selesai
              </label>
              <input
                type="time"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                className="block box-border h-12 w-full min-w-0 max-w-full rounded-xl border border-border bg-surface-subtle px-3 text-left text-sm text-foreground outline-none transition focus:border-primary [&::-webkit-date-and-time-value]:text-left"
              />
            </div>
          </div>

          <div className="min-w-0">
            <label className="mb-1 block text-xs font-semibold text-foreground">
              Lokasi{" "}
              <span className="font-normal text-muted-foreground">
                (opsional)
              </span>
            </label>
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="Contoh: Gedung Serbaguna / Online Meeting"
              className="block box-border h-12 w-full min-w-0 max-w-full rounded-xl border border-border bg-surface-subtle px-3.5 text-sm text-foreground outline-none placeholder:text-muted-foreground transition focus:border-primary"
            />
          </div>

          <div className="min-w-0">
            <label className="mb-1 block text-xs font-semibold text-foreground">
              Catatan{" "}
              <span className="font-normal text-muted-foreground">
                (opsional)
              </span>
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Catatan tambahan pelaksanaan..."
              className="block box-border h-20 min-h-[80px] w-full min-w-0 max-w-full resize-none rounded-xl border border-border bg-surface-subtle px-3.5 py-2.5 text-sm leading-snug text-foreground outline-none placeholder:text-muted-foreground transition focus:border-primary"
            />
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex shrink-0 items-center justify-end gap-2.5 border-t border-divider bg-surface px-4 py-3 sm:px-6 sm:py-3.5">
          <motion.button
            type="button"
            onClick={onCancel}
            whileTap={{ scale: 0.97 }}
            transition={MOTION_TRANSITIONS.micro}
            className="min-h-10 rounded-full border border-border bg-surface px-5 py-2 text-xs font-semibold text-secondary-foreground transition hover:bg-surface-muted hover:text-foreground"
          >
            Batal
          </motion.button>
          <motion.button
            type="submit"
            whileTap={{ scale: 0.97 }}
            transition={MOTION_TRANSITIONS.micro}
            className="min-h-10 rounded-full bg-primary px-5 py-2 text-xs font-semibold text-primary-foreground transition hover:bg-primary-hover"
          >
            Simpan Jadwal
          </motion.button>
        </div>
      </form>
    </div>
  );
}

function useModalEffects(isOpen: boolean, onCancel: () => void) {
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onCancel();
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onCancel]);
}

export function ScheduleModal({ task, onCancel, onSave }: ScheduleModalProps) {
  const isOpen = Boolean(task);
  useModalEffects(isOpen, onCancel);

  return (
    <AnimatedModal
      isOpen={isOpen}
      backdropClassName="fixed inset-0 z-50 flex items-end justify-center overscroll-contain bg-black/48 px-3 pt-[calc(12px+env(safe-area-inset-top,0px))] pb-[calc(12px+env(safe-area-inset-bottom,0px))] dark:bg-black/68 sm:items-center sm:p-4"
      panelClassName="flex max-h-[calc(100dvh-24px-env(safe-area-inset-top,0px)-env(safe-area-inset-bottom,0px))] w-full max-w-lg flex-col overflow-hidden overscroll-contain rounded-3xl border border-border bg-surface text-foreground shadow-xl sm:max-h-[min(88dvh,720px)]"
    >
      {task && (
        <ScheduleModalContent
          key={task.id}
          task={task}
          onCancel={onCancel}
          onSave={onSave}
        />
      )}
    </AnimatedModal>
  );
}

type ConfirmDeleteScheduleModalProps = {
  task: TaskItem | null;
  onCancel: () => void;
  onConfirm: () => void;
};

export function ConfirmDeleteScheduleModal({
  task,
  onCancel,
  onConfirm,
}: ConfirmDeleteScheduleModalProps) {
  const isOpen = Boolean(task);
  useModalEffects(isOpen, onCancel);

  return (
    <AnimatedModal
      isOpen={isOpen}
      backdropClassName="fixed inset-0 z-50 flex items-center justify-center overscroll-contain bg-black/48 p-4 dark:bg-black/68"
      panelClassName="w-full max-w-md overscroll-contain rounded-3xl border border-border bg-surface p-6 text-foreground shadow-xl"
    >
      {task && (
        <>
          <h3 className="font-serif text-lg font-medium text-foreground">
            Hapus Jadwal Aktivitas?
          </h3>
          <p className="mt-2 text-xs leading-5 text-secondary-foreground">
            Jadwal pelaksanaan untuk{" "}
            <span className="font-semibold text-foreground">{task.title}</span>{" "}
            akan dihapus, namun aktivitas utama tidak terhapus dan akan kembali
            masuk ke <span className="font-semibold">Tugas Belum Terjadwal</span>.
          </p>

          <div className="mt-6 flex justify-end gap-2.5">
            <motion.button
              type="button"
              onClick={onCancel}
              whileTap={{ scale: 0.97 }}
              transition={MOTION_TRANSITIONS.micro}
              className="rounded-full border border-border bg-surface px-4 py-2 text-xs font-semibold text-secondary-foreground hover:bg-surface-muted hover:text-foreground"
            >
              Batal
            </motion.button>
            <motion.button
              type="button"
              onClick={onConfirm}
              whileTap={{ scale: 0.97 }}
              transition={MOTION_TRANSITIONS.micro}
              className="rounded-full bg-accent-rose px-4 py-2 text-xs font-semibold text-white transition hover:brightness-95"
            >
              Ya, Hapus Jadwal
            </motion.button>
          </div>
        </>
      )}
    </AnimatedModal>
  );
}
