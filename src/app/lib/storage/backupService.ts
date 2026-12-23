import {
  EXTRAS_STORAGE_KEY,
  createDefaultExtrasState,
  normalizeExtrasState,
  type MediaModuleKey,
  type StorageOperationResult,
  type WeddingExtrasState,
} from "../../data/extras";
import { saveExtrasState } from "./extrasStorage";
import {
  blobToDataUrl,
  clearAllMediaAssets,
  dataUrlToBlob,
  listMediaAssets,
  putRawMediaAsset,
  type MediaAssetRecord,
} from "./mediaDb";

export const CORE_STORAGE_KEY = "wedding-planner-state-v1";
export const THEME_STORAGE_KEY = "wedding-planner-theme";
export const BACKUP_FORMAT_VERSION = 1;

export type BackupMediaAsset = {
  id: string;
  module: MediaModuleKey;
  fileName: string;
  mimeType: string;
  size: number;
  createdAt: string;
  dataUrl: string;
};

export type WeddingBackupPayload = {
  app: "wedding-planner";
  backupVersion: number;
  exportedAt: string;
  theme: "light" | "dark";
  coreState: Record<string, unknown> | null;
  extrasState: WeddingExtrasState;
  mediaAssets: BackupMediaAsset[];
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/**
 * Mengumpulkan seluruh data aplikasi (core `wedding-planner-state-v1`, tema,
 * fitur tambahan `wedding-planner-extras-v1`, serta aset IndexedDB) ke payload JSON portabel.
 */
export async function createWeddingBackupPayload(): Promise<
  StorageOperationResult<WeddingBackupPayload>
> {
  if (typeof window === "undefined") {
    return {
      ok: false,
      error: "Backup hanya dapat dijalankan di browser.",
    };
  }

  try {
    const rawCore = window.localStorage.getItem(CORE_STORAGE_KEY);
    let coreState: Record<string, unknown> | null = null;
    if (rawCore) {
      const parsedCore: unknown = JSON.parse(rawCore);
      if (isRecord(parsedCore)) {
        coreState = parsedCore;
      }
    }

    const rawExtras = window.localStorage.getItem(EXTRAS_STORAGE_KEY);
    const extrasState = rawExtras
      ? normalizeExtrasState(JSON.parse(rawExtras))
      : createDefaultExtrasState();

    const savedTheme = window.localStorage.getItem(THEME_STORAGE_KEY);
    const theme: "light" | "dark" = savedTheme === "dark" ? "dark" : "light";

    const mediaResult = await listMediaAssets();
    if (!mediaResult.ok) {
      return { ok: false, error: mediaResult.error };
    }

    const mediaAssets: BackupMediaAsset[] = [];
    for (const asset of mediaResult.data) {
      const dataUrl = await blobToDataUrl(asset.blob);
      mediaAssets.push({
        id: asset.id,
        module: asset.module,
        fileName: asset.fileName,
        mimeType: asset.mimeType,
        size: asset.size,
        createdAt: asset.createdAt,
        dataUrl,
      });
    }

    return {
      ok: true,
      data: {
        app: "wedding-planner",
        backupVersion: BACKUP_FORMAT_VERSION,
        exportedAt: new Date().toISOString(),
        theme,
        coreState,
        extrasState,
        mediaAssets,
      },
    };
  } catch (error) {
    return {
      ok: false,
      error:
        error instanceof Error
          ? `Gagal membuat file backup: ${error.message}`
          : "Gagal membuat file backup.",
    };
  }
}

/**
 * Memvalidasi struktur JSON hasil unggahan pengguna sebelum proses restore dilakukan.
 */
export function validateWeddingBackupPayload(
  input: unknown
): StorageOperationResult<WeddingBackupPayload> {
  if (!isRecord(input) || input.app !== "wedding-planner") {
    return {
      ok: false,
      error: "File JSON bukan format backup Wedding Planner yang valid.",
    };
  }

  const backupVersion =
    typeof input.backupVersion === "number" ? input.backupVersion : 1;
  const theme: "light" | "dark" = input.theme === "dark" ? "dark" : "light";
  const coreState = isRecord(input.coreState) ? input.coreState : null;
  const extrasState = normalizeExtrasState(input.extrasState);

  const mediaAssets: BackupMediaAsset[] = Array.isArray(input.mediaAssets)
    ? input.mediaAssets
        .filter(isRecord)
        .filter(
          (item) =>
            typeof item.id === "string" &&
            typeof item.module === "string" &&
            typeof item.dataUrl === "string" &&
            item.dataUrl.startsWith("data:")
        )
        .map((item) => ({
          id: String(item.id),
          module: item.module as MediaModuleKey,
          fileName:
            typeof item.fileName === "string" ? item.fileName : "lampiran",
          mimeType:
            typeof item.mimeType === "string"
              ? item.mimeType
              : "application/octet-stream",
          size: typeof item.size === "number" ? item.size : 0,
          createdAt:
            typeof item.createdAt === "string"
              ? item.createdAt
              : new Date().toISOString(),
          dataUrl: String(item.dataUrl),
        }))
    : [];

  return {
    ok: true,
    data: {
      app: "wedding-planner",
      backupVersion,
      exportedAt:
        typeof input.exportedAt === "string"
          ? input.exportedAt
          : new Date().toISOString(),
      theme,
      coreState,
      extrasState,
      mediaAssets,
    },
  };
}

/**
 * Memulihkan data dari payload backup yang sudah tervalidasi ke localStorage dan IndexedDB.
 */
export async function restoreWeddingBackupPayload(
  payload: WeddingBackupPayload
): Promise<StorageOperationResult<{ restoredMediaCount: number }>> {
  if (typeof window === "undefined") {
    return {
      ok: false,
      error: "Pemulihan data hanya dapat dijalankan di browser.",
    };
  }

  try {
    if (payload.coreState) {
      window.localStorage.setItem(
        CORE_STORAGE_KEY,
        JSON.stringify(payload.coreState)
      );
    }

    const extrasSave = saveExtrasState(payload.extrasState);
    if (!extrasSave.ok) {
      return extrasSave;
    }

    window.localStorage.setItem(THEME_STORAGE_KEY, payload.theme);
    window.dispatchEvent(new Event("wedding-planner-theme-change"));

    const clearResult = await clearAllMediaAssets();
    if (!clearResult.ok) {
      return clearResult;
    }

    let restoredMediaCount = 0;
    for (const item of payload.mediaAssets) {
      const blob = await dataUrlToBlob(item.dataUrl);
      const record: MediaAssetRecord = {
        id: item.id,
        module: item.module,
        fileName: item.fileName,
        mimeType: item.mimeType || blob.type,
        size: item.size || blob.size,
        blob,
        createdAt: item.createdAt,
      };
      const putResult = await putRawMediaAsset(record);
      if (!putResult.ok) {
        return putResult;
      }
      restoredMediaCount += 1;
    }

    return { ok: true, data: { restoredMediaCount } };
  } catch (error) {
    return {
      ok: false,
      error:
        error instanceof Error
          ? `Gagal memulihkan data backup: ${error.message}`
          : "Gagal memulihkan data backup.",
    };
  }
}
