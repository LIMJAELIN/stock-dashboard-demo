import type { ReactNode } from "react";
import styles from "../stock-board.module.css";

type BadgeVariant = "kr" | "manual" | "neutral" | "us";

type BadgeProps = {
  children: ReactNode;
  className?: string;
  variant?: BadgeVariant;
};

const VARIANT_CLASS: Record<BadgeVariant, string> = {
  kr: styles.badgeKr,
  manual: styles.badgeManual,
  neutral: styles.badgeNeutral,
  us: styles.badgeUs,
};

function joinClassNames(...classNames: Array<string | undefined>) {
  return classNames.filter(Boolean).join(" ");
}

export function Badge({ children, className, variant = "neutral" }: BadgeProps) {
  return <span className={joinClassNames(styles.badge, VARIANT_CLASS[variant], className)}>{children}</span>;
}
