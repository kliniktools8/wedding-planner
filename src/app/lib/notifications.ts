import {
  formatCompactRupiah,
  formatRupiah,
  isTaskScheduled,
  type BudgetItem,
  type GuestItem,
  type PaymentTransaction,
  type TaskItem,
  type VendorItem,
} from "../data/planner";
import type { DocumentItem, HoneymoonPlan } from "../data/extras";
import type { MenuKey } from "../components/Sidebar";

export const NOTIFICATIONS_STORAGE_KEY = "wedding-planner-notifications-v1";
export const NOTIFICATIONS_SCHEMA_VERSION = 1;

export type NotificationCategory =
  | "Jadwal"
  | "Aktivitas"
  | "Anggaran"
  | "Vendor"
  | "Tamu"
  | "Umum";

export const NOTIFICATION_CATEGORIES: NotificationCategory[] = [
  "Jadwal",
  "Aktivitas",
  "Anggaran",
  "Vendor",
  "Tamu",
  "Umum",
];

export type NotificationTarget = {
  menu: MenuKey;
  anggaranTab?: "budgeting" | "dana" | "pembayaran";
  aktivitasCategory?: string | null;
  vendorCategory?: string | null;
};

export type AppNotification = {
  id: string;
  dedupeKey: string;
  category: NotificationCategory;
  title: string;
  message: string;
  createdAt: string;
  read: boolean;
  target: NotificationTarget;
};

export type NotificationsStoreState = {
  version: number;
  items: AppNotification[];
  dismissedKeys: string[];
};

export type NotificationEvaluationInput = {
  weddingDate: string;
  venueName: string;
  daysRemaining: number;
  targetBudget: number;
  collectedFund: number;
  allocatedBudget: number;
  tasks: TaskItem[];
  budgets: BudgetItem[];
  payments: PaymentTransaction[];
  vendors: VendorItem[];
  guests: GuestItem[];
  documents: DocumentItem[];
  honeymoon: HoneymoonPlan;
};

type CandidateNotification = Omit<AppNotification, "id" | "createdAt" | "read">;

const VALID_CATEGORIES = new Set<string>(NOTIFICATION_CATEGORIES);
const VALID_MENUS = new Set<string>([
  "beranda",
  "menu",
  "aktivitas",
  "jadwal",
  "anggaran",
  "seserahan",
  "vendor",
  "tamu",
  "pengaturan",
  "mahar",
  "moodboard",
  "catatan",
  "dokumen",
  "keluarga",
  "bulan-madu",
]);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function createDefaultNotificationsState(): NotificationsStoreState {
  return {
    version: NOTIFICATIONS_SCHEMA_VERSION,
    items: [],
    dismissedKeys: [],
  };
}

export function normalizeNotificationsState(
  raw: unknown
): NotificationsStoreState {
  const defaults = createDefaultNotificationsState();
  if (!isRecord(raw)) return defaults;

  const now = new Date().toISOString();
  const seenKeys = new Set<string>();

  const items: AppNotification[] = Array.isArray(raw.items)
    ? raw.items
        .filter(isRecord)
        .map((item, idx): AppNotification | null => {
          const dedupeKey =
            typeof item.dedupeKey === "string" && item.dedupeKey.trim()
              ? item.dedupeKey.trim()
              : "";
          if (!dedupeKey || seenKeys.has(dedupeKey)) return null;
          seenKeys.add(dedupeKey);

          const category: NotificationCategory =
            typeof item.category === "string" &&
            VALID_CATEGORIES.has(item.category)
              ? (item.category as NotificationCategory)
              : "Umum";

          const rawTarget = isRecord(item.target) ? item.target : {};
          const rawMenu =
            typeof rawTarget.menu === "string" &&
            VALID_MENUS.has(rawTarget.menu)
              ? (rawTarget.menu as MenuKey)
              : "beranda";

          const target: NotificationTarget = {
            menu: rawMenu,
            anggaranTab:
              rawTarget.anggaranTab === "budgeting" ||
              rawTarget.anggaranTab === "dana" ||
              rawTarget.anggaranTab === "pembayaran"
                ? rawTarget.anggaranTab
                : undefined,
            aktivitasCategory:
              typeof rawTarget.aktivitasCategory === "string"
                ? rawTarget.aktivitasCategory
                : undefined,
            vendorCategory:
              typeof rawTarget.vendorCategory === "string"
                ? rawTarget.vendorCategory
                : undefined,
          };

          return {
            id:
              typeof item.id === "string" && item.id
                ? item.id
                : `notif-${idx}-${dedupeKey}`,
            dedupeKey,
            category,
            title: typeof item.title === "string" ? item.title : "Notifikasi",
            message: typeof item.message === "string" ? item.message : "",
            createdAt:
              typeof item.createdAt === "string" && item.createdAt
                ? item.createdAt
                : now,
            read: Boolean(item.read),
            target,
          };
        })
        .filter((item): item is AppNotification => item !== null)
    : [];

  const dismissedKeys: string[] = Array.isArray(raw.dismissedKeys)
    ? Array.from(
        new Set(
          raw.dismissedKeys.filter(
            (k): k is string => typeof k === "string" && k.trim().length > 0
          )
        )
      ).slice(-250)
    : [];

  return {
    version:
      typeof raw.version === "number" && Number.isFinite(raw.version)
        ? raw.version
        : NOTIFICATIONS_SCHEMA_VERSION,
    items,
    dismissedKeys,
  };
}

export function loadNotificationsState(): NotificationsStoreState {
  if (typeof window === "undefined") {
    return createDefaultNotificationsState();
  }

  try {
    const raw = window.localStorage.getItem(NOTIFICATIONS_STORAGE_KEY);
    if (!raw) return createDefaultNotificationsState();
    return normalizeNotificationsState(JSON.parse(raw));
  } catch {
    return createDefaultNotificationsState();
  }
}

export function saveNotificationsState(state: NotificationsStoreState): void {
  if (typeof window === "undefined") return;

  try {
    window.localStorage.setItem(
      NOTIFICATIONS_STORAGE_KEY,
      JSON.stringify(state)
    );
  } catch {
    // Abaikan jika localStorage penuh atau tidak tersedia
  }
}

function parseLocalDate(dateStr?: string): Date | null {
  if (!dateStr) return null;
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr.trim());
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]) - 1;
  const day = Number(match[3]);
  if (
    !Number.isFinite(year) ||
    month < 0 ||
    month > 11 ||
    day < 1 ||
    day > 31
  ) {
    return null;
  }
  const d = new Date(year, month, day);
  d.setHours(0, 0, 0, 0);
  return Number.isNaN(d.getTime()) ? null : d;
}

function getDiffDaysFromToday(dateStr?: string): number | null {
  const target = parseLocalDate(dateStr);
  if (!target) return null;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return Math.round(
    (target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)
  );
}

function formatShortDate(dateStr: string): string {
  const parsed = parseLocalDate(dateStr);
  if (!parsed) return dateStr;
  return parsed.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

/**
 * Menghasilkan kandidat notifikasi otomatis berdasarkan state aplikasi aktual.
 * Setiap kandidat memiliki `dedupeKey` unik agar kejadian yang sama tidak duplikat.
 */
export function evaluateWeddingNotifications(
  input: NotificationEvaluationInput
): CandidateNotification[] {
  const candidates: CandidateNotification[] = [];

  // 1. JADWAL — Agenda persiapan terjadwal & countdown Hari-H
  for (const task of input.tasks) {
    if (task.status === "Selesai" || !isTaskScheduled(task)) continue;
    const schedDate = task.scheduledDate!;
    const diff = getDiffDaysFromToday(schedDate);
    if (diff === null) continue;

    if (diff === 0) {
      candidates.push({
        dedupeKey: `jadwal-today-${task.id}-${schedDate}`,
        category: "Jadwal",
        title: `Agenda hari ini: ${task.title}`,
        message: `Pukul ${task.startTime} WIB${task.location ? ` di ${task.location}` : ""}.`,
        target: { menu: "jadwal" },
      });
    } else if (diff > 0 && diff <= 7) {
      candidates.push({
        dedupeKey: `jadwal-soon-${task.id}-${schedDate}`,
        category: "Jadwal",
        title: `Agenda ${diff} hari lagi: ${task.title}`,
        message: `Dijadwalkan ${formatShortDate(schedDate)} pukul ${task.startTime} WIB.`,
        target: { menu: "jadwal" },
      });
    } else if (diff < 0) {
      candidates.push({
        dedupeKey: `jadwal-overdue-${task.id}-${schedDate}`,
        category: "Jadwal",
        title: `Agenda terlewat: ${task.title}`,
        message: `Jadwal ${formatShortDate(schedDate)} belum ditandai selesai.`,
        target: { menu: "jadwal" },
      });
    }
  }

  if (input.weddingDate && input.daysRemaining <= 30) {
    const milestoneKey =
      input.daysRemaining <= 0
        ? "h0"
        : input.daysRemaining <= 7
          ? "h7"
          : "h30";
    candidates.push({
      dedupeKey: `jadwal-harih-${input.weddingDate}-${milestoneKey}`,
      category: "Jadwal",
      title:
        input.daysRemaining <= 0
          ? "Hari Pernikahan Telah Tiba!"
          : `H-${input.daysRemaining} Menuju Pernikahan`,
      message: `Tanggal pernikahan: ${formatShortDate(input.weddingDate)}. Pastikan seluruh jadwal siap.`,
      target: { menu: "jadwal" },
    });
  }

  // 2. AKTIVITAS — Tugas belum selesai atau melewati tenggat
  for (const task of input.tasks) {
    if (task.status === "Selesai" || !task.dueDate) continue;
    const diff = getDiffDaysFromToday(task.dueDate);
    if (diff === null) continue;

    if (diff < 0) {
      candidates.push({
        dedupeKey: `aktivitas-overdue-${task.id}-${task.dueDate}`,
        category: "Aktivitas",
        title: `Tugas melewati tenggat: ${task.title}`,
        message: `Kategori ${task.category} · tenggat ${formatShortDate(task.dueDate)}.`,
        target: { menu: "aktivitas", aktivitasCategory: task.category },
      });
    } else if (diff <= 3) {
      candidates.push({
        dedupeKey: `aktivitas-due-${task.id}-${task.dueDate}-${diff === 0 ? "today" : "soon"}`,
        category: "Aktivitas",
        title:
          diff === 0
            ? `Tenggat tugas hari ini: ${task.title}`
            : `Tenggat ${diff} hari lagi: ${task.title}`,
        message: `Kategori ${task.category} · penanggung jawab ${task.assignee}.`,
        target: { menu: "aktivitas", aktivitasCategory: task.category },
      });
    }
  }

  // 3. ANGGARAN — Pembayaran jatuh tempo & perkembangan dana pernikahan
  for (const task of input.tasks) {
    if (typeof task.budgetEstimate !== "number" || task.budgetEstimate <= 0) {
      continue;
    }
    const paid = input.payments
      .filter((p) => p.activityId === task.id)
      .reduce((sum, p) => sum + p.amount, 0);
    const remaining = Math.max(0, task.budgetEstimate - paid);
    if (remaining <= 0) continue;

    const refDate = task.dueDate || task.scheduledDate;
    if (!refDate) continue;
    const diff = getDiffDaysFromToday(refDate);
    if (diff !== null && diff <= 7) {
      candidates.push({
        dedupeKey: `anggaran-act-due-${task.id}-${refDate}`,
        category: "Anggaran",
        title: `Pembayaran aktivitas: ${task.title}`,
        message: `Sisa ${formatCompactRupiah(remaining)} (tenggat ${formatShortDate(refDate)}).`,
        target: { menu: "anggaran", anggaranTab: "pembayaran" },
      });
    }
  }

  const manualUnpaid = input.budgets.filter(
    (b) => b.plan === "Plan A" && !b.id.startsWith("bud-ven-") && !b.paid && b.amount > 0
  );
  for (const b of manualUnpaid) {
    candidates.push({
      dedupeKey: `anggaran-manual-unpaid-${b.id}`,
      category: "Anggaran",
      title: `Pos anggaran belum lunas: ${b.title}`,
      message: `Estimasi ${formatRupiah(b.amount)}${b.vendor && b.vendor !== "-" ? ` (${b.vendor})` : ""}.`,
      target: { menu: "anggaran", anggaranTab: "pembayaran" },
    });
  }

  if (input.targetBudget > 0) {
    const fundPct = Math.round(
      (input.collectedFund / input.targetBudget) * 100
    );
    if (fundPct >= 100) {
      candidates.push({
        dedupeKey: `anggaran-fund-100-${input.targetBudget}`,
        category: "Anggaran",
        title: "Target dana pernikahan tercapai!",
        message: `Dana terkumpul ${formatCompactRupiah(input.collectedFund)} dari target ${formatCompactRupiah(input.targetBudget)}.`,
        target: { menu: "anggaran", anggaranTab: "dana" },
      });
    } else if (fundPct >= 50) {
      const tier = fundPct >= 75 ? 75 : 50;
      candidates.push({
        dedupeKey: `anggaran-fund-${tier}-${input.targetBudget}`,
        category: "Anggaran",
        title: `Dana nikah mencapai ${fundPct}% target`,
        message: `Terkumpul ${formatCompactRupiah(input.collectedFund)}, kurang ${formatCompactRupiah(input.targetBudget - input.collectedFund)}.`,
        target: { menu: "anggaran", anggaranTab: "dana" },
      });
    }

    if (input.allocatedBudget > input.targetBudget) {
      candidates.push({
        dedupeKey: `anggaran-over-${input.targetBudget}-${Math.round(input.allocatedBudget / 100_000)}`,
        category: "Anggaran",
        title: "Alokasi melebihi target anggaran",
        message: `Total alokasi ${formatCompactRupiah(input.allocatedBudget)} melampaui target ${formatCompactRupiah(input.targetBudget)}.`,
        target: { menu: "anggaran", anggaranTab: "budgeting" },
      });
    }
  }

  // 4. VENDOR — Survei & sisa pembayaran vendor Booked
  for (const v of input.vendors) {
    if (v.status === "Survey") {
      candidates.push({
        dedupeKey: `vendor-survey-${v.id}`,
        category: "Vendor",
        title: `Survei vendor: ${v.name}`,
        message: `Kategori ${v.category} masih berstatus Survey — tindak lanjuti penawaran.`,
        target: { menu: "vendor", vendorCategory: v.category },
      });
    }

    if (v.status === "Booked" && v.price > 0) {
      const paid = input.payments
        .filter((p) => p.vendorId === v.id)
        .reduce((sum, p) => sum + p.amount, 0);
      const remaining = Math.max(0, v.price - paid);
      if (remaining > 0) {
        candidates.push({
          dedupeKey: `vendor-pay-${v.id}-${paid}`,
          category: "Vendor",
          title: `Tagihan vendor ${v.name}`,
          message: `Sisa pembayaran ${formatCompactRupiah(remaining)} dari harga ${formatCompactRupiah(v.price)}.`,
          target: { menu: "anggaran", anggaranTab: "pembayaran" },
        });
      }
    }
  }

  // 5. TAMU — Pengingat RSVP & konfirmasi kehadiran
  const pendingGuests = input.guests.filter((g) => g.rsvp === "Menunggu");
  if (pendingGuests.length > 0) {
    const pendingPax = pendingGuests.reduce((sum, g) => sum + g.pax, 0);
    candidates.push({
      dedupeKey: `tamu-rsvp-pending-${pendingGuests.length}-${pendingPax}`,
      category: "Tamu",
      title: `${pendingGuests.length} undangan menunggu RSVP`,
      message: `Total ${pendingPax} pax belum mengonfirmasi kehadiran pernikahan.`,
      target: { menu: "tamu" },
    });
  } else if (input.guests.length > 0) {
    const attendingPax = input.guests
      .filter((g) => g.rsvp === "Hadir")
      .reduce((sum, g) => sum + g.pax, 0);
    candidates.push({
      dedupeKey: `tamu-rsvp-complete-${input.guests.length}-${attendingPax}`,
      category: "Tamu",
      title: "Seluruh daftar tamu sudah merespons RSVP",
      message: `${attendingPax} pax tercatat siap menghadiri acara.`,
      target: { menu: "tamu" },
    });
  }

  // 6. UMUM — Kelengkapan informasi pernikahan, dokumen, dan bulan madu
  if (!input.weddingDate) {
    candidates.push({
      dedupeKey: "umum-missing-wedding-date",
      category: "Umum",
      title: "Tanggal pernikahan belum diatur",
      message:
        "Atur tanggal dan jadwal acara di Pengaturan agar countdown serta pengingat otomatis berjalan akurat.",
      target: { menu: "pengaturan" },
    });
  }

  const incompleteDocs = input.documents.filter(
    (d) => d.status === "Belum Lengkap"
  );
  if (incompleteDocs.length > 0) {
    candidates.push({
      dedupeKey: `umum-docs-incomplete-${incompleteDocs.length}`,
      category: "Umum",
      title: `${incompleteDocs.length} dokumen belum lengkap`,
      message: "Periksa berkas administrasi pernikahan di menu Dokumen.",
      target: { menu: "dokumen" },
    });
  }

  if (input.honeymoon.destination?.departureDate) {
    const hmDiff = getDiffDaysFromToday(
      input.honeymoon.destination.departureDate
    );
    if (hmDiff !== null && hmDiff >= 0 && hmDiff <= 14) {
      candidates.push({
        dedupeKey: `umum-honeymoon-${input.honeymoon.destination.departureDate}`,
        category: "Umum",
        title: `Persiapan Bulan Madu (${hmDiff} hari lagi)`,
        message: `Cek itinerary & checklist barang ke ${input.honeymoon.destination.name || "destinasi Anda"}.`,
        target: { menu: "bulan-madu" },
      });
    }
  }

  return candidates;
}
