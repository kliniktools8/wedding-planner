"use client";

import { useEffect, useState, type ReactNode } from "react";
import BrandLogo from "./BrandLogo";
import {
  AnimatePresence,
  MOTION_SPRINGS,
  MOTION_TRANSITIONS,
  modalBackdropVariants,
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

  const closeMenu = () => setMobileOpen(false);

  const handleSelect = (key: MenuKey) => {
    onSelectMenu(key);
    closeMenu();
  };

  // Kunci scroll halaman saat drawer terbuka dan dukung tombol Escape.
  useEffect(() => {
    if (!mobileOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeMenu();
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [mobileOpen]);

  return (
    <>
      {/* Header mobile: pertahankan warna terang seperti tampilan awal, hanya tombol menu */}
      <header className="sticky top-0 z-40 flex min-h-[56px] w-full items-center bg-[#FAF9F6] px-3 sm:px-4 md:hidden">
        <motion.button
          type="button"
          onClick={() => setMobileOpen(true)}
          aria-label="Buka menu navigasi"
          aria-expanded={mobileOpen}
          aria-controls="mobile-navigation"
          whileTap={{ scale: 0.94 }}
          transition={MOTION_TRANSITIONS.micro}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-[#0F3D2E] transition hover:bg-[#E8EFE6] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6B8F71]"
        >
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="h-6 w-6">
            <path d="M4 6H20M4 12H20M4 18H20" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
        </motion.button>
        <span className="ml-2 font-serif text-lg font-bold tracking-tight text-[#0F3D2E]">
          Wedding Planner
        </span>
      </header>

      {/* Overlay blur + drawer dari kiri dengan AnimatePresence dan spring */}
      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-[60] md:hidden">
            <motion.button
              type="button"
              aria-label="Tutup menu navigasi"
              onClick={closeMenu}
              variants={modalBackdropVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              className="absolute inset-0 h-full w-full bg-black/40 backdrop-blur-[5px]"
            />

            <motion.aside
              id="mobile-navigation"
              aria-label="Menu navigasi mobile"
              aria-modal="true"
              role="dialog"
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={MOTION_SPRINGS.drawer}
              className="absolute inset-y-0 left-0 flex w-[min(82vw,390px)] flex-col overflow-y-auto bg-[#FAF9F6] shadow-2xl"
            >
              {/* Brand ditengah seperti pada bagian atas drawer video referensi */}
              <div className="relative flex min-h-[190px] shrink-0 flex-col items-center justify-center border-b border-[#E7E9E4] px-5 pb-6 pt-8">
                <motion.button
                  type="button"
                  onClick={closeMenu}
                  aria-label="Tutup menu navigasi"
                  whileTap={{ scale: 0.92 }}
                  transition={MOTION_TRANSITIONS.micro}
                  className="absolute right-4 top-5 flex h-9 w-9 items-center justify-center rounded-full text-[#647067] transition hover:bg-[#E8EFE6] hover:text-[#0F3D2E] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6B8F71]"
                >
                  <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="h-6 w-6">
                    <path d="M6 6L18 18M18 6L6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                  </svg>
                </motion.button>
                <div className="flex w-full justify-center [&_*]:text-center [&_*]:!text-[#0F3D2E]">
                  <BrandLogo />
                </div>
              </div>

              <nav aria-label="Navigasi utama" className="flex-1 px-4 py-5">
                <p className="mb-3 px-2 text-[11px] font-bold uppercase tracking-[0.16em] text-[#849087]">
                  Navigasi utama
                </p>
                <div className="space-y-1.5">
                  {menuItems.map((item) => {
                    const isActive = activeMenu === item.key;
                    return (
                      <motion.button
                        key={item.key}
                        type="button"
                        onClick={() => handleSelect(item.key)}
                        aria-current={isActive ? "page" : undefined}
                        whileTap={{ scale: 0.98 }}
                        transition={MOTION_TRANSITIONS.micro}
                        className={`relative flex min-h-12 w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm transition-colors ${
                          isActive
                            ? "font-semibold text-[#FAF9F6]"
                            : "text-[#45594B] hover:bg-[#E8EFE6] hover:text-[#0F3D2E]"
                        }`}
                      >
                        {isActive && (
                          <motion.span
                            layoutId="mobile-nav-active"
                            transition={MOTION_SPRINGS.snappy}
                            className="absolute inset-0 rounded-xl bg-[#0F3D2E] shadow-sm"
                            aria-hidden="true"
                          />
                        )}
                        <span className="relative z-10 shrink-0">{MENU_ICONS[item.key]}</span>
                        <span className="relative z-10">{item.label}</span>
                      </motion.button>
                    );
                  })}
                </div>
              </nav>

              <div className="mt-auto border-t border-[#E7E9E4] p-4">
                <div className="rounded-2xl border border-[#DCE6DA] bg-white p-4">
                  <p className="text-sm font-semibold text-[#0F3D2E]">Butuh bantuan?</p>
                  <p className="mt-1.5 text-xs leading-5 text-[#556B5C]">
                    Persiapkan hari spesialmu dengan lebih mudah dan terorganisir.
                  </p>
                  <motion.button
                    type="button"
                    onClick={() => handleSelect("aktivitas")}
                    whileTap={{ scale: 0.97 }}
                    transition={MOTION_TRANSITIONS.micro}
                    className="mt-3 text-xs font-semibold text-[#0F3D2E] hover:text-[#6B8F71]"
                  >
                    Wedding Guide →
                  </motion.button>
                </div>
                <motion.button
                  type="button"
                  onClick={onResetDemo}
                  whileTap={{ scale: 0.98 }}
                  transition={MOTION_TRANSITIONS.micro}
                  className="mt-3 flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-left text-sm font-medium text-[#0F3D2E] transition hover:bg-[#E8EFE6]"
                >
                  <LogoutIcon className="h-[18px] w-[18px]" />
                  Keluar
                </motion.button>
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* Sidebar desktop tetap seperti sebelumnya */}
      <aside className="hidden w-64 shrink-0 border-r border-[#DCE6DA] bg-[#F4F7F3] p-6 md:flex md:flex-col">
        <div className="mb-9 [&_*]:!text-[#0F3D2E]">
          <BrandLogo />
        </div>

        <nav aria-label="Navigasi utama" className="space-y-1.5">
          {menuItems.map((item) => {
            const isActive = activeMenu === item.key;
            return (
              <motion.button
                key={item.key}
                type="button"
                onClick={() => handleSelect(item.key)}
                aria-current={isActive ? "page" : undefined}
                whileHover={{ x: 2 }}
                whileTap={{ scale: 0.985 }}
                transition={MOTION_TRANSITIONS.micro}
                className={`relative flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm transition-colors ${
                  isActive
                    ? "font-semibold text-[#FAF9F6]"
                    : "text-[#556B5C] hover:bg-[#E8EFE6] hover:text-[#0F3D2E]"
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="desktop-nav-active"
                    transition={MOTION_SPRINGS.snappy}
                    className="absolute inset-0 rounded-xl bg-[#0F3D2E] shadow-xs"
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
          <div className="rounded-2xl border border-[#DCE6DA] bg-[#FAF9F6] p-4">
            <p className="text-sm font-semibold text-[#0F3D2E]">Butuh bantuan?</p>
            <p className="mt-1.5 text-xs leading-5 text-[#556B5C]">
              Persiapkan hari spesialmu dengan lebih mudah dan terorganisir.
            </p>
            <motion.button
              type="button"
              onClick={() => handleSelect("aktivitas")}
              whileHover={{ x: 2 }}
              whileTap={{ scale: 0.97 }}
              transition={MOTION_TRANSITIONS.micro}
              className="mt-3 inline-block text-xs font-semibold text-[#0F3D2E] hover:text-[#6B8F71]"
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
            className="flex w-full items-center gap-3 rounded-xl px-4 py-2.5 text-left text-sm font-medium text-[#0F3D2E] transition hover:bg-[#E8EFE6]"
          >
            <LogoutIcon className="h-[18px] w-[18px]" />
            Keluar
          </motion.button>
        </div>
      </aside>
    </>
  );
}
