import type { MediaModuleKey, StorageOperationResult } from "../../data/extras";

const MEDIA_DB_NAME = "wedding-planner-media-v1";
const MEDIA_DB_VERSION = 1;
const MEDIA_STORE_NAME = "assets";

export const MAX_IMAGE_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB
export const MAX_DOCUMENT_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB

export const ALLOWED_IMAGE_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
] as const;

export const ALLOWED_DOCUMENT_MIME_TYPES = [
  "application/pdf",
  "image/jpeg",
  "image/png",
  "image/webp",
] as const;

const IMAGE_EXTENSIONS = new Set([".jpg", ".jpeg", ".png", ".webp"]);
const DOCUMENT_EXTENSIONS = new Set([".pdf", ".jpg", ".jpeg", ".png", ".webp"]);

export type MediaAssetRecord = {
  id: string;
  module: MediaModuleKey;
  fileName: string;
  mimeType: string;
  size: number;
  blob: Blob;
  createdAt: string;
};

function getFileExtension(fileName: string): string {
  const dotIndex = fileName.lastIndexOf(".");
  return dotIndex >= 0 ? fileName.slice(dotIndex).toLowerCase() : "";
}

/**
 * Memvalidasi file gambar (JPG, JPEG, PNG, WEBP) untuk Mahar, Moodboard, Keluarga, atau Bulan Madu.
 */
export function validateImageFile(file: File): StorageOperationResult<File> {
  if (!file) {
    return { ok: false, error: "File gambar tidak ditemukan." };
  }

  const ext = getFileExtension(file.name);
  const validMime = (ALLOWED_IMAGE_MIME_TYPES as readonly string[]).includes(
    file.type
  );
  const validExt = IMAGE_EXTENSIONS.has(ext);

  if (!validMime || !validExt) {
    return {
      ok: false,
      error: "Format gambar harus JPG, JPEG, PNG, atau WEBP.",
    };
  }

  if (file.size <= 0) {
    return { ok: false, error: "File gambar kosong atau rusak." };
  }

  if (file.size > MAX_IMAGE_FILE_SIZE_BYTES) {
    return {
      ok: false,
      error: "Ukuran gambar maksimal 5 MB.",
    };
  }

  return { ok: true, data: file };
}

/**
 * Memvalidasi file dokumen (PDF, JPG, JPEG, PNG) untuk pusat dokumen privat.
 */
export function validateDocumentFile(file: File): StorageOperationResult<File> {
  if (!file) {
    return { ok: false, error: "File dokumen tidak ditemukan." };
  }

  const ext = getFileExtension(file.name);
  const validMime = (ALLOWED_DOCUMENT_MIME_TYPES as readonly string[]).includes(
    file.type
  );
  const validExt = DOCUMENT_EXTENSIONS.has(ext);

  if (!validMime || !validExt) {
    return {
      ok: false,
      error: "Format dokumen harus PDF, JPG, JPEG, PNG, atau WEBP.",
    };
  }

  if (file.size <= 0) {
    return { ok: false, error: "File dokumen kosong atau rusak." };
  }

  if (file.size > MAX_DOCUMENT_FILE_SIZE_BYTES) {
    return {
      ok: false,
      error: "Ukuran dokumen maksimal 10 MB.",
    };
  }

  return { ok: true, data: file };
}

function isIndexedDbSupported(): boolean {
  return typeof window !== "undefined" && "indexedDB" in window;
}

function openMediaDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (!isIndexedDbSupported()) {
      reject(new Error("IndexedDB tidak didukung oleh browser ini."));
      return;
    }

    const request = window.indexedDB.open(MEDIA_DB_NAME, MEDIA_DB_VERSION);

    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(MEDIA_STORE_NAME)) {
        const store = db.createObjectStore(MEDIA_STORE_NAME, { keyPath: "id" });
        store.createIndex("by_module", "module", { unique: false });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () =>
      reject(request.error ?? new Error("Gagal membuka penyimpanan media."));
  });
}

function runTransaction<T>(
  mode: IDBTransactionMode,
  executor: (store: IDBObjectStore) => IDBRequest<T>
): Promise<T> {
  return openMediaDatabase().then(
    (db) =>
      new Promise<T>((resolve, reject) => {
        const tx = db.transaction(MEDIA_STORE_NAME, mode);
        const store = tx.objectStore(MEDIA_STORE_NAME);
        const req = executor(store);

        req.onsuccess = () => resolve(req.result);
        req.onerror = () =>
          reject(req.error ?? new Error("Operasi penyimpanan media gagal."));

        tx.oncomplete = () => db.close();
        tx.onerror = () => {
          db.close();
          reject(tx.error ?? new Error("Transaksi penyimpanan media gagal."));
        };
      })
  );
}

/**
 * Menyimpan file gambar atau PDF ke IndexedDB melalui validasi modul.
 */
export async function saveMediaFile(
  file: File,
  moduleKey: MediaModuleKey,
  overrideId?: string
): Promise<StorageOperationResult<MediaAssetRecord>> {
  const validation =
    moduleKey === "dokumen"
      ? validateDocumentFile(file)
      : validateImageFile(file);

  if (!validation.ok) {
    return validation;
  }

  const id =
    overrideId ??
    `${moduleKey}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

  const record: MediaAssetRecord = {
    id,
    module: moduleKey,
    fileName: file.name,
    mimeType: file.type,
    size: file.size,
    blob: file,
    createdAt: new Date().toISOString(),
  };

  try {
    await runTransaction("readwrite", (store) => store.put(record));
    return { ok: true, data: record };
  } catch (error) {
    return {
      ok: false,
      error:
        error instanceof Error
          ? error.message
          : "Gagal menyimpan file ke penyimpanan lokal.",
    };
  }
}

export async function putRawMediaAsset(
  record: MediaAssetRecord
): Promise<StorageOperationResult<MediaAssetRecord>> {
  try {
    await runTransaction("readwrite", (store) => store.put(record));
    return { ok: true, data: record };
  } catch (error) {
    return {
      ok: false,
      error:
        error instanceof Error
          ? error.message
          : "Gagal memulihkan aset media.",
    };
  }
}

export async function getMediaAsset(
  id: string
): Promise<StorageOperationResult<MediaAssetRecord | null>> {
  if (!id) {
    return { ok: true, data: null };
  }

  try {
    const result = await runTransaction<MediaAssetRecord | undefined>(
      "readonly",
      (store) => store.get(id)
    );
    return { ok: true, data: result ?? null };
  } catch (error) {
    return {
      ok: false,
      error:
        error instanceof Error
          ? error.message
          : "Gagal membaca file dari penyimpanan lokal.",
    };
  }
}

export async function deleteMediaAsset(
  id: string
): Promise<StorageOperationResult<void>> {
  if (!id) {
    return { ok: true, data: undefined };
  }

  try {
    await runTransaction("readwrite", (store) => store.delete(id));
    return { ok: true, data: undefined };
  } catch (error) {
    return {
      ok: false,
      error:
        error instanceof Error
          ? error.message
          : "Gagal menghapus file dari penyimpanan lokal.",
    };
  }
}

export async function listMediaAssets(
  moduleKey?: MediaModuleKey
): Promise<StorageOperationResult<MediaAssetRecord[]>> {
  try {
    const records = await runTransaction<MediaAssetRecord[]>(
      "readonly",
      (store) => {
        if (moduleKey) {
          return store.index("by_module").getAll(moduleKey);
        }
        return store.getAll();
      }
    );
    return { ok: true, data: Array.isArray(records) ? records : [] };
  } catch (error) {
    return {
      ok: false,
      error:
        error instanceof Error
          ? error.message
          : "Gagal memuat daftar file dari penyimpanan lokal.",
    };
  }
}

export async function clearAllMediaAssets(): Promise<
  StorageOperationResult<void>
> {
  try {
    await runTransaction("readwrite", (store) => store.clear());
    return { ok: true, data: undefined };
  } catch (error) {
    return {
      ok: false,
      error:
        error instanceof Error
          ? error.message
          : "Gagal membersihkan penyimpanan media lokal.",
    };
  }
}

export function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        resolve(reader.result);
      } else {
        reject(new Error("Hasil konversi file tidak valid."));
      }
    };
    reader.onerror = () =>
      reject(reader.error ?? new Error("Gagal membaca file untuk backup."));
    reader.readAsDataURL(blob);
  });
}

export async function dataUrlToBlob(dataUrl: string): Promise<Blob> {
  const response = await fetch(dataUrl);
  return response.blob();
}
