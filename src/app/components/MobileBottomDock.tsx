"use client";

import { Heart } from "lucide-react";
import { MOTION_TRANSITIONS, motion } from "./motion";
import {
  ChecklistIcon,
  UsersIcon,
  WalletIcon,
} from "./IosIcons";
import type { MenuKey } from "./Sidebar";

type MobileBottomDockProps = {
  activeMenu: MenuKey;
  onSelectMenu: (key: MenuKey) => void;
  onOpenQuickAction: () => void;
  addLabel?: string;
  addDisabled?: boolean;
};

type DockNavItem = {
  key: MenuKey;
  label: string;
  renderIcon: (active: boolean) => React.ReactNode;
};

const LEFT_ITEMS: DockNavItem[] = [
  {
    key: "beranda",
    label: "Beranda",
    renderIcon: (active) => (
      <Heart
        className={`h-5 w-5 ${active ? "fill-current" : ""}`}
        strokeWidth={1.9}
      />
    ),
  },
  {
    key: "aktivitas",
    label: "Tugas",
    renderIcon: () => <ChecklistIcon className="h-5 w-5" />,
  },
];

const RIGHT_ITEMS: DockNavItem[] = [
  {
    key: "anggaran",
    label: "Budget",
    renderIcon: () => <WalletIcon className="h-5 w-5" />,
  },
  {
    key: "tamu",
    label: "Tamu",
    renderIcon: () => <UsersIcon className="h-5 w-5" />,
  },
];

/**
 * Floating bottom navigation dock khusus mobile dengan tombol quick-action di tengah
 * dan safe-area bottom padding untuk perangkat Android/WebView.
 */
export default function MobileBottomDock({
  activeMenu,
  onSelectMenu,
  onOpenQuickAction,
  addLabel = "Tambah data",
  addDisabled = false,
}: MobileBottomDockProps) {
  const renderDockButton = (item: DockNavItem) => {
    const isActive = activeMenu === item.key;

    return (
      <motion.button
        key={item.key}
        type="button"
        onPointerDown={() => window.alert("TOUCH BERHASIL: " + item.key)}
        onClick={() => onSelectMenu(item.key)}
        aria-current={isActive ? "page" : undefined}
        whileTap={{ scale: 0.94 }}
        transition={MOTION_TRANSITIONS.micro}
        className={`flex min-h-11 min-w-[52px] flex-col items-center justify-center gap-0.5 rounded-2xl px-2 py-1 text-[11px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-sage ${isActive
          ? "font-semibold text-primary"
          : "font-medium text-muted-foreground hover:text-foreground"
          }`}
      >
        <span className="shrink-0">{item.renderIcon(isActive)}</span>
        <span className="leading-tight">{item.label}</span>
      </motion.button>
    );
  };

  return (
    <nav
      aria-label="Navigasi cepat mobile"
      className="fixed bottom-[calc(14px+env(safe-area-inset-bottom,0px))] left-1/2 z-40 flex w-[calc(100%-32px)] max-w-[398px] -translate-x-1/2 items-center justify-center gap-1 rounded-full border border-border bg-surface/92 px-2 py-1.5 shadow-lg backdrop-blur-md md:hidden"
    >
      {LEFT_ITEMS.map(renderDockButton)}

      <motion.button
        type="button"
        onClick={onOpenQuickAction}
        disabled={addDisabled}
        aria-disabled={addDisabled || undefined}
        aria-label={
          addDisabled ? "Aksi tambah tidak tersedia di Pengaturan" : addLabel
        }
        title={addDisabled ? "Tidak tersedia di Pengaturan" : addLabel}
        whileTap={addDisabled ? undefined : { scale: 0.92 }}
        transition={MOTION_TRANSITIONS.micro}
        className={`-mt-7 flex h-[52px] w-[52px] shrink-0 items-center justify-center rounded-full border-[3px] border-background bg-primary text-primary-foreground shadow-md transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-sage ${addDisabled
          ? "cursor-not-allowed opacity-45"
          : "hover:bg-primary-hover"
          }`}
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          className="h-6 w-6"
          aria-hidden="true"
        >
          <path d="M12 5v14M5 12h14" />
        </svg>
      </motion.button>

      {RIGHT_ITEMS.map(renderDockButton)}
    </nav>
  );
}
