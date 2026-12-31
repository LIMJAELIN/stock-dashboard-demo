import type { ReactNode } from "react";
import styles from "../stock-board.module.css";

type StatusStripProps = {
  description: ReactNode;
  label: ReactNode;
  value: ReactNode;
};

export function StatusStrip({ description, label, value }: StatusStripProps) {
  return (
    <div className={styles.statusStrip}>
      <span>{label}</span>
      <strong>{value}</strong>
      <em>{description}</em>
    </div>
  );
}
