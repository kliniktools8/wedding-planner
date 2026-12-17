import type { ReactNode } from "react";

export type SectionPanelVariant = "default" | "warm" | "hero";

type SectionPanelProps = {
  children: ReactNode;
  variant?: SectionPanelVariant;
  className?: string;
  as?: "section" | "div";
  ariaLabel?: string;
};

const VARIANT_CLASSES: Record<SectionPanelVariant, string> = {
  default: "bg-surface shadow-xs",
  warm: "panel-warm",
  hero: "panel-hero-warm",
};

/**
 * Kontainer kartu serbaguna dengan border lembut dan opsi gradasi hangat sesuai prototype.
 */
export function SectionPanel({
  children,
  variant = "default",
  className = "",
  as = "section",
  ariaLabel,
}: SectionPanelProps) {
  const Component = as;
  const classes =
    `min-w-0 rounded-3xl border border-border p-4 sm:p-5 ${VARIANT_CLASSES[variant]} ${className}`.trim();

  return (
    <Component className={classes} aria-label={ariaLabel}>
      {children}
    </Component>
  );
}
