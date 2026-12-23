"use client";

import { type ReactNode } from "react";
import {
  FileText,
  Gem,
  Image as ImageIcon,
  LayoutGrid,
  Plane,
  StickyNote,
  UsersRound,
} from "lucide-react";
import BrandLogo from "./BrandLogo";
import {
  MOTION_SPRINGS,
  MOTION_TRANSITIONS,
  motion,
} from "./motion";
import {
  CalendarIcon,
  ChecklistIcon,
  GearIcon,
  GiftIcon,
  HeartIcon,
  HomeIcon,
  LogoutIcon,
  UsersIcon,
  WalletIcon,
} from "./IosIcons";

export type MenuKey =
  | "beranda"
  | "menu"
  | "aktivitas"
  | "jadwal"
  | "anggaran"
  | "seserahan"
  | "vendor"
  | "tamu"
  | "pengaturan"
  | "mahar"
  | "moodboard"
  | "catatan"
  | "dokumen"
  | "keluarga"
  | "bulan-madu";

export const menuItems: { key: MenuKey; label: string }[] = [
  { key: "beranda", label: "Dashboard" },
  { key: "menu", label: "Menu Utama" },
  { key: "aktivitas", label: "Aktivitas" },
  { key: "jadwal", label: "Jadwal" },
  { key: "anggaran", label: "Anggaran" },
  { key: "seserahan", label: "Seserahan" },
  { key: "vendor", label: "Vendor" },
  { key: "tamu", label: "Tamu" },
  { key: "pengaturan", label: "Pengaturan" },
];

const MENU_ICONS: Record<MenuKey, ReactNode> = {
  beranda: <HomeIcon className="h-[18px] w-[18px]" />,
  menu: <LayoutGrid className="h-[18px] w-[18px]" strokeWidth={1.8} />,
  aktivitas: <ChecklistIcon className="h-[18px] w-[18px]" />,
  jadwal: <CalendarIcon className="h-[18px] w-[18px]" />,
  anggaran: <WalletIcon className="h-[18px] w-[18px]" />,
  seserahan: <GiftIcon className="h-[18px] w-[18px]" />,
  vendor: <HeartIcon className="h-[18px] w-[18px]" />,
  tamu: <UsersIcon className="h-[18px] w-[18px]" />,
  pengaturan: <GearIcon className="h-[18px] w-[18px]" />,
  mahar: <Gem className="h-[18px] w-[18px]" strokeWidth={1.8} />,
  moodboard: <ImageIcon className="h-[18px] w-[18px]" strokeWidth={1.8} />,
  catatan: <StickyNote className="h-[18px] w-[18px]" strokeWidth={1.8} />,
  dokumen: <FileText className="h-[18px] w-[18px]" strokeWidth={1.8} />,
  keluarga: <UsersRound className="h-[18px] w-[18px]" strokeWidth={1.8} />,
  "bulan-madu": <Plane className="h-[18px] w-[18px]" strokeWidth={1.8} />,
};

type SidebarProps = {
  activeMenu: MenuKey;
  onSelectMenu: (key: MenuKey) => void;
  onResetDemo: () => void;
};

export default function Sidebar({
  activeMenu,
  onSelectMenu,
  onResetDemo,
}: SidebarProps) {
  return (
    <aside className="hidden w-64 shrink-0 border-r border-border bg-surface-sidebar p-6 md:sticky md:top-0 md:flex md:h-screen md:flex-col md:overflow-y-auto">
      <div className="mb-9">
        <BrandLogo />
      </div>

      <nav aria-label="Navigasi utama" className="space-y-1.5">
        {menuItems.map((item) => {
          const isActive = activeMenu === item.key;
          return (
            <motion.button
              key={item.key}
              type="button"
              onClick={() => onSelectMenu(item.key)}
              aria-current={isActive ? "page" : undefined}
              whileHover={{ x: 2 }}
              whileTap={{ scale: 0.985 }}
              transition={MOTION_TRANSITIONS.micro}
              className={`relative flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm transition-colors ${
                isActive
                  ? "font-semibold text-primary-foreground"
                  : "text-secondary-foreground hover:bg-surface-muted hover:text-foreground"
              }`}
            >
              {isActive && (
                <motion.span
                  layoutId="desktop-nav-active"
                  transition={MOTION_SPRINGS.snappy}
                  className="absolute inset-0 rounded-xl bg-primary shadow-xs"
                  aria-hidden="true"
                />
              )}
              <span className="relative z-10 shrink-0">{MENU_ICONS[item.key]}</span>
              <span className="relative z-10">{item.label}</span>
            </motion.button>
          );
        })}
      </nav>

      <div className="mt-auto space-y-4 pt-6">
        <div className="rounded-2xl border border-border bg-surface-subtle p-4 dark:bg-surface">
          <p className="text-sm font-semibold text-foreground">Butuh bantuan?</p>
          <p className="mt-1.5 text-xs leading-5 text-secondary-foreground">
            Persiapkan hari spesialmu dengan lebih mudah dan terorganisir.
          </p>
          <motion.button
            type="button"
            onClick={() => onSelectMenu("aktivitas")}
            whileHover={{ x: 2 }}
            whileTap={{ scale: 0.97 }}
            transition={MOTION_TRANSITIONS.micro}
            className="mt-3 inline-block text-xs font-semibold text-foreground hover:text-accent-sage"
          >
            Wedding Guide →
          </motion.button>
        </div>

        <motion.button
          type="button"
          onClick={onResetDemo}
          whileHover={{ x: 2 }}
          whileTap={{ scale: 0.985 }}
          transition={MOTION_TRANSITIONS.micro}
          className="flex w-full items-center gap-3 rounded-xl px-4 py-2.5 text-left text-sm font-medium text-foreground transition hover:bg-surface-muted"
        >
          <LogoutIcon className="h-[18px] w-[18px]" />
          Keluar
        </motion.button>
      </div>
    </aside>
  );
}
