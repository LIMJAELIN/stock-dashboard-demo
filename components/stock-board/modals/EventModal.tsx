import { CalendarDays, Clock3, Plus, X } from "lucide-react";
import type { ManualCalendarEventInput, StockMarket } from "@/types/stock-board";
import styles from "../stock-board.module.css";
import { ActionButton } from "../ui/ActionButton";
import { CustomSelect } from "../ui/CustomSelect";

type EventModalProps = {
  draft: ManualCalendarEventInput;
  mode?: "add" | "edit";
  onChangeDraft: (draft: ManualCalendarEventInput) => void;
  onClose: () => void;
  onSave: () => void;
};

export function EventModal({ draft, mode = "add", onChangeDraft, onClose, onSave }: EventModalProps) {
  const updateDraft = (value: Partial<ManualCalendarEventInput>) => {
    onChangeDraft({ ...draft, ...value });
  };

  return (
    <div className={styles.modalBackdrop} onClick={onClose} role="presentation">
      <div className={styles.modal} onClick={(event) => event.stopPropagation()} role="dialog" aria-modal="true">
        <h3>{mode === "edit" ? "일정 수정" : "일정 추가"}</h3>
        <div className={styles.modalSub}>
          {mode === "edit"
            ? "이미 등록한 일정의 날짜, 시간, 메모를 수정합니다."
            : "어닝, 경제지표, 체크할 이벤트를 직접 캘린더에 추가합니다."}
        </div>

        <div className={styles.eventFormGrid}>
          <label className={styles.pickerField}>
            <div className={styles.pickerFieldHeader}>
              <CalendarDays aria-hidden size={17} />
              <div>
                <span>날짜</span>
                <small>캘린더에 표시될 기준일</small>
              </div>
            </div>
            <div className={styles.pickerInputWrap}>
              <input
                className={`${styles.input} ${styles.pickerInput}`}
                onChange={(event) => updateDraft({ calendarDateKey: event.target.value })}
                type="date"
                value={draft.calendarDateKey}
              />
            </div>
          </label>
          <label className={styles.pickerField}>
            <div className={styles.pickerFieldHeader}>
              <Clock3 aria-hidden size={17} />
              <div>
                <span>시간</span>
                <small>비워두면 시간 미정으로 저장</small>
              </div>
            </div>
            <div className={styles.pickerInputWrap}>
              <input
                className={`${styles.input} ${styles.pickerInput}`}
                onChange={(event) => updateDraft({ time: event.target.value })}
                type="time"
                value={draft.time}
              />
            </div>
          </label>
          <label>
            <span>시장</span>
            <CustomSelect
              ariaLabel="일정 시장 선택"
              onChange={(value) => updateDraft({ market: value as StockMarket })}
              options={[
                { label: "미장", value: "미장" },
                { label: "국장", value: "국장" },
              ]}
              value={draft.market}
            />
          </label>
          <label>
            <span>종목/코드</span>
            <input
              className={styles.input}
              onChange={(event) => updateDraft({ symbol: event.target.value })}
              placeholder="예: MSFT, 005930"
              value={draft.symbol}
            />
          </label>
          <label className={styles.eventFormWide}>
            <span>기업명/이벤트명</span>
            <input
              className={styles.input}
              onChange={(event) => updateDraft({ company: event.target.value })}
              placeholder="예: Microsoft, 삼성전자, FOMC"
              value={draft.company}
            />
          </label>
          <label className={styles.eventFormWide}>
            <span>메모</span>
            <textarea
              className={styles.textarea}
              onChange={(event) => updateDraft({ memo: event.target.value })}
              placeholder="확인할 포인트나 예상 변동성 등을 적어두기"
              value={draft.memo}
            />
          </label>
        </div>

        <div className={styles.modalActions}>
          <div className={styles.toolbarSpacer} />
          <ActionButton icon={<X aria-hidden size={16} />} onClick={onClose}>
            취소
          </ActionButton>
          <ActionButton icon={<Plus aria-hidden size={16} />} onClick={onSave} variant="primary">
            {mode === "edit" ? "수정" : "추가"}
          </ActionButton>
        </div>
      </div>
    </div>
  );
}
