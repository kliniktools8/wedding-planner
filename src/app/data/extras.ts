export const EXTRAS_STORAGE_KEY = "wedding-planner-extras-v1";
export const EXTRAS_SCHEMA_VERSION = 1;

export type StorageOperationResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: string };

export type MediaModuleKey =
  | "mahar"
  | "moodboard"
  | "dokumen"
  | "keluarga"
  | "bulan-madu";

/* ---------------- 1. MAS KAWIN & MAHAR ---------------- */
export const MAHAR_CATEGORIES = [
  "Uang Tunai",
  "Emas",
  "Perhiasan",
  "Seperangkat Alat Salat",
  "Lainnya",
] as const;

export type MaharCategory = (typeof MAHAR_CATEGORIES)[number];

export const MAHAR_STATUSES = [
  "Belum Disiapkan",
  "Dalam Persiapan",
  "Selesai",
] as const;

export type MaharStatus = (typeof MAHAR_STATUSES)[number];

export type MaharItem = {
  id: string;
  name: string;
  category: MaharCategory;
  amountOrWeight: string;
  numericValue?: number;
  quantity?: number;
  weightGrams?: number;
  mediaId?: string;
  notes?: string;
  status: MaharStatus;
  createdAt: string;
  updatedAt: string;
};

/* ---------------- 2. MOODBOARD ---------------- */
export const MOODBOARD_CATEGORIES = [
  "Dekorasi",
  "Gaun & Jas",
  "Makeup",
  "Pelaminan",
  "Undangan",
  "Fotografi",
  "Tema Warna",
] as const;

export type MoodboardCategory = (typeof MOODBOARD_CATEGORIES)[number];

export type MoodboardItem = {
  id: string;
  title: string;
  description?: string;
  category: MoodboardCategory;
  sourceType: "upload" | "url";
  mediaId?: string;
  imageUrl?: string;
  favorite: boolean;
  createdAt: string;
  updatedAt: string;
};

/* ---------------- 3. CATATAN ---------------- */
export const NOTE_CATEGORIES = [
  "Ide",
  "Keluarga",
  "Vendor",
  "Acara",
  "Pribadi",
] as const;

export type NoteCategory = (typeof NOTE_CATEGORIES)[number];

export type NoteItem = {
  id: string;
  title: string;
  content: string;
  category: NoteCategory;
  important: boolean;
  createdAt: string;
  updatedAt: string;
};

/* ---------------- 4. DOKUMEN ---------------- */
export const DOCUMENT_CATEGORIES = [
  "Identitas",
  "Administrasi Nikah",
  "Kontrak Vendor",
  "Pembayaran",
  "Lainnya",
] as const;

export type DocumentCategory = (typeof DOCUMENT_CATEGORIES)[number];

export const DOCUMENT_STATUSES = [
  "Belum Lengkap",
  "Dalam Proses",
  "Lengkap",
] as const;

export type DocumentStatus = (typeof DOCUMENT_STATUSES)[number];

export type DocumentItem = {
  id: string;
  name: string;
  category: DocumentCategory;
  documentDate: string;
  status: DocumentStatus;
  notes?: string;
  mediaId: string;
  fileName: string;
  mimeType: string;
  fileSize: number;
  isPrivate: boolean;
  createdAt: string;
  updatedAt: string;
};

/* ---------------- 5. SUSUNAN KELUARGA ---------------- */
export const FAMILY_SIDES = [
  "Mempelai Pria",
  "Mempelai Wanita",
] as const;

export type FamilySide = (typeof FAMILY_SIDES)[number];

export const FAMILY_SPECIAL_ROLES = [
  "Orang Tua",
  "Wali",
  "Saksi",
  "Pendamping Acara",
] as const;

export type FamilySpecialRole = (typeof FAMILY_SPECIAL_ROLES)[number];

export type FamilyMember = {
  id: string;
  side: FamilySide;
  name: string;
  relation: string;
  phone?: string;
  eventRole?: string;
  specialRoles: FamilySpecialRole[];
  mediaId?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
};

/* ---------------- 6. BULAN MADU ---------------- */
export type HoneymoonDestination = {
  id: string;
  name: string;
  city: string;
  country: string;
  departureDate: string;
  returnDate: string;
  mediaId?: string;
  notes?: string;
};

export type HoneymoonTransport = {
  id: string;
  type: string;
  ticketInfo: string;
  departureSchedule: string;
  cost: number;
};

export type HoneymoonAccommodation = {
  id: string;
  hotelName: string;
  address: string;
  checkInDate: string;
  checkOutDate: string;
  cost: number;
  reservationInfo: string;
};

export type HoneymoonItineraryItem = {
  id: string;
  date: string;
  time: string;
  location: string;
  activity: string;
  estimatedCost: number;
};

export type HoneymoonBudgetSummary = {
  totalBudget: number;
  consumptionCost: number;
  otherCost: number;
};

export type HoneymoonPlan = {
  destination: HoneymoonDestination | null;
  transports: HoneymoonTransport[];
  accommodations: HoneymoonAccommodation[];
  itineraries: HoneymoonItineraryItem[];
  budget: HoneymoonBudgetSummary;
  updatedAt: string;
};

export type WeddingExtrasState = {
  version: number;
  maharItems: MaharItem[];
  moodboardItems: MoodboardItem[];
  notes: NoteItem[];
  documents: DocumentItem[];
  familyMembers: FamilyMember[];
  honeymoon: HoneymoonPlan;
};

export function createDefaultHoneymoonPlan(): HoneymoonPlan {
  return {
    destination: null,
    transports: [],
    accommodations: [],
    itineraries: [],
    budget: {
      totalBudget: 0,
      consumptionCost: 0,
      otherCost: 0,
    },
    updatedAt: "",
  };
}

export function createDefaultExtrasState(): WeddingExtrasState {
  return {
    version: EXTRAS_SCHEMA_VERSION,
    maharItems: [],
    moodboardItems: [],
    notes: [],
    documents: [],
    familyMembers: [],
    honeymoon: createDefaultHoneymoonPlan(),
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function asNonEmptyString(value: unknown, fallback = ""): string {
  return typeof value === "string" ? value : fallback;
}

function asFiniteNumber(value: unknown, fallback = 0): number {
  return typeof value === "number" && Number.isFinite(value) && value >= 0
    ? value
    : fallback;
}

function asEnumValue<T extends string>(
  value: unknown,
  allowed: readonly T[],
  fallback: T
): T {
  return typeof value === "string" && (allowed as readonly string[]).includes(value)
    ? (value as T)
    : fallback;
}

/**
 * Menormalkan payload extras dari localStorage atau file backup agar aman
 * terhadap data parsial maupun skema versi sebelumnya.
 */
export function normalizeExtrasState(raw: unknown): WeddingExtrasState {
  const defaults = createDefaultExtrasState();
  if (!isRecord(raw)) return defaults;

  const now = new Date().toISOString();

  const maharItems: MaharItem[] = Array.isArray(raw.maharItems)
    ? raw.maharItems.filter(isRecord).map((item, idx) => ({
        id: asNonEmptyString(item.id, `mahar-${idx}`),
        name: asNonEmptyString(item.name),
        category: asEnumValue(item.category, MAHAR_CATEGORIES, "Lainnya"),
        amountOrWeight: asNonEmptyString(item.amountOrWeight),
        numericValue:
          typeof item.numericValue === "number" && Number.isFinite(item.numericValue)
            ? Math.max(0, item.numericValue)
            : undefined,
        quantity:
          typeof item.quantity === "number" &&
          Number.isFinite(item.quantity) &&
          item.quantity > 0
            ? Math.floor(item.quantity)
            : undefined,
        weightGrams:
          typeof item.weightGrams === "number" &&
          Number.isFinite(item.weightGrams) &&
          item.weightGrams > 0
            ? item.weightGrams
            : undefined,
        mediaId:
          typeof item.mediaId === "string" && item.mediaId ? item.mediaId : undefined,
        notes: typeof item.notes === "string" ? item.notes : undefined,
        status: asEnumValue(item.status, MAHAR_STATUSES, "Belum Disiapkan"),
        createdAt: asNonEmptyString(item.createdAt, now),
        updatedAt: asNonEmptyString(item.updatedAt, now),
      }))
    : [];

  const moodboardItems: MoodboardItem[] = Array.isArray(raw.moodboardItems)
    ? raw.moodboardItems.filter(isRecord).map((item, idx) => ({
        id: asNonEmptyString(item.id, `mood-${idx}`),
        title: asNonEmptyString(item.title),
        description:
          typeof item.description === "string" ? item.description : undefined,
        category: asEnumValue(item.category, MOODBOARD_CATEGORIES, "Dekorasi"),
        sourceType: item.sourceType === "url" ? "url" : "upload",
        mediaId:
          typeof item.mediaId === "string" && item.mediaId ? item.mediaId : undefined,
        imageUrl:
          typeof item.imageUrl === "string" && item.imageUrl ? item.imageUrl : undefined,
        favorite: Boolean(item.favorite),
        createdAt: asNonEmptyString(item.createdAt, now),
        updatedAt: asNonEmptyString(item.updatedAt, now),
      }))
    : [];

  const notes: NoteItem[] = Array.isArray(raw.notes)
    ? raw.notes.filter(isRecord).map((item, idx) => ({
        id: asNonEmptyString(item.id, `note-${idx}`),
        title: asNonEmptyString(item.title),
        content: asNonEmptyString(item.content),
        category: asEnumValue(item.category, NOTE_CATEGORIES, "Ide"),
        important: Boolean(item.important),
        createdAt: asNonEmptyString(item.createdAt, now),
        updatedAt: asNonEmptyString(item.updatedAt, now),
      }))
    : [];

  const documents: DocumentItem[] = Array.isArray(raw.documents)
    ? raw.documents.filter(isRecord).map((item, idx) => ({
        id: asNonEmptyString(item.id, `doc-${idx}`),
        name: asNonEmptyString(item.name),
        category: asEnumValue(item.category, DOCUMENT_CATEGORIES, "Lainnya"),
        documentDate: asNonEmptyString(item.documentDate),
        status: asEnumValue(item.status, DOCUMENT_STATUSES, "Belum Lengkap"),
        notes: typeof item.notes === "string" ? item.notes : undefined,
        mediaId: asNonEmptyString(item.mediaId),
        fileName: asNonEmptyString(item.fileName),
        mimeType: asNonEmptyString(item.mimeType, "application/octet-stream"),
        fileSize: asFiniteNumber(item.fileSize, 0),
        isPrivate: item.isPrivate !== false,
        createdAt: asNonEmptyString(item.createdAt, now),
        updatedAt: asNonEmptyString(item.updatedAt, now),
      }))
    : [];

  const familyMembers: FamilyMember[] = Array.isArray(raw.familyMembers)
    ? raw.familyMembers.filter(isRecord).map((item, idx) => ({
        id: asNonEmptyString(item.id, `fam-${idx}`),
        side: asEnumValue(item.side, FAMILY_SIDES, "Mempelai Pria"),
        name: asNonEmptyString(item.name),
        relation: asNonEmptyString(item.relation),
        phone: typeof item.phone === "string" ? item.phone : undefined,
        eventRole:
          typeof item.eventRole === "string" ? item.eventRole : undefined,
        specialRoles: Array.isArray(item.specialRoles)
          ? item.specialRoles.filter(
              (r): r is FamilySpecialRole =>
                typeof r === "string" &&
                (FAMILY_SPECIAL_ROLES as readonly string[]).includes(r)
            )
          : [],
        mediaId:
          typeof item.mediaId === "string" && item.mediaId ? item.mediaId : undefined,
        notes: typeof item.notes === "string" ? item.notes : undefined,
        createdAt: asNonEmptyString(item.createdAt, now),
        updatedAt: asNonEmptyString(item.updatedAt, now),
      }))
    : [];

  const rawHoneymoon = isRecord(raw.honeymoon) ? raw.honeymoon : null;
  const rawDest =
    rawHoneymoon && isRecord(rawHoneymoon.destination)
      ? rawHoneymoon.destination
      : null;

  const destination: HoneymoonDestination | null = rawDest
    ? {
        id: asNonEmptyString(rawDest.id, "hm-dest-1"),
        name: asNonEmptyString(rawDest.name),
        city: asNonEmptyString(rawDest.city),
        country: asNonEmptyString(rawDest.country),
        departureDate: asNonEmptyString(rawDest.departureDate),
        returnDate: asNonEmptyString(rawDest.returnDate),
        mediaId:
          typeof rawDest.mediaId === "string" && rawDest.mediaId
            ? rawDest.mediaId
            : undefined,
        notes: typeof rawDest.notes === "string" ? rawDest.notes : undefined,
      }
    : null;

  const transports: HoneymoonTransport[] =
    rawHoneymoon && Array.isArray(rawHoneymoon.transports)
      ? rawHoneymoon.transports.filter(isRecord).map((item, idx) => ({
          id: asNonEmptyString(item.id, `hm-tr-${idx}`),
          type: asNonEmptyString(item.type),
          ticketInfo: asNonEmptyString(item.ticketInfo),
          departureSchedule: asNonEmptyString(item.departureSchedule),
          cost: asFiniteNumber(item.cost, 0),
        }))
      : [];

  const accommodations: HoneymoonAccommodation[] =
    rawHoneymoon && Array.isArray(rawHoneymoon.accommodations)
      ? rawHoneymoon.accommodations.filter(isRecord).map((item, idx) => ({
          id: asNonEmptyString(item.id, `hm-acc-${idx}`),
          hotelName: asNonEmptyString(item.hotelName),
          address: asNonEmptyString(item.address),
          checkInDate: asNonEmptyString(item.checkInDate),
          checkOutDate: asNonEmptyString(item.checkOutDate),
          cost: asFiniteNumber(item.cost, 0),
          reservationInfo: asNonEmptyString(item.reservationInfo),
        }))
      : [];

  const itineraries: HoneymoonItineraryItem[] =
    rawHoneymoon && Array.isArray(rawHoneymoon.itineraries)
      ? rawHoneymoon.itineraries.filter(isRecord).map((item, idx) => ({
          id: asNonEmptyString(item.id, `hm-it-${idx}`),
          date: asNonEmptyString(item.date),
          time: asNonEmptyString(item.time),
          location: asNonEmptyString(item.location),
          activity: asNonEmptyString(item.activity),
          estimatedCost: asFiniteNumber(item.estimatedCost, 0),
        }))
      : [];

  const rawBudget =
    rawHoneymoon && isRecord(rawHoneymoon.budget) ? rawHoneymoon.budget : null;

  const honeymoon: HoneymoonPlan = {
    destination,
    transports,
    accommodations,
    itineraries,
    budget: {
      totalBudget: rawBudget ? asFiniteNumber(rawBudget.totalBudget, 0) : 0,
      consumptionCost: rawBudget
        ? asFiniteNumber(rawBudget.consumptionCost, 0)
        : 0,
      otherCost: rawBudget ? asFiniteNumber(rawBudget.otherCost, 0) : 0,
    },
    updatedAt: rawHoneymoon ? asNonEmptyString(rawHoneymoon.updatedAt) : "",
  };

  return {
    version:
      typeof raw.version === "number" && Number.isFinite(raw.version)
        ? raw.version
        : EXTRAS_SCHEMA_VERSION,
    maharItems,
    moodboardItems,
    notes,
    documents,
    familyMembers,
    honeymoon,
  };
}
