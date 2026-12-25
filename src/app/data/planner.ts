export type Assignee = "Adam" | "Hawa" | "Bersama";

export type ActivityStatus = "Belum Dimulai" | "Sedang Dikerjakan" | "Selesai";

export type ActivityPaymentStatus = "Belum Dibayar" | "Sebagian" | "Lunas";

export type TaskItem = {
  id: string;
  title: string;
  category: string;
  assignee: Assignee;
  description?: string;
  status: ActivityStatus;
  done: boolean;
  dueDate?: string; // tanggal penyelesaian (bukan jadwal pelaksanaan)
  scheduledDate?: string; // YYYY-MM-DD tanggal pelaksanaan
  startTime?: string; // HH:mm
  endTime?: string; // HH:mm (opsional)
  location?: string;
  notes?: string;
  budgetItemId?: string;
  budgetEstimate?: number;
  budgetNotes?: string;
  paymentStatus?: ActivityPaymentStatus;
  completedAt?: string;
  createdAt: string;
  updatedAt: string;
};

export function isTaskScheduled(task: TaskItem): boolean {
  return Boolean(task.scheduledDate?.trim() && task.startTime?.trim());
}

export type ScheduleItem = {
  id: string;
  date: string; // YYYY-MM-DD
  title: string;
  time: string;
  location: string;
  assignee: Assignee;
  done?: boolean;
};

export type BudgetPlan = "Plan A" | "Plan B";

export type BudgetItem = {
  id: string;
  title: string;
  vendor: string;
  category: string;
  amount: number;
  plan: BudgetPlan;
  paid: boolean;
};

export type PaymentMethod =
  | "Transfer Bank"
  | "QRIS"
  | "E-Wallet"
  | "Cash"
  | "Kartu Kredit";

export type TransactionSourceType =
  | "vendor"
  | "seserahan"
  | "mahar"
  | "activity"
  | "honeymoon"
  | "other";

export type PaymentTransaction = {
  id: string;
  sourceType: TransactionSourceType;
  category: string;
  vendorId?: string;
  seserahanItemId?: string;
  maharItemId?: string;
  activityId?: string;
  budgetItemId?: string;
  title: string;
  amount: number;
  date: string;
  method: PaymentMethod;
  notes?: string;
  createdAt: string;
  updatedAt: string;
};

export const initialPayments: PaymentTransaction[] = [];

export type SavingsDeposit = {
  id: string;
  amount: number;
  actor: Assignee | "Penyesuaian";
  date: string; // YYYY-MM-DD
  note?: string;
  kind?: "deposit" | "adjustment";
  createdAt: string;
};

export const initialSavingsDeposits: SavingsDeposit[] = [];

export type SeserahanUnit =
  | "Pcs"
  | "Set"
  | "Box"
  | "Pasang"
  | "Buah"
  | "Lusin"
  | "Lainnya";

export type SeserahanStatus =
  | "Belum Dibeli"
  | "Sudah Dibeli"
  | "Sedang Diproses"
  | "Sudah Dikemas"
  | "Siap Diserahkan";

export type SeserahanItem = {
  id: string;
  title: string;
  brand: string;
  category: string;
  estimate: number;
  bought: boolean;
  description?: string;
  quantity?: number;
  unit?: SeserahanUnit;
  realisasi?: number;
  store?: string;
  productUrl?: string;
  status?: SeserahanStatus;
  pic?: string;
};

export type SeserahanRecommendation = {
  id: string;
  title: string;
  brand: string;
  category: string;
  estimate: number;
};

export type VendorStatus = "Booked" | "Survey" | "Pending";

export const VENDOR_CATEGORIES = [
  "Venue",
  "Catering",
  "Dekorasi",
  "Dokumentasi",
  "Busana & Attire",
  "MUA",
  "MC & Entertainment",
  "Wedding Organizer",
  "Lainnya",
] as const;

export type VendorItem = {
  id: string;
  name: string;
  category: string;
  rating: number;
  packageDetail: string;
  notes: string;
  contact: string;
  price: number;
  status: VendorStatus;
  inBudget: boolean;
  favorite: boolean;
};

export type GuestItem = {
  id: string;
  name: string;
  category: "Tamu CPP" | "Tamu CPW";
  type: "Regular" | "VIP" | "Keluarga";
  pax: number;
  rsvp: "Hadir" | "Menunggu" | "Berhalangan";
};

export const TASK_CATEGORIES = [
  "Persiapan Awal",
  "Lamaran",
  "Seserahan, Mahar & Cincin",
  "Wedding Organizer",
  "Venue",
  "Administrasi",
  "Catering",
  "Dekorasi",
  "Attire",
  "MUA",
  "Dokumentasi",
  "Undangan & Souvenir",
  "MC & Entertainment",
  "Akad & Resepsi",
  "Transportasi & Akomodasi",
  "Keluarga & Panitia",
  "Honeymoon",
  "Persiapan Hari-H",
];

const SEED_TS = "2026-09-01T08:00:00.000Z";

export const initialTasks: TaskItem[] = [
  {
    id: "task-1",
    title: "Budgeting",
    category: "Persiapan Awal",
    assignee: "Bersama",
    status: "Selesai",
    done: true,
    dueDate: "2026-09-14",
    scheduledDate: "2026-10-05",
    startTime: "14:00",
    endTime: "15:30",
    location: "Online Meeting",
    notes: "Bahas estimasi total anggaran dan pembagian kontribusi",
    completedAt: "2026-09-12T10:00:00.000Z",
    createdAt: SEED_TS,
    updatedAt: SEED_TS,
  },
  {
    id: "task-2",
    title: "First-family-meeting",
    category: "Persiapan Awal",
    assignee: "Bersama",
    status: "Selesai",
    done: true,
    completedAt: "2026-09-18T14:00:00.000Z",
    createdAt: SEED_TS,
    updatedAt: SEED_TS,
  },
  {
    id: "task-3",
    title: "Datang ke wedding exhibition",
    category: "Persiapan Awal",
    assignee: "Bersama",
    status: "Selesai",
    done: true,
    completedAt: "2026-09-22T16:00:00.000Z",
    createdAt: SEED_TS,
    updatedAt: SEED_TS,
  },
  {
    id: "task-4",
    title: "Mengikuti kelas pre-nikah",
    category: "Persiapan Awal",
    assignee: "Bersama",
    status: "Sedang Dikerjakan",
    done: false,
    createdAt: SEED_TS,
    updatedAt: SEED_TS,
  },
  {
    id: "task-5",
    title: "Pre-marital check-up",
    category: "Persiapan Awal",
    assignee: "Bersama",
    status: "Belum Dimulai",
    done: false,
    createdAt: SEED_TS,
    updatedAt: SEED_TS,
  },
  {
    id: "task-6",
    title: "Menentukan tanggal lamaran dan pernikahan",
    category: "Persiapan Awal",
    assignee: "Bersama",
    status: "Belum Dimulai",
    done: false,
    dueDate: "2026-09-30",
    scheduledDate: "2026-09-30",
    startTime: "19:00",
    endTime: "20:30",
    location: "Rumah Keluarga",
    createdAt: SEED_TS,
    updatedAt: SEED_TS,
  },
  {
    id: "task-7",
    title: "Diskusi konsep souvenir unik & ramah lingkungan",
    category: "Lamaran",
    assignee: "Hawa",
    status: "Selesai",
    done: true,
    completedAt: "2026-09-25T11:00:00.000Z",
    createdAt: SEED_TS,
    updatedAt: SEED_TS,
  },
  {
    id: "task-8",
    title: "Booking GSG",
    category: "Venue",
    assignee: "Adam",
    status: "Belum Dimulai",
    done: false,
    dueDate: "2026-10-15",
    scheduledDate: "2026-10-15",
    startTime: "10:00",
    endTime: "11:30",
    location: "Gedung Serbaguna Utama",
    notes: "Konfirmasi DP gedung dan cek ketersediaan tanggal",
    createdAt: SEED_TS,
    updatedAt: SEED_TS,
  },
  {
    id: "task-9",
    title: "Persiapan dokumen surat pengantar RT/RW (N1-N4)",
    category: "Administrasi",
    assignee: "Adam",
    status: "Belum Dimulai",
    done: false,
    createdAt: SEED_TS,
    updatedAt: SEED_TS,
  },
];

export const initialSchedules: ScheduleItem[] = [
  {
    id: "sch-1",
    date: "2026-09-30",
    title: "Tentukan tanggal pernikahan dan opsi cadangan",
    time: "19:00 WIB",
    location: "Rumah Keluarga",
    assignee: "Bersama",
    done: true,
  },
  {
    id: "sch-2",
    date: "2026-10-05",
    title: "Bahas estimasi total anggaran dan pembagian kontribusi",
    time: "14:00 WIB",
    location: "Online Meeting",
    assignee: "Bersama",
    done: false,
  },
  {
    id: "sch-3",
    date: "2026-10-15",
    title: "Booking GSG",
    time: "10:00 WIB",
    location: "Gedung Serbaguna Utama",
    assignee: "Adam",
    done: false,
  },
  {
    id: "sch-4",
    date: "2026-10-20",
    title: "Survei awal referensi vendor dan venue",
    time: "11:00 WIB",
    location: "Jakarta Selatan",
    assignee: "Adam",
    done: false,
  },
];

export const initialBudgets: BudgetItem[] = [
  {
    id: "bud-1",
    title: "Catering",
    vendor: "KAIA Catering",
    category: "Catering",
    amount: 25800000,
    plan: "Plan A",
    paid: true,
  },
  {
    id: "bud-2",
    title: "Dekorasi",
    vendor: "KAIA Dekor",
    category: "Dekorasi",
    amount: 10800000,
    plan: "Plan A",
    paid: true,
  },
  {
    id: "bud-3",
    title: "Venue",
    vendor: "YNWA",
    category: "Venue",
    amount: 20800000,
    plan: "Plan A",
    paid: false,
  },
  {
    id: "bud-4",
    title: "Undangan",
    vendor: "KAIA Digital Printing",
    category: "Lainnya",
    amount: 2500000,
    plan: "Plan A",
    paid: false,
  },
];

export const SESERAHAN_CATEGORIES = [
  "Perlengkapan Ibadah",
  "Perhiasan",
  "Pakaian",
  "Skincare & Makeup",
  "Perawatan Tubuh",
  "Tas & Sepatu",
  "Makanan",
  "Perlengkapan Rumah",
  "Lainnya",
] as const;

export const initialSeserahan: SeserahanItem[] = [
  {
    id: "ses-1",
    title: "Set Mukena Sutra & Sajadah Premium",
    brand: "Mukena Silk Border Exclusive",
    category: "Perlengkapan Ibadah",
    estimate: 1450000,
    bought: true,
  },
  {
    id: "ses-2",
    title: "Set Skincare & Treatment Glowing",
    brand: "Laneige Glowing Package",
    category: "Skincare & Makeup",
    estimate: 2200000,
    bought: true,
  },
  {
    id: "ses-3",
    title: "Sepatu Heels & Tas Pesta",
    brand: "Charles & Keith Nude Heels",
    category: "Tas & Sepatu",
    estimate: 3100000,
    bought: false,
  },
  {
    id: "ses-4",
    title: "Set Perhiasan Kalung & Gelang Emas",
    brand: "Semar Nusantara Golden Rose",
    category: "Perhiasan",
    estimate: 8500000,
    bought: true,
  },
  {
    id: "ses-5",
    title: "Set Bedcover & Sprei Tencel King Size",
    brand: "Kintakun Tencel Luxury",
    category: "Perlengkapan Rumah",
    estimate: 1250000,
    bought: false,
  },
  {
    id: "ses-6",
    title: "Parfum Eau de Parfum Signature",
    brand: "Jo Malone English Pear 100ml",
    category: "Perawatan Tubuh",
    estimate: 1850000,
    bought: true,
  },
];

export const seserahanRecommendations: SeserahanRecommendation[] = [
  {
    id: "rec-1",
    title: "Mukena Silk Renda Mewah",
    brand: "Perlengkapan Ibadah",
    category: "Perlengkapan Ibadah",
    estimate: 450000,
  },
  {
    id: "rec-2",
    title: "Kalung Emas 17K Rose Gold",
    brand: "Perhiasan",
    category: "Perhiasan",
    estimate: 4200000,
  },
  {
    id: "rec-3",
    title: "Set Bedcover Sutra Organik",
    brand: "Perlengkapan Rumah",
    category: "Perlengkapan Rumah",
    estimate: 850000,
  },
  {
    id: "rec-4",
    title: "Chanel Coco Mademoiselle EDP",
    brand: "Perawatan Tubuh",
    category: "Perawatan Tubuh",
    estimate: 2950000,
  },
];

export const initialVendors: VendorItem[] = [
  {
    id: "ven-1",
    name: "Sasana Kriya TMII",
    category: "Venue",
    rating: 5.0,
    packageDetail:
      "Ballroom Mandira, AC Central, Kursi 500, Ruang Rias VIP Pengantin & Keluarga.",
    notes: "Sudah booking DP 30%, pelunasan H-30.",
    contact: "0812-3456-7890",
    price: 35000000,
    status: "Booked",
    inBudget: true,
    favorite: true,
  },
  {
    id: "ven-2",
    name: "Puspa Catering Wedding",
    category: "Catering",
    rating: 4.9,
    packageDetail:
      "Buffet 400 Pax + 4 Stall Gubukan (Zuppa Soup, Roast Beef, Sate Ayam, Siomay Bandung).",
    notes: "Bonus free food testing untuk 6 orang keluarga inti.",
    contact: "0813-9876-5432",
    price: 32000000,
    status: "Booked",
    inBudget: true,
    favorite: true,
  },
  {
    id: "ven-3",
    name: "Diva Decoration Jakarta",
    category: "Dekorasi",
    rating: 4.8,
    packageDetail:
      "Pelaminan Modern Minimalis 12m, Fresh Flowers Lokal & Impor, Pergola Masuk & Photobooth 360.",
    notes: "Warna tema dominan Maroon, Rose Gold, dan Warm White.",
    contact: "0856-1122-3344",
    price: 12000000,
    status: "Survey",
    inBudget: true,
    favorite: false,
  },
  {
    id: "ven-4",
    name: "Kelik Photography & Cinema",
    category: "Dokumentasi",
    rating: 4.9,
    packageDetail:
      "2 Fotografer + 2 Videografer, Drone 4K Footage, Same Day Edit Video, Album Hardcover Kolase.",
    notes: "Termasuk all softcopy master file dikirim via Flashdisk Box Kayu.",
    contact: "0878-5566-7788",
    price: 6000000,
    status: "Pending",
    inBudget: false,
    favorite: true,
  },
];

export const initialGuests: GuestItem[] = [
  {
    id: "gst-1",
    name: "Beckham",
    category: "Tamu CPP",
    type: "VIP",
    pax: 2,
    rsvp: "Hadir",
  },
  {
    id: "gst-2",
    name: "Ir Bambang",
    category: "Tamu CPW",
    type: "Keluarga",
    pax: 2,
    rsvp: "Menunggu",
  },
];

export function formatRupiah(amount: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount);
}

/**
 * Format nominal ringkas (mis. Rp 22,5 jt atau Rp 500 rb) untuk ringkasan dashboard dan Tabungan.
 */
export function formatCompactRupiah(amount: number): string {
  const abs = Math.abs(amount);
  const sign = amount < 0 ? "-" : "";

  if (abs >= 1_000_000) {
    const juta = Math.round((abs / 1_000_000) * 10) / 10;
    return `${sign}Rp ${juta.toString().replace(".", ",")} jt`;
  }
  if (abs >= 1_000) {
    return `${sign}Rp ${Math.round(abs / 1_000)} rb`;
  }
  return formatRupiah(amount);
}
