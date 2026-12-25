import type { Transition, Variants } from "motion/react";

/**
 * Durasi standar (detik) dengan karakter responsif dan halus (Apple-like).
 */
export const MOTION_DURATIONS = {
  instant: 0.12,
  fast: 0.18,
  normal: 0.24,
  page: 0.26,
  gentle: 0.32,
  slow: 0.45,
  progress: 0.85,
  countUp: 0.95,
} as const;

/**
 * Kurva cubic-bezier standar untuk transisi UI yang natural tanpa hentakan.
 */
export const MOTION_EASINGS = {
  appleOut: [0.22, 1, 0.36, 1] as const,
  appleInOut: [0.4, 0, 0.2, 1] as const,
  linear: [0, 0, 1, 1] as const,
};

/**
 * Konfigurasi physics spring terpusat untuk elemen interaktif dan modal.
 */
export const MOTION_SPRINGS = {
  snappy: {
    type: "spring",
    stiffness: 420,
    damping: 34,
    mass: 0.8,
  } satisfies Transition,
  modal: {
    type: "spring",
    stiffness: 360,
    damping: 32,
    mass: 0.9,
  } satisfies Transition,
  gentle: {
    type: "spring",
    stiffness: 260,
    damping: 28,
    mass: 1,
  } satisfies Transition,
};

/**
 * Preset transisi terpusat untuk berbagai pola UI.
 */
export const MOTION_TRANSITIONS = {
  page: {
    duration: MOTION_DURATIONS.page,
    ease: MOTION_EASINGS.appleOut,
  } satisfies Transition,
  progress: {
    duration: MOTION_DURATIONS.progress,
    ease: MOTION_EASINGS.appleOut,
  } satisfies Transition,
  countUp: {
    duration: MOTION_DURATIONS.countUp,
    ease: MOTION_EASINGS.appleOut,
  } satisfies Transition,
  modal: MOTION_SPRINGS.modal,
  backdrop: {
    duration: MOTION_DURATIONS.fast,
    ease: MOTION_EASINGS.appleInOut,
  } satisfies Transition,
  collapse: {
    duration: MOTION_DURATIONS.normal,
    ease: MOTION_EASINGS.appleOut,
  } satisfies Transition,
  listItem: {
    duration: MOTION_DURATIONS.fast,
    ease: MOTION_EASINGS.appleOut,
  } satisfies Transition,
  micro: {
    duration: MOTION_DURATIONS.instant,
    ease: MOTION_EASINGS.appleOut,
  } satisfies Transition,
};

/**
 * Variants untuk pergantian halaman / view utama (fade + subtle slide-up, bebas zoom).
 */
export const pageVariants: Variants = {
  initial: {
    opacity: 0,
    y: 6,
  },
  animate: {
    opacity: 1,
    y: 0,
    transition: MOTION_TRANSITIONS.page,
  },
  exit: {
    opacity: 0,
    transition: {
      duration: MOTION_DURATIONS.instant,
      ease: MOTION_EASINGS.appleInOut,
    },
  },
};

/**
 * Variants fade murni untuk elemen statis atau konten ringan.
 */
export const fadeVariants: Variants = {
  initial: { opacity: 0 },
  animate: {
    opacity: 1,
    transition: MOTION_TRANSITIONS.backdrop,
  },
  exit: {
    opacity: 0,
    transition: {
      duration: MOTION_DURATIONS.instant,
      ease: MOTION_EASINGS.appleInOut,
    },
  },
};

/**
 * Variants backdrop gelap untuk modal.
 */
export const modalBackdropVariants: Variants = {
  initial: { opacity: 0 },
  animate: {
    opacity: 1,
    transition: MOTION_TRANSITIONS.backdrop,
  },
  exit: {
    opacity: 0,
    transition: {
      duration: MOTION_DURATIONS.fast,
      ease: MOTION_EASINGS.appleInOut,
    },
  },
};

/**
 * Variants panel modal dengan micro-scale dan slide vertikal halus.
 */
export const modalPanelVariants: Variants = {
  initial: {
    opacity: 0,
    scale: 0.96,
    y: 8,
  },
  animate: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: MOTION_TRANSITIONS.modal,
  },
  exit: {
    opacity: 0,
    scale: 0.97,
    y: 6,
    transition: {
      duration: MOTION_DURATIONS.fast,
      ease: MOTION_EASINGS.appleInOut,
    },
  },
};

/**
 * Variants untuk panel collapsible (Info Pernikahan, inline form, dropdown).
 */
export const collapseVariants: Variants = {
  initial: {
    opacity: 0,
    height: 0,
  },
  animate: {
    opacity: 1,
    height: "auto",
    transition: MOTION_TRANSITIONS.collapse,
  },
  exit: {
    opacity: 0,
    height: 0,
    transition: {
      duration: MOTION_DURATIONS.fast,
      ease: MOTION_EASINGS.appleInOut,
    },
  },
};

/**
 * Variants stagger untuk container kartu (Dashboard / Stats).
 */
export const staggerContainerVariants: Variants = {
  initial: {},
  animate: {
    transition: {
      staggerChildren: 0.04,
      delayChildren: 0.02,
    },
  },
};

export const staggerItemVariants: Variants = {
  initial: {
    opacity: 0,
    y: 8,
  },
  animate: {
    opacity: 1,
    y: 0,
    transition: MOTION_TRANSITIONS.page,
  },
};

/**
 * Variants untuk item daftar dinamis dan notifikasi toast.
 */
export const listItemVariants: Variants = {
  initial: {
    opacity: 0,
    y: 6,
  },
  animate: {
    opacity: 1,
    y: 0,
    transition: MOTION_TRANSITIONS.listItem,
  },
  exit: {
    opacity: 0,
    y: -4,
    transition: {
      duration: MOTION_DURATIONS.instant,
      ease: MOTION_EASINGS.appleInOut,
    },
  },
};

export const toastVariants: Variants = {
  initial: {
    opacity: 0,
    y: 12,
    scale: 0.96,
  },
  animate: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: MOTION_SPRINGS.snappy,
  },
  exit: {
    opacity: 0,
    y: 8,
    scale: 0.97,
    transition: {
      duration: MOTION_DURATIONS.fast,
      ease: MOTION_EASINGS.appleInOut,
    },
  },
};
