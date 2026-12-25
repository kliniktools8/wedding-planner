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
  "Emas / Logam Mulia",
  "Perhiasan",
  "Seperangkat Alat Salat",
  "Al-Qur'an",
  "Barang / Hadiah Khusus",
  "Mahar Custom",
] as const;

export type MaharCategory = string;

export const MAHAR_STATUSES = [
  "Belum Disiapkan",
  "Dalam Persiapan",
  "Selesai",
] as const;

export type MaharStatus = (typeof MAHAR_STATUSES)[number];

export type MaharItem = {
  id: string;
  name: string;
  category: string;
  description?: string;
  amountOrWeight: string;
  estimatedPrice?: number;
  actualPrice?: number;
  numericValue?: number;
  quantity?: number;
  weightGrams?: number;
  purchaseDate?: string;
  targetDate?: string;
  purchaseLocation?: string;
  mediaId?: string;
  notes?: string;
  status: MaharStatus;
  createdAt: string;
  updatedAt: string;
};

export function getMaharEstimatedCost(
  item: Pick<MaharItem, "estimatedPrice" | "actualPrice" | "numericValue">
): number {
  if (
    typeof item.estimatedPrice === "number" &&
    Number.isFinite(item.estimatedPrice) &&
    item.estimatedPrice > 0
  ) {
    return item.estimatedPrice;
  }
  if (
    typeof item.numericValue === "number" &&
    Number.isFinite(item.numericValue) &&
    item.numericValue > 0 &&
    !(
      typeof item.actualPrice === "number" &&
      Number.isFinite(item.actualPrice) &&
      item.actualPrice > 0
    )
  ) {
    return item.numericValue;
  }
  return 0;
}

export function getMaharActualCost(
  item: Pick<MaharItem, "actualPrice">
): number {
  if (
    typeof item.actualPrice === "number" &&
    Number.isFinite(item.actualPrice) &&
    item.actualPrice > 0
  ) {
    return item.actualPrice;
  }
  return 0;
}

/**
 * Harga aktual digunakan di Budgeting jika tersedia, selain itu gunakan estimasi.
 */
export function getMaharEffectiveCost(
  item: Pick<MaharItem, "actualPrice" | "estimatedPrice" | "numericValue">
): number {
  const actual = getMaharActualCost(item);
  if (actual > 0) return actual;
  return getMaharEstimatedCost(item);
}

/* ---------------- 2. MOODBOARD ---------------- */
export const MOODBOARD_CATEGORIES = [
  "Dekorasi",
  "Busana",
  "Makeup",
  "Undangan",
  "Pelaminan",
  "Catering",
  "Lainnya",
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
  "Umum",
  "Vendor",
  "Acara",
  "Keuangan",
  "Keluarga",
  "Lainnya",
] as const;

export type NoteCategory = (typeof NOTE_CATEGORIES)[number];

export type NoteItem = {
  id: string;
  title: string;
  content: string;
  category: NoteCategory;
  important: boolean;
  archived?: boolean;
  createdAt: string;
  updatedAt: string;
};

/* ---------------- 4. DOKUMEN ---------------- */
export const DOCUMENT_CATEGORIES = [
  "Administrasi Pernikahan",
  "KTP/KK",
  "KUA",
  "Bukti Pembayaran",
  "Kontrak Vendor",
  "Undangan",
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

export type HoneymoonChecklistItem = {
  id: string;
  title: string;
  packed: boolean;
  createdAt: string;
};

export type HoneymoonDocEntry = {
  id: string;
  title: string;
  notes?: string;
  mediaId?: string;
  createdAt: string;
};

export type HoneymoonBudgetSummary = {
  totalBudget: number;
  actualCost?: number;
  consumptionCost: number;
  otherCost: number;
};

export type HoneymoonPlan = {
  destination: HoneymoonDestination | null;
  transports: HoneymoonTransport[];
  accommodations: HoneymoonAccommodation[];
  itineraries: HoneymoonItineraryItem[];
  checklist: HoneymoonChecklistItem[];
  documentation: HoneymoonDocEntry[];
  budget: HoneymoonBudgetSummary;
  updatedAt: string;
};

export function getHoneymoonEstimatedCost(honeymoon: HoneymoonPlan): number {
  const itemizedSum =
    honeymoon.transports.reduce((s, t) => s + (t.cost > 0 ? t.cost : 0), 0) +
    honeymoon.accommodations.reduce((s, a) => s + (a.cost > 0 ? a.cost : 0), 0) +
    honeymoon.itineraries.reduce(
      (s, i) => s + (i.estimatedCost > 0 ? i.estimatedCost : 0),
      0
    ) +
    (honeymoon.budget.consumptionCost > 0
      ? honeymoon.budget.consumptionCost
      : 0) +
    (honeymoon.budget.otherCost > 0 ? honeymoon.budget.otherCost : 0);

  if (honeymoon.budget.totalBudget > 0) {
    return honeymoon.budget.totalBudget;
  }
  return itemizedSum;
}

export function getHoneymoonActualCost(honeymoon: HoneymoonPlan): number {
  return typeof honeymoon.budget.actualCost === "number" &&
    Number.isFinite(honeymoon.budget.actualCost) &&
    honeymoon.budget.actualCost > 0
    ? honeymoon.budget.actualCost
    : 0;
}

export function getHoneymoonEffectiveCost(honeymoon: HoneymoonPlan): number {
  const actual = getHoneymoonActualCost(honeymoon);
  if (actual > 0) return actual;
  return getHoneymoonEstimatedCost(honeymoon);
}

export type WeddingExtrasState = {
  version: number;
  maharCategories: string[];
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
    checklist: [],
    documentation: [],
    budget: {
      totalBudget: 0,
      actualCost: 0,
      consumptionCost: 0,
      otherCost: 0,
    },
    updatedAt: "",
  };
}

export function createDefaultExtrasState(): WeddingExtrasState {
  return {
    version: EXTRAS_SCHEMA_VERSION,
    maharCategories: [...MAHAR_CATEGORIES],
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

function asOptionalPositiveNumber(value: unknown): number | undefined {
  return typeof value === "number" && Number.isFinite(value) && value > 0
    ? value
    : undefined;
}

function normalizeLegacyMaharCategory(
  rawCat: unknown,
  hasStoredCategories: boolean
): string {
  const trimmed = typeof rawCat === "string" ? rawCat.trim() : "";
  if (!trimmed) return "Mahar Custom";
  if (!hasStoredCategories) {
    if (trimmed === "Emas") return "Emas / Logam Mulia";
    if (trimmed === "Lainnya") return "Mahar Custom";
  }
  return trimmed;
}

function normalizeLegacyMoodboardCategory(rawCat: unknown): MoodboardCategory {
  if (rawCat === "Gaun & Jas") return "Busana";
  if (rawCat === "Fotografi" || rawCat === "Tema Warna") return "Lainnya";
  return asEnumValue(rawCat, MOODBOARD_CATEGORIES, "Dekorasi");
}

function normalizeLegacyNoteCategory(rawCat: unknown): NoteCategory {
  if (rawCat === "Ide") return "Umum";
  if (rawCat === "Pribadi") return "Lainnya";
  return asEnumValue(rawCat, NOTE_CATEGORIES, "Umum");
}

function normalizeLegacyDocumentCategory(rawCat: unknown): DocumentCategory {
  if (rawCat === "Identitas") return "KTP/KK";
  if (rawCat === "Administrasi Nikah") return "Administrasi Pernikahan";
  if (rawCat === "Pembayaran") return "Bukti Pembayaran";
  return asEnumValue(rawCat, DOCUMENT_CATEGORIES, "Lainnya");
}

function normalizeMaharStatus(rawStatus: unknown): MaharStatus {
  if (rawStatus === "Dalam Proses") return "Dalam Persiapan";
  if (rawStatus === "Siap") return "Selesai";
  return asEnumValue(rawStatus, MAHAR_STATUSES, "Belum Disiapkan");
}

/**
 * Menormalkan payload extras dari localStorage atau file backup agar aman
 * terhadap data parsial maupun skema versi sebelumnya.
 */
export function normalizeExtrasState(raw: unknown): WeddingExtrasState {
  const defaults = createDefaultExtrasState();
  if (!isRecord(raw)) return defaults;

  const now = new Date().toISOString();
  const hasStoredMaharCategories = Array.isArray(raw.maharCategories);

  const maharItems: MaharItem[] = Array.isArray(raw.maharItems)
    ? raw.maharItems.filter(isRecord).map((item, idx) => {
        const rawEstimated = asOptionalPositiveNumber(item.estimatedPrice);
        const rawActual = asOptionalPositiveNumber(item.actualPrice);
        const rawNumeric = asOptionalPositiveNumber(item.numericValue);
        const estimatedPrice =
          rawEstimated ?? (rawActual === undefined ? rawNumeric : undefined);
        const actualPrice = rawActual;
        const effectiveNumeric = actualPrice ?? estimatedPrice ?? rawNumeric;

        return {
          id: asNonEmptyString(item.id, `mahar-${idx}`),
          name: asNonEmptyString(item.name),
          category: normalizeLegacyMaharCategory(
            item.category,
            hasStoredMaharCategories
          ),
          description:
            typeof item.description === "string" && item.description.trim()
              ? item.description
              : undefined,
          amountOrWeight: asNonEmptyString(item.amountOrWeight),
          estimatedPrice,
          actualPrice,
          numericValue: effectiveNumeric,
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
          purchaseDate:
            typeof item.purchaseDate === "string" && item.purchaseDate.trim()
              ? item.purchaseDate.trim()
              : undefined,
          targetDate:
            typeof item.targetDate === "string" && item.targetDate.trim()
              ? item.targetDate.trim()
              : undefined,
          purchaseLocation:
            typeof item.purchaseLocation === "string" &&
            item.purchaseLocation.trim()
              ? item.purchaseLocation
              : undefined,
          mediaId:
            typeof item.mediaId === "string" && item.mediaId
              ? item.mediaId
              : undefined,
          notes: typeof item.notes === "string" ? item.notes : undefined,
          status: normalizeMaharStatus(item.status),
          createdAt: asNonEmptyString(item.createdAt, now),
          updatedAt: asNonEmptyString(item.updatedAt, now),
        };
      })
    : [];

  const maharCategoriesRaw = hasStoredMaharCategories
    ? (raw.maharCategories as unknown[])
        .filter((c): c is string => typeof c === "string")
        .map((c) => c.trim())
        .filter(Boolean)
    : [...MAHAR_CATEGORIES];

  const categorySeen = new Set<string>();
  const maharCategories: string[] = [];
  for (const cat of maharCategoriesRaw) {
    const key = cat.toLowerCase();
    if (!categorySeen.has(key)) {
      categorySeen.add(key);
      maharCategories.push(cat);
    }
  }
  for (const item of maharItems) {
    const key = item.category.toLowerCase();
    if (item.category && !categorySeen.has(key)) {
      categorySeen.add(key);
      maharCategories.push(item.category);
    }
  }
  if (maharCategories.length === 0) {
    maharCategories.push(...MAHAR_CATEGORIES);
  }

  const moodboardItems: MoodboardItem[] = Array.isArray(raw.moodboardItems)
    ? raw.moodboardItems.filter(isRecord).map((item, idx) => ({
        id: asNonEmptyString(item.id, `mood-${idx}`),
        title: asNonEmptyString(item.title),
        description:
          typeof item.description === "string" ? item.description : undefined,
        category: normalizeLegacyMoodboardCategory(item.category),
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
        category: normalizeLegacyNoteCategory(item.category),
        important: Boolean(item.important),
        archived: Boolean(item.archived),
        createdAt: asNonEmptyString(item.createdAt, now),
        updatedAt: asNonEmptyString(item.updatedAt, now),
      }))
    : [];

  const documents: DocumentItem[] = Array.isArray(raw.documents)
    ? raw.documents.filter(isRecord).map((item, idx) => ({
        id: asNonEmptyString(item.id, `doc-${idx}`),
        name: asNonEmptyString(item.name),
        category: normalizeLegacyDocumentCategory(item.category),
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

  const checklist: HoneymoonChecklistItem[] =
    rawHoneymoon && Array.isArray(rawHoneymoon.checklist)
      ? rawHoneymoon.checklist.filter(isRecord).map((item, idx) => ({
          id: asNonEmptyString(item.id, `hm-chk-${idx}`),
          title: asNonEmptyString(item.title),
          packed: Boolean(item.packed),
          createdAt: asNonEmptyString(item.createdAt, now),
        }))
      : [];

  const documentation: HoneymoonDocEntry[] =
    rawHoneymoon && Array.isArray(rawHoneymoon.documentation)
      ? rawHoneymoon.documentation.filter(isRecord).map((item, idx) => ({
          id: asNonEmptyString(item.id, `hm-doc-${idx}`),
          title: asNonEmptyString(item.title),
          notes: typeof item.notes === "string" ? item.notes : undefined,
          mediaId:
            typeof item.mediaId === "string" && item.mediaId
              ? item.mediaId
              : undefined,
          createdAt: asNonEmptyString(item.createdAt, now),
        }))
      : [];

  const rawBudget =
    rawHoneymoon && isRecord(rawHoneymoon.budget) ? rawHoneymoon.budget : null;

  const honeymoon: HoneymoonPlan = {
    destination,
    transports,
    accommodations,
    itineraries,
    checklist,
    documentation,
    budget: {
      totalBudget: rawBudget ? asFiniteNumber(rawBudget.totalBudget, 0) : 0,
      actualCost: rawBudget ? asFiniteNumber(rawBudget.actualCost, 0) : 0,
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
    maharCategories,
    maharItems,
    moodboardItems,
    notes,
    documents,
    familyMembers,
    honeymoon,
  };
}
