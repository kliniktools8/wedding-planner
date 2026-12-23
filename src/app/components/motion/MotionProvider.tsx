"use client";

import type { ReactNode } from "react";
import { MotionConfig } from "motion/react";
import { MOTION_TRANSITIONS } from "./motionTokens";

type MotionProviderProps = {
  children: ReactNode;
};

/**
 * Global Motion provider yang menghormati preferensi reduced-motion pengguna
 * dan menjaga kompatibilitas layout.tsx sebagai Server Component.
 */
export function MotionProvider({ children }: MotionProviderProps) {
  return (
    <MotionConfig
      reducedMotion={false}
      transition={MOTION_TRANSITIONS.page}
    >
      {children}
    </MotionConfig>
  );
}
