import type { ReactNode } from "react";
import styles from "../stock-board.module.css";

type MetricCardProps = {
  className?: string;
  description?: ReactNode;
  descriptionClassName?: string;
  label: ReactNode;
  value: ReactNode;
  valueClassName?: string;
};

function joinClassNames(...classNames: Array<string | undefined>) {
  return classNames.filter(Boolean).join(" ");
}

export function MetricCard({
  className,
  description,
  descriptionClassName,
  label,
  value,
  valueClassName,
}: MetricCardProps) {
  return (
    <article className={joinClassNames(styles.metricCard, className)}>
      <span className={styles.metricCardLabel}>{label}</span>
      <strong className={joinClassNames(styles.metricCardValue, valueClassName)}>{value}</strong>
      {description !== undefined && (
        <em className={joinClassNames(styles.metricCardDescription, descriptionClassName)}>{description}</em>
      )}
    </article>
  );
}
