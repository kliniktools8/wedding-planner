"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  Bell,
  CalendarDays,
  Check,
  CheckCheck,
  ChevronRight,
  Info,
  ListChecks,
  Mail,
  Store,
  Wallet,
  X,
} from "lucide-react";
import { useReducedMotion } from "motion/react";
import {
  NOTIFICATION_CATEGORIES,
  type AppNotification,
  type NotificationCategory,
  type NotificationTarget,
} from "../lib/notifications";
import { TrashIcon } from "./IosIcons";
import {
  AnimatePresence,
  MOTION_DURATIONS,
  MOTION_EASINGS,
  MOTION_TRANSITIONS,
  motion,
} from "./motion";
import { StatusPill, type StatusPillTone } from "./ui";

type ReadFilter = "all" | "unread" | "read";

type NotificationCenterProps = {
  notifications: AppNotification[];
  unreadCount: number;
  onMarkAsRead: (id: string) => void;
  onMarkAllAsRead: () => void;
  onDeleteNotification: (id: string) => void;
  onClearReadNotifications: () => void;
  onNavigateTarget: (target: NotificationTarget) => void;
};

function getCategoryMeta(category: NotificationCategory): {
  tone: StatusPillTone;
  icon: React.ReactNode;
} {
  switch (category) {
    case "Jadwal":
      return {
        tone: "primary",
        icon: <CalendarDays className="h-3.5 w-3.5" strokeWidth={1.9} />,
      };
    case "Aktivitas":
      return {
        tone: "warning",
        icon: <ListChecks className="h-3.5 w-3.5" strokeWidth={1.9} />,
      };
    case "Anggaran":
      return {
        tone: "ok",
        icon: <Wallet className="h-3.5 w-3.5" strokeWidth={1.9} />,
      };
    case "Vendor":
      return {
        tone: "warning",
        icon: <Store className="h-3.5 w-3.5" strokeWidth={1.9} />,
      };
    case "Tamu":
      return {
        tone: "rose",
        icon: <Mail className="h-3.5 w-3.5" strokeWidth={1.9} />,
      };
    default:
      return {
        tone: "muted",
        icon: <Info className="h-3.5 w-3.5" strokeWidth={1.9} />,
      };
  }
}

function formatNotifTimestamp(iso: string): string {
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return "";
  const now = new Date();
  const isSameDay =
    parsed.getFullYear() === now.getFullYear() &&
    parsed.getMonth() === now.getMonth() &&
    parsed.getDate() === now.getDate();

  if (isSameDay) {
    return `Hari ini · ${parsed.toLocaleTimeString("id-ID", {
      hour: "2-digit",
      minute: "2-digit",
    })}`;
  }

  return parsed.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

/**
 * Tombol ikon lonceng dengan badge angka belum dibaca dan panel dropdown Pusat Notifikasi.
 */
export default function NotificationCenter({
  notifications,
  unreadCount,
  onMarkAsRead,
  onMarkAllAsRead,
  onDeleteNotification,
  onClearReadNotifications,
  onNavigateTarget,
}: NotificationCenterProps) {
  const prefersReducedMotion = useReducedMotion();
  const containerRef = useRef<HTMLDivElement>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [readFilter, setReadFilter] = useState<ReadFilter>("all");
  const [categoryFilter, setCategoryFilter] = useState<
    "Semua" | NotificationCategory
  >("Semua");

  useEffect(() => {
    if (!isOpen) return;

    const handlePointerDown = (event: MouseEvent | TouchEvent) => {
      const target = event.target as Node | null;
      if (containerRef.current && target && !containerRef.current.contains(target)) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("touchstart", handlePointerDown);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("touchstart", handlePointerDown);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  const readCount = notifications.length - unreadCount;

  const filteredNotifications = useMemo(() => {
    return notifications.filter((item) => {
      if (readFilter === "unread" && item.read) return false;
      if (readFilter === "read" && !item.read) return false;
      if (categoryFilter !== "Semua" && item.category !== categoryFilter) {
        return false;
      }
      return true;
    });
  }, [categoryFilter, notifications, readFilter]);

  const handleItemClick = (item: AppNotification) => {
    if (!item.read) {
      onMarkAsRead(item.id);
    }
    setIsOpen(false);
    onNavigateTarget(item.target);
  };

  return (
    <div ref={containerRef} className="relative shrink-0">
      <motion.button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        aria-haspopup="dialog"
        aria-label={
          unreadCount > 0
            ? `Pusat Notifikasi (${unreadCount} belum dibaca)`
            : "Pusat Notifikasi"
        }
        title="Pusat Notifikasi"
        whileTap={{ scale: 0.95 }}
        transition={MOTION_TRANSITIONS.micro}
        className={`relative grid h-10 w-10 shrink-0 place-items-center rounded-full border bg-surface text-foreground transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-sage ${
          isOpen
            ? "border-primary ring-2 ring-primary/15"
            : "border-border hover:border-accent-sage"
        }`}
      >
        <Bell className="h-[19px] w-[19px]" strokeWidth={1.8} />

        {unreadCount > 0 && (
          <span
            aria-hidden="true"
            className="absolute -top-1 -right-1 flex h-[18px] min-w-[18px] items-center justify-center rounded-full border-2 border-background bg-accent-rose px-1 text-[10px] font-bold leading-none text-white tabular-nums-wedding"
          >
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        )}
      </motion.button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            role="dialog"
            aria-label="Pusat Notifikasi"
            initial={
              prefersReducedMotion
                ? { opacity: 1 }
                : { opacity: 0, y: -6, scale: 0.98 }
            }
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: -4, scale: 0.98 }
            }
            transition={{
              duration: prefersReducedMotion ? 0 : MOTION_DURATIONS.fast,
              ease: MOTION_EASINGS.appleOut,
            }}
            className="fixed inset-x-3 top-16 z-50 mx-auto flex max-h-[min(78dvh,560px)] max-w-[406px] flex-col overflow-hidden rounded-3xl border border-border bg-surface text-foreground shadow-2xl sm:absolute sm:inset-x-auto sm:top-12 sm:right-0 sm:w-[400px] sm:max-w-[calc(100vw-24px)]"
          >
            {/* Header Panel */}
            <div className="flex shrink-0 items-center justify-between gap-2 border-b border-divider px-4 pt-3.5 pb-3">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h2 className="font-serif text-lg font-medium text-foreground">
                    Pusat Notifikasi
                  </h2>
                  {unreadCount > 0 && (
                    <StatusPill tone="rose">
                      {unreadCount} baru
                    </StatusPill>
                  )}
                </div>
                <p className="text-[11px] text-secondary-foreground">
                  {notifications.length} riwayat · {unreadCount} belum dibaca
                </p>
              </div>

              <div className="flex shrink-0 items-center gap-1">
                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={onMarkAllAsRead}
                    title="Tandai semua sudah dibaca"
                    className="inline-flex h-8 items-center gap-1 rounded-full border border-border bg-surface-subtle px-2.5 text-[11px] font-semibold text-primary transition hover:border-accent-sage hover:bg-surface-muted"
                  >
                    <CheckCheck className="h-3.5 w-3.5" />
                    <span>Baca semua</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  aria-label="Tutup pusat notifikasi"
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-border bg-surface-subtle text-secondary-foreground transition hover:bg-surface-muted hover:text-foreground"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Filter Status Baca */}
            <div className="shrink-0 space-y-2 border-b border-divider px-4 py-2.5">
              <div
                className="grid grid-cols-3 gap-1 rounded-xl border border-border bg-surface-subtle p-1"
                role="tablist"
                aria-label="Filter status baca notifikasi"
              >
                {(
                  [
                    { id: "all", label: `Semua (${notifications.length})` },
                    { id: "unread", label: `Belum (${unreadCount})` },
                    { id: "read", label: `Dibaca (${readCount})` },
                  ] as const
                ).map((tab) => {
                  const active = readFilter === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setReadFilter(tab.id)}
                      className={`min-h-8 rounded-lg px-2 text-[11px] font-semibold transition-colors ${
                        active
                          ? "bg-primary text-primary-foreground shadow-xs"
                          : "text-secondary-foreground hover:bg-surface-muted hover:text-foreground"
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              {/* Filter Kategori */}
              <div
                className="flex flex-nowrap items-center gap-1.5 overflow-x-auto pb-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
                role="tablist"
                aria-label="Filter kategori notifikasi"
              >
                {(["Semua", ...NOTIFICATION_CATEGORIES] as const).map((cat) => {
                  const active = categoryFilter === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setCategoryFilter(cat)}
                      className={`shrink-0 whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-medium transition ${
                        active
                          ? "bg-primary text-primary-foreground"
                          : "border border-border bg-background text-secondary-foreground hover:border-accent-sage hover:text-foreground"
                      }`}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Daftar Notifikasi */}
            <div className="flex-1 overflow-y-auto px-3 py-2.5">
              {filteredNotifications.length === 0 ? (
                <div className="flex flex-col items-center gap-2 py-10 text-center">
                  <Bell
                    className="h-7 w-7 text-muted-foreground"
                    strokeWidth={1.6}
                  />
                  <p className="text-xs font-semibold text-foreground">
                    {notifications.length === 0
                      ? "Belum ada notifikasi"
                      : "Tidak ada notifikasi pada filter ini"}
                  </p>
                  <p className="max-w-[240px] text-[11px] leading-relaxed text-secondary-foreground">
                    {readFilter === "unread"
                      ? "Semua notifikasi telah Anda baca. Buka tab Sudah Dibaca untuk melihat riwayat."
                      : "Pengingat jadwal, tugas, anggaran, vendor, dan tamu akan muncul otomatis sesuai aktivitas Anda."}
                  </p>
                </div>
              ) : (
                <ul className="space-y-2">
                  {filteredNotifications.map((item) => {
                    const meta = getCategoryMeta(item.category);
                    return (
                      <li key={item.id}>
                        <div
                          role="button"
                          tabIndex={0}
                          onClick={() => handleItemClick(item)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter" || e.key === " ") {
                              e.preventDefault();
                              handleItemClick(item);
                            }
                          }}
                          className={`group flex cursor-pointer items-start gap-2.5 rounded-2xl border p-3 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-sage ${
                            item.read
                              ? "border-border bg-surface-subtle/50 opacity-85 hover:border-accent-sage hover:opacity-100"
                              : "border-primary/25 bg-surface hover:border-primary/50 hover:bg-surface-subtle/70"
                          }`}
                        >
                          <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-border bg-surface-subtle text-primary">
                            {meta.icon}
                          </span>

                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-1.5">
                              {!item.read && (
                                <span
                                  aria-label="Belum dibaca"
                                  className="h-2 w-2 shrink-0 rounded-full bg-accent-rose"
                                />
                              )}
                              <StatusPill tone={meta.tone}>
                                {item.category}
                              </StatusPill>
                              <span className="text-[10px] text-muted-foreground">
                                {formatNotifTimestamp(item.createdAt)}
                              </span>
                            </div>

                            <p
                              className={`mt-1 break-words text-xs leading-snug ${
                                item.read
                                  ? "font-medium text-secondary-foreground"
                                  : "font-semibold text-foreground"
                              }`}
                            >
                              {item.title}
                            </p>

                            {item.message && (
                              <p className="mt-0.5 break-words text-[11px] leading-relaxed text-secondary-foreground">
                                {item.message}
                              </p>
                            )}
                          </div>

                          <div className="flex shrink-0 flex-col items-end gap-1">
                            <div className="flex items-center gap-0.5">
                              {!item.read && (
                                <button
                                  type="button"
                                  onPointerDown={(e) => e.stopPropagation()}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    onMarkAsRead(item.id);
                                  }}
                                  aria-label="Tandai sudah dibaca"
                                  title="Tandai sudah dibaca"
                                  className="flex h-7 w-7 items-center justify-center rounded-lg text-primary transition hover:bg-status-ok-soft"
                                >
                                  <Check className="h-3.5 w-3.5" />
                                </button>
                              )}

                              <button
                                type="button"
                                onPointerDown={(e) => e.stopPropagation()}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onDeleteNotification(item.id);
                                }}
                                aria-label={`Hapus notifikasi ${item.title}`}
                                title="Hapus notifikasi"
                                className="flex h-7 w-7 items-center justify-center rounded-lg text-muted-foreground transition hover:bg-accent-rose-soft hover:text-accent-rose"
                              >
                                <TrashIcon className="h-3.5 w-3.5" />
                              </button>
                            </div>

                            <ChevronRight
                              className="h-3.5 w-3.5 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-foreground"
                              aria-hidden="true"
                            />
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            {/* Footer Riwayat */}
            {readCount > 0 && (
              <div className="flex shrink-0 items-center justify-between gap-2 border-t border-divider bg-surface-subtle/60 px-4 py-2.5 text-[11px]">
                <span className="text-secondary-foreground">
                  {readCount} notifikasi di riwayat dibaca
                </span>
                <button
                  type="button"
                  onClick={onClearReadNotifications}
                  className="font-semibold text-accent-rose transition hover:underline"
                >
                  Hapus yang dibaca
                </button>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
