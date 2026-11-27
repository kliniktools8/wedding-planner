"use client";

import { useState, type ReactNode } from "react";
import BrandLogo from "./BrandLogo";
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
  | "aktivitas"
  | "jadwal"
  | "anggaran"
  | "seserahan"
  | "vendor"
  | "tamu"
  | "pengaturan";

export const menuItems: { key: MenuKey; label: string }[] = [
  { key: "beranda", label: "Dashboard" },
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
  aktivitas: <ChecklistIcon className="h-[18px] w-[18px]" />,
  jadwal: <CalendarIcon className="h-[18px] w-[18px]" />,
  anggaran: <WalletIcon className="h-[18px] w-[18px]" />,
  seserahan: <GiftIcon className="h-[18px] w-[18px]" />,
  vendor: <HeartIcon className="h-[18px] w-[18px]" />,
  tamu: <UsersIcon className="h-[18px] w-[18px]" />,
  pengaturan: <GearIcon className="h-[18px] w-[18px]" />,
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
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleSelect = (key: MenuKey) => {
    onSelectMenu(key);
    setMobileOpen(false);
  };

  return (
    <>
      {/* Mobile Top Bar */}
      <div className="flex items-center justify-between border-b border-[#DCE6DA] bg-[#F4F7F3] px-5 py-3.5 md:hidden">
        <BrandLogo inline />
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="rounded-xl border border-[#DCE6DA] bg-white px-3 py-1.5 text-xs font-semibold text-[#0F3D2E]"
        >
          {mobileOpen ? "Tutup" : "Menu"}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-b border-[#DCE6DA] bg-[#F4F7F3] px-5 py-4 md:hidden">
          <nav className="grid grid-cols-2 gap-2">
            {menuItems.map((item) => (
              <button
                key={item.key}
                type="button"
                onClick={() => handleSelect(item.key)}
                className={`flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-left text-sm transition ${
                  activeMenu === item.key
                    ? "bg-[#0F3D2E] font-semibold text-[#FAF9F6] shadow-xs"
                    : "bg-white text-[#556B5C] hover:bg-[#E8EFE6]"
                }`}
              >
                <span className="shrink-0">{MENU_ICONS[item.key]}</span>
                {item.label}
              </button>
            ))}
          </nav>
        </div>
      )}

      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-[#DCE6DA] bg-[#F4F7F3] p-6 md:flex md:flex-col">
        {/* Logo */}
        <div className="mb-9">
          <BrandLogo />
        </div>

        {/* Menu */}
        <nav className="space-y-1.5">
          {menuItems.map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => handleSelect(item.key)}
              className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm transition ${
                activeMenu === item.key
                  ? "bg-[#0F3D2E] font-semibold text-[#FAF9F6] shadow-xs"
                  : "text-[#556B5C] hover:bg-[#E8EFE6] hover:text-[#0F3D2E]"
              }`}
            >
              <span className="shrink-0">{MENU_ICONS[item.key]}</span>
              {item.label}
            </button>
          ))}
        </nav>

        {/* Bantuan & Keluar */}
        <div className="mt-auto space-y-4 pt-6">
          <div className="rounded-2xl border border-[#DCE6DA] bg-[#FAF9F6] p-4">
            <p className="text-sm font-semibold text-[#0F3D2E]">
              Butuh bantuan?
            </p>
            <p className="mt-1.5 text-xs leading-5 text-[#556B5C]">
              Persiapkan hari spesialmu dengan lebih mudah dan terorganisir.
            </p>
            <button
              type="button"
              onClick={() => handleSelect("aktivitas")}
              className="mt-3 inline-block text-xs font-semibold text-[#0F3D2E] hover:text-[#6B8F71]"
            >
              Wedding Guide →
            </button>
          </div>

          <button
            type="button"
            onClick={onResetDemo}
            className="flex w-full items-center gap-3 rounded-xl px-4 py-2.5 text-left text-sm font-medium text-[#0F3D2E] transition hover:bg-[#E8EFE6]"
          >
            <LogoutIcon className="h-[18px] w-[18px]" />
            Keluar
          </button>
        </div>
      </aside>
    </>
  );
}
