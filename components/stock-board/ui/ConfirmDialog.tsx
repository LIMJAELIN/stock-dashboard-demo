"use client";

import { AlertTriangle, Trash2, X } from "lucide-react";
import { useEffect } from "react";
import styles from "../stock-board.module.css";
import { ActionButton } from "./ActionButton";

type ConfirmDialogProps = {
  confirmLabel?: string;
  description: string;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  tone?: "danger" | "warning";
};

export function ConfirmDialog({
  confirmLabel = "확인",
  description,
  onClose,
  onConfirm,
  title,
  tone = "warning",
}: ConfirmDialogProps) {
  const Icon = tone === "danger" ? Trash2 : AlertTriangle;

  useEffect(() => {
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [onClose]);

  return (
    <div className={styles.modalBackdrop} onClick={onClose} role="presentation">
      <div
        aria-modal="true"
        className={`${styles.modal} ${styles.confirmDialog}`}
        onClick={(event) => event.stopPropagation()}
        role="dialog"
      >
        <div className={`${styles.confirmIcon} ${tone === "danger" ? styles.confirmIconDanger : ""}`}>
          <Icon aria-hidden size={22} />
        </div>
        <div className={styles.confirmCopy}>
          <h3>{title}</h3>
          <p>{description}</p>
        </div>
        <div className={styles.modalActions}>
          <div className={styles.toolbarSpacer} />
          <ActionButton icon={<X aria-hidden size={16} />} onClick={onClose}>
            취소
          </ActionButton>
          <ActionButton icon={<Trash2 aria-hidden size={16} />} onClick={onConfirm} variant="danger">
            {confirmLabel}
          </ActionButton>
        </div>
      </div>
    </div>
  );
}
