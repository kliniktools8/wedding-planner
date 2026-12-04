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
      <div className="mb-4 border-b border-[#E8EFE6] pb-3">
        <h3 className="text-lg font-bold text-[#0F3D2E]">
          {isEdit ? "Edit Jadwal Aktivitas" : "Jadwalkan Aktivitas"}
        </h3>
        <p className="mt-0.5 text-xs text-[#6B8F71]">
          Jadwal akan langsung tersinkronisasi antara Aktivitas &amp; Timeline.
        </p>
      </div>

      <AnimatedCollapse isOpen={Boolean(error)}>
        {error && (
          <div className="mb-4 rounded-xl border border-[#D4AF37] bg-[#FAF9F6] px-3.5 py-2.5 text-xs font-semibold text-[#0F3D2E]">
            {error}
          </div>
        )}
      </AnimatedCollapse>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Read-only Activity Info */}
        <div className="grid gap-3 rounded-2xl border border-[#DCE6DA] bg-[#FAF9F6] p-4 sm:grid-cols-2">
          <div>
            <label className="block text-[11px] font-semibold text-[#6B8F71]">
              Nama Aktivitas
            </label>
            <p className="mt-0.5 text-sm font-semibold text-[#0F3D2E]">
              {task.title}
            </p>
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-[#6B8F71]">
              Kategori
            </label>
            <p className="mt-0.5 text-sm font-medium text-[#0F3D2E]">
              {task.category}
            </p>
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold text-[#0F3D2E]">
            Penanggung Jawab
          </label>
          <select
            value={assignee}
            onChange={(e) => setAssignee(e.target.value as Assignee)}
            className="w-full rounded-xl border border-[#DCE6DA] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#0F3D2E] outline-none focus:border-[#0F3D2E]"
          >
            <option value="Adam">Adam</option>
            <option value="Hawa">Hawa</option>
            <option value="Bersama">Bersama</option>
          </select>
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#0F3D2E]">
              Tanggal Pelaksanaan *
            </label>
            <input
              type="date"
              required
              value={scheduledDate}
              onChange={(e) => setScheduledDate(e.target.value)}
              className="w-full rounded-xl border border-[#DCE6DA] bg-[#FAF9F6] px-3 py-2 text-xs text-[#0F3D2E] outline-none focus:border-[#0F3D2E]"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#0F3D2E]">
              Jam Mulai *
            </label>
            <input
              type="time"
              required
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
              className="w-full rounded-xl border border-[#DCE6DA] bg-[#FAF9F6] px-3 py-2 text-xs text-[#0F3D2E] outline-none focus:border-[#0F3D2E]"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#0F3D2E]">
              Jam Selesai
            </label>
            <input
              type="time"
              value={endTime}
              onChange={(e) => setEndTime(e.target.value)}
              className="w-full rounded-xl border border-[#DCE6DA] bg-[#FAF9F6] px-3 py-2 text-xs text-[#0F3D2E] outline-none focus:border-[#0F3D2E]"
            />
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold text-[#0F3D2E]">
            Lokasi <span className="font-normal text-[#6B8F71]">(opsional)</span>
          </label>
          <input
            type="text"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="Contoh: Gedung Serbaguna / Online Meeting"
            className="w-full rounded-xl border border-[#DCE6DA] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#0F3D2E] outline-none focus:border-[#0F3D2E]"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold text-[#0F3D2E]">
            Catatan <span className="font-normal text-[#6B8F71]">(opsional)</span>
          </label>
          <textarea
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Catatan tambahan pelaksanaan..."
            className="w-full rounded-xl border border-[#DCE6DA] bg-[#FAF9F6] px-3.5 py-2 text-sm text-[#0F3D2E] outline-none focus:border-[#0F3D2E]"
          />
        </div>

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
            whileTap={{ scale: 0.97 }}
            transition={MOTION_TRANSITIONS.micro}
            className="rounded-xl bg-[#0F3D2E] px-5 py-2.5 text-xs font-semibold text-[#FAF9F6] transition hover:bg-[#184F3C]"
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
      backdropClassName="fixed inset-0 z-50 flex items-center justify-center bg-[#0F3D2E]/40 p-4 backdrop-blur-[2px]"
      panelClassName="w-full max-w-lg rounded-3xl border border-[#DCE6DA] bg-white p-6 shadow-xl"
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
      backdropClassName="fixed inset-0 z-50 flex items-center justify-center bg-[#0F3D2E]/40 p-4 backdrop-blur-[2px]"
      panelClassName="w-full max-w-md rounded-3xl border border-[#DCE6DA] bg-white p-6 shadow-xl"
    >
      {task && (
        <>
          <h3 className="text-lg font-bold text-[#0F3D2E]">
            Hapus Jadwal Aktivitas?
          </h3>
          <p className="mt-2 text-xs leading-5 text-[#556B5C]">
            Jadwal pelaksanaan untuk{" "}
            <span className="font-semibold text-[#0F3D2E]">{task.title}</span>{" "}
            akan dihapus, namun aktivitas utama tidak terhapus dan akan kembali
            masuk ke <span className="font-semibold">Tugas Belum Terjadwal</span>.
          </p>

          <div className="mt-6 flex justify-end gap-2.5">
            <motion.button
              type="button"
              onClick={onCancel}
              whileTap={{ scale: 0.97 }}
              transition={MOTION_TRANSITIONS.micro}
              className="rounded-xl border border-[#DCE6DA] bg-white px-4 py-2 text-xs font-semibold text-[#556B5C] hover:bg-[#E8EFE6]"
            >
              Batal
            </motion.button>
            <motion.button
              type="button"
              onClick={onConfirm}
              whileTap={{ scale: 0.97 }}
              transition={MOTION_TRANSITIONS.micro}
              className="rounded-xl bg-red-600 px-4 py-2 text-xs font-semibold text-white hover:bg-red-700"
            >
              Ya, Hapus Jadwal
            </motion.button>
          </div>
        </>
      )}
    </AnimatedModal>
  );
}
