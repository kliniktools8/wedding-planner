"use client";

import { useCallback, useEffect, useState } from "react";
import {
  createDefaultExtrasState,
  type MediaModuleKey,
  type StorageOperationResult,
  type WeddingExtrasState,
} from "../data/extras";
import { loadExtrasState, saveExtrasState } from "../lib/storage/extrasStorage";
import {
  deleteMediaAsset,
  getMediaAsset,
  saveMediaFile,
  type MediaAssetRecord,
} from "../lib/storage/mediaDb";

/**
 * Hook penyimpan state untuk 6 fitur tambahan (Mas Kawin, Moodboard, Catatan,
 * Dokumen, Susunan Keluarga, dan Bulan Madu) agar UI tidak mengakses storage langsung.
 */
export function useExtrasStore() {
  const [extrasState, setExtrasState] = useState<WeddingExtrasState>(
    createDefaultExtrasState
  );
  const [hydrated, setHydrated] = useState(false);
  const [storageError, setStorageError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    queueMicrotask(() => {
      if (!active) return;

      const result = loadExtrasState();
      if (result.ok) {
        setExtrasState(result.data);
        setStorageError(null);
      } else {
        setStorageError(result.error);
      }
      setHydrated(true);
    });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!hydrated) return;

    const result = saveExtrasState(extrasState);
    if (!result.ok) {
      queueMicrotask(() => {
        setStorageError(result.error);
      });
    }
  }, [extrasState, hydrated]);

  const reloadExtrasState = useCallback(() => {
    const result = loadExtrasState();
    if (result.ok) {
      setExtrasState(result.data);
      setStorageError(null);
    } else {
      setStorageError(result.error);
    }
    return result;
  }, []);

  const uploadMedia = useCallback(
    async (
      file: File,
      moduleKey: MediaModuleKey,
      overrideId?: string
    ): Promise<StorageOperationResult<MediaAssetRecord>> => {
      const result = await saveMediaFile(file, moduleKey, overrideId);
      if (!result.ok) {
        setStorageError(result.error);
      }
      return result;
    },
    []
  );

  const readMedia = useCallback(
    async (id: string): Promise<StorageOperationResult<MediaAssetRecord | null>> => {
      return getMediaAsset(id);
    },
    []
  );

  const removeMedia = useCallback(
    async (id: string): Promise<StorageOperationResult<void>> => {
      return deleteMediaAsset(id);
    },
    []
  );

  return {
    extrasState,
    setExtrasState,
    hydrated,
    storageError,
    clearStorageError: () => setStorageError(null),
    reloadExtrasState,
    uploadMedia,
    readMedia,
    removeMedia,
  };
}
