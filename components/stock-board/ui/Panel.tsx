import type { ReactNode } from "react";
import styles from "../stock-board.module.css";

type PanelProps = {
  children: ReactNode;
  className?: string;
  title?: string;
};

export function Panel({ children, className = "", title }: PanelProps) {
  return (
    <section className={`${styles.panel} ${className}`}>
      {title && <h3 className={styles.sectionTitle}>{title}</h3>}
      {children}
    </section>
  );
}
