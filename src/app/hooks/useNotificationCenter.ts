"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  createDefaultNotificationsState,
  evaluateWeddingNotifications,
  loadNotificationsState,
  saveNotificationsState,
  type NotificationEvaluationInput,
  type NotificationsStoreState,
} from "../lib/notifications";

/**
 * Hook Pusat Notifikasi yang membaca/menyimpan riwayat notifikasi secara persisten
 * di localStorage dan memicu notifikasi otomatis tanpa duplikasi dari state aktual.
 */
export function useNotificationCenter(
  ready: boolean,
  input: NotificationEvaluationInput
) {
  const [store, setStore] = useState<NotificationsStoreState>(
    createDefaultNotificationsState
  );
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    let active = true;

    queueMicrotask(() => {
      if (!active) return;
      setStore(loadNotificationsState());
      setHydrated(true);
    });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!hydrated || !ready) return;

    const candidates = evaluateWeddingNotifications(input);
    if (candidates.length === 0) return;

    queueMicrotask(() => {
      setStore((prev) => {
        const existingKeys = new Set(prev.items.map((item) => item.dedupeKey));
        const dismissedKeys = new Set(prev.dismissedKeys);
        const now = Date.now();
        const additions = candidates
          .filter(
            (cand) =>
              !existingKeys.has(cand.dedupeKey) &&
              !dismissedKeys.has(cand.dedupeKey)
          )
          .map((cand, idx) => ({
            id: `notif-${now}-${idx}-${Math.random().toString(36).slice(2, 6)}`,
            dedupeKey: cand.dedupeKey,
            category: cand.category,
            title: cand.title,
            message: cand.message,
            createdAt: new Date(now - idx).toISOString(),
            read: false,
            target: cand.target,
          }));

        if (additions.length === 0) return prev;

        return {
          ...prev,
          items: [...additions, ...prev.items].slice(0, 120),
        };
      });
    });
  }, [hydrated, ready, input]);

  useEffect(() => {
    if (!hydrated) return;
    saveNotificationsState(store);
  }, [hydrated, store]);

  const sortedItems = useMemo(
    () =>
      [...store.items].sort((a, b) => {
        if (a.read !== b.read) return a.read ? 1 : -1;
        return b.createdAt.localeCompare(a.createdAt);
      }),
    [store.items]
  );

  const unreadCount = useMemo(
    () => store.items.filter((item) => !item.read).length,
    [store.items]
  );

  const markAsRead = useCallback((id: string) => {
    setStore((prev) => {
      let changed = false;
      const nextItems = prev.items.map((item) => {
        if (item.id === id && !item.read) {
          changed = true;
          return { ...item, read: true };
        }
        return item;
      });
      return changed ? { ...prev, items: nextItems } : prev;
    });
  }, []);

  const markAllAsRead = useCallback(() => {
    setStore((prev) => {
      if (prev.items.every((item) => item.read)) return prev;
      return {
        ...prev,
        items: prev.items.map((item) =>
          item.read ? item : { ...item, read: true }
        ),
      };
    });
  }, []);

  const deleteNotification = useCallback((id: string) => {
    setStore((prev) => {
      const target = prev.items.find((item) => item.id === id);
      if (!target) return prev;

      const nextDismissed = prev.dismissedKeys.includes(target.dedupeKey)
        ? prev.dismissedKeys
        : [...prev.dismissedKeys, target.dedupeKey].slice(-250);

      return {
        ...prev,
        items: prev.items.filter((item) => item.id !== id),
        dismissedKeys: nextDismissed,
      };
    });
  }, []);

  const clearReadNotifications = useCallback(() => {
    setStore((prev) => {
      const readTargets = prev.items.filter((item) => item.read);
      if (readTargets.length === 0) return prev;

      const dismissedSet = new Set(prev.dismissedKeys);
      for (const item of readTargets) {
        dismissedSet.add(item.dedupeKey);
      }

      return {
        ...prev,
        items: prev.items.filter((item) => !item.read),
        dismissedKeys: Array.from(dismissedSet).slice(-250),
      };
    });
  }, []);

  return {
    notifications: sortedItems,
    unreadCount,
    hydrated,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    clearReadNotifications,
  };
}
