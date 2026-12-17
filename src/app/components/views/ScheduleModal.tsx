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
    <>
      <div className="mb-4 border-b border-divider pb-3">
        <h3 className="font-serif text-lg font-medium text-foreground">
          {isEdit ? "Edit Jadwal Aktivitas" : "Jadwalkan Aktivitas"}
        </h3>
        <p className="mt-0.5 text-xs text-secondary-foreground">
          Jadwal akan langsung tersinkronisasi antara Aktivitas &amp; Timeline.
        </p>
      </div>

      <AnimatedCollapse isOpen={Boolean(error)}>
        {error && (
          <div className="mb-4 rounded-xl border border-accent-gold bg-accent-gold-soft px-3.5 py-2.5 text-xs font-semibold text-[#5C4212] dark:text-[#F4E9D0]">
            {error}
          </div>
        )}
      </AnimatedCollapse>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Read-only Activity Info */}
        <div className="grid gap-3 rounded-2xl border border-border bg-surface-subtle p-4 sm:grid-cols-2">
          <div>
            <label className="block text-[11px] font-semibold text-muted-foreground">
              Nama Aktivitas
            </label>
            <p className="mt-0.5 text-sm font-semibold text-foreground">
              {task.title}
            </p>
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-muted-foreground">
              Kategori
            </label>
            <p className="mt-0.5 text-sm font-medium text-foreground">
              {task.category}
            </p>
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold text-foreground">
            Penanggung Jawab
          </label>
          <select
            value={assignee}
            onChange={(e) => setAssignee(e.target.value as Assignee)}
            className="w-full rounded-xl border border-border bg-surface-subtle px-3.5 py-2.5 text-sm text-foreground outline-none focus:border-primary"
          >
            <option value="Adam">Adam</option>
            <option value="Hawa">Hawa</option>
            <option value="Bersama">Bersama</option>
          </select>
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-foreground">
              Tanggal Pelaksanaan *
            </label>
            <input
              type="date"
              required
              value={scheduledDate}
              onChange={(e) => setScheduledDate(e.target.value)}
              className="w-full rounded-xl border border-border bg-surface-subtle px-3 py-2 text-xs text-foreground outline-none focus:border-primary"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-foreground">
              Jam Mulai *
            </label>
            <input
              type="time"
              required
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
              className="w-full rounded-xl border border-border bg-surface-subtle px-3 py-2 text-xs text-foreground outline-none focus:border-primary"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-foreground">
              Jam Selesai
            </label>
            <input
              type="time"
              value={endTime}
              onChange={(e) => setEndTime(e.target.value)}
              className="w-full rounded-xl border border-border bg-surface-subtle px-3 py-2 text-xs text-foreground outline-none focus:border-primary"
            />
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold text-foreground">
            Lokasi <span className="font-normal text-muted-foreground">(opsional)</span>
          </label>
          <input
            type="text"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="Contoh: Gedung Serbaguna / Online Meeting"
            className="w-full rounded-xl border border-border bg-surface-subtle px-3.5 py-2.5 text-sm text-foreground outline-none placeholder:text-muted-foreground focus:border-primary"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold text-foreground">
            Catatan <span className="font-normal text-muted-foreground">(opsional)</span>
          </label>
          <textarea
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Catatan tambahan pelaksanaan..."
            className="w-full rounded-xl border border-border bg-surface-subtle px-3.5 py-2 text-sm text-foreground outline-none placeholder:text-muted-foreground focus:border-primary"
          />
        </div>

        <div className="flex justify-end gap-2.5 pt-2">
          <motion.button
            type="button"
            onClick={onCancel}
            whileTap={{ scale: 0.97 }}
            transition={MOTION_TRANSITIONS.micro}
            className="rounded-full border border-border bg-surface px-5 py-2 text-xs font-semibold text-secondary-foreground transition hover:bg-surface-muted hover:text-foreground"
          >
            Batal
          </motion.button>
          <motion.button
            type="submit"
            whileTap={{ scale: 0.97 }}
            transition={MOTION_TRANSITIONS.micro}
            className="rounded-full bg-primary px-5 py-2 text-xs font-semibold text-primary-foreground transition hover:bg-primary-hover"
          >
            Simpan Jadwal
          </motion.button>
        </div>
      </form>
    </>
  );
}

function useModalEffects(isOpen: boolean, onCancel: () => void) {
  useEffect(() => {
    if (!isOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onCancel();
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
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
      backdropClassName="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-[2px]"
      panelClassName="w-full max-w-lg rounded-3xl border border-border bg-surface p-6 text-foreground shadow-xl"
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
      backdropClassName="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-[2px]"
      panelClassName="w-full max-w-md rounded-3xl border border-border bg-surface p-6 text-foreground shadow-xl"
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
