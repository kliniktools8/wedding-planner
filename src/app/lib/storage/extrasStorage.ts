import {
  EXTRAS_STORAGE_KEY,
  createDefaultExtrasState,
  normalizeExtrasState,
  type StorageOperationResult,
  type WeddingExtrasState,
} from "../../data/extras";

/**
 * Membaca state 6 fitur tambahan dari localStorage secara aman tanpa menyentuh
 * key utama `wedding-planner-state-v1`.
 */
export function loadExtrasState(): StorageOperationResult<WeddingExtrasState> {
  if (typeof window === "undefined") {
    return { ok: true, data: createDefaultExtrasState() };
  }

  try {
    const raw = window.localStorage.getItem(EXTRAS_STORAGE_KEY);
    if (!raw) {
      return { ok: true, data: createDefaultExtrasState() };
    }

    const parsed: unknown = JSON.parse(raw);
    return { ok: true, data: normalizeExtrasState(parsed) };
  } catch (error) {
    return {
      ok: false,
      error:
        error instanceof Error
          ? `Gagal membaca data fitur tambahan: ${error.message}`
          : "Gagal membaca data fitur tambahan.",
    };
  }
}

/**
 * Menyimpan state 6 fitur tambahan ke localStorage dengan penanganan kuota penuh.
 */
export function saveExtrasState(
  state: WeddingExtrasState
): StorageOperationResult<void> {
  if (typeof window === "undefined") {
    return { ok: true, data: undefined };
  }

  try {
    window.localStorage.setItem(EXTRAS_STORAGE_KEY, JSON.stringify(state));
    return { ok: true, data: undefined };
  } catch (error) {
    return {
      ok: false,
      error:
        error instanceof Error
          ? `Gagal menyimpan data: ${error.message}`
          : "Penyimpanan lokal penuh atau tidak tersedia.",
    };
  }
}
