"use client";

import { type ReactNode } from "react";
import { stats } from "../data/stats";
import {
  MOTION_TRANSITIONS,
  motion,
  staggerContainerVariants,
  staggerItemVariants,
} from "./motion";
import {
  ChecklistIcon,
  HeartIcon,
  UsersIcon,
  WalletIcon,
} from "./IosIcons";

type StatsCardsProps = {
  completedTasks: number;
  totalTasks: number;
  daysRemaining?: number;
  budgetText?: string;
  guestCount?: number;
};

const STAT_ICONS: Record<string, ReactNode> = {
  "Hari Menuju Pernikahan": <HeartIcon className="h-5 w-5" />,
  "Checklist Selesai": <ChecklistIcon className="h-5 w-5" />,
  "Total Anggaran": <WalletIcon className="h-5 w-5" />,
  "Tamu Undangan": <UsersIcon className="h-5 w-5" />,
};

export default function StatsCards({
  completedTasks,
  totalTasks,
  daysRemaining,
  budgetText,
  guestCount,
}: StatsCardsProps) {
  const getValue = (label: string, fallback: string) => {
    if (label === "Checklist Selesai") {
      return `${completedTasks}/${totalTasks}`;
    }
    if (label === "Hari Menuju Pernikahan" && daysRemaining !== undefined) {
      return String(daysRemaining);
    }
    if (label === "Total Anggaran" && budgetText !== undefined) {
      return budgetText;
    }
    if (label === "Tamu Undangan" && guestCount !== undefined) {
      return String(guestCount);
    }
    return fallback;
  };

  return (
    <motion.div
      variants={staggerContainerVariants}
      initial="initial"
      animate="animate"
      className="grid w-full min-w-0 grid-cols-2 gap-2 sm:grid-cols-4"
    >
      {stats.map((stat) => (
        <motion.div
          key={stat.label}
          variants={staggerItemVariants}
          whileHover={{ y: -2, transition: MOTION_TRANSITIONS.micro }}
          className="min-w-0 rounded-2xl border border-border bg-surface p-3.5 shadow-xs transition-colors hover:border-accent-sage/60"
        >
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs text-secondary-foreground">{stat.label}</p>
            <span className="text-accent-sage">
              {STAT_ICONS[stat.label] ?? stat.icon}
            </span>
          </div>

          <div className="mt-4 flex items-baseline gap-2">
            <p className="font-serif text-2xl font-medium text-foreground tabular-nums-wedding">
              {getValue(stat.label, stat.value)}
            </p>
            <span className="text-xs text-muted-foreground">{stat.suffix}</span>
          </div>
        </motion.div>
      ))}
    </motion.div>
  );
}
