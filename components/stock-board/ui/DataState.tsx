"use client";

import { AlertTriangle, Ban, Loader2, SearchX } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { DataStateTone } from "@/types/stock-board";
import styles from "../stock-board.module.css";

type DataStateAction = {
  label: string;
  onClick: () => void;
};

type DataStateProps = {
  action?: DataStateAction;
  compact?: boolean;
  description: string;
  title: string;
  tone: DataStateTone;
};

const ICON_BY_TONE: Record<DataStateTone, LucideIcon> = {
  empty: SearchX,
  error: AlertTriangle,
  forbidden: Ban,
  loading: Loader2,
};

const CLASS_BY_TONE: Record<DataStateTone, string> = {
  empty: styles.dataStateEmpty,
  error: styles.dataStateError,
  forbidden: styles.dataStateForbidden,
  loading: styles.dataStateLoading,
};

export function DataState({ action, compact = false, description, title, tone }: DataStateProps) {
  const Icon = ICON_BY_TONE[tone];

  return (
    <div className={`${styles.dataState} ${CLASS_BY_TONE[tone]} ${compact ? styles.dataStateCompact : ""}`}>
      <div className={`${styles.dataStateIcon} ${tone === "loading" ? styles.stateIconSpin : ""}`}>
        <Icon aria-hidden size={compact ? 18 : 22} />
      </div>
      <div className={styles.dataStateCopy}>
        <strong>{title}</strong>
        <span>{description}</span>
      </div>
      {action && (
        <button className={styles.dataStateAction} onClick={action.onClick} type="button">
          {action.label}
        </button>
      )}
    </div>
  );
}
