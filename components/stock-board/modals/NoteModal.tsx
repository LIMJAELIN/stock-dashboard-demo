import { Save, Trash2, X } from "lucide-react";
import { DAY_NAMES } from "@/lib/stock-board/constants";
import type { EditingDate } from "@/types/stock-board";
import styles from "../stock-board.module.css";
import { ActionButton } from "../ui/ActionButton";

type NoteModalProps = {
  canDelete: boolean;
  editingDate: EditingDate;
  modalText: string;
  onChangeText: (value: string) => void;
  onClose: () => void;
  onDelete: () => void;
  onSave: () => void;
};

export function NoteModal({
  canDelete,
  editingDate,
  modalText,
  onChangeText,
  onClose,
  onDelete,
  onSave,
}: NoteModalProps) {
  return (
    <div className={styles.modalBackdrop} onClick={onClose} role="presentation">
      <div className={styles.modal} onClick={(event) => event.stopPropagation()} role="dialog" aria-modal="true">
        <h3>메모</h3>
        <div className={styles.modalSub}>
          {editingDate.year}년 {editingDate.month + 1}월 {editingDate.day}일 (
          {DAY_NAMES[new Date(editingDate.year, editingDate.month, editingDate.day).getDay()]})
        </div>
        <textarea
          className={styles.textarea}
          onChange={(event) => onChangeText(event.target.value)}
          placeholder="예: 어닝 발표, 관심 일정, 체크할 경제 일정"
          value={modalText}
        />
        <div className={styles.modalActions}>
          {canDelete && (
            <ActionButton icon={<Trash2 aria-hidden size={16} />} onClick={onDelete} variant="danger">
              삭제
            </ActionButton>
          )}
          <div className={styles.toolbarSpacer} />
          <ActionButton icon={<X aria-hidden size={16} />} onClick={onClose}>
            취소
          </ActionButton>
          <ActionButton icon={<Save aria-hidden size={16} />} onClick={onSave} variant="primary">
            저장
          </ActionButton>
        </div>
      </div>
    </div>
  );
}
