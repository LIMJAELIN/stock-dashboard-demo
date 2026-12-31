import { CalendarPlus, ChevronLeft, ChevronRight, Crosshair, Pencil, Trash2 } from "lucide-react";
import { useState } from "react";
import { DAY_NAMES } from "@/lib/stock-board/constants";
import { isSameCalendarDay, toDateKey } from "@/lib/stock-board/calendar";
import { EARNINGS_EVENTS } from "@/lib/stock-board/seed-data";
import type {
  ApiResourceState,
  CalendarCell,
  EarningsTimeZone,
  ManualCalendarEvent,
  NotesMap,
  StockMarket,
} from "@/types/stock-board";
import styles from "../stock-board.module.css";
import { ActionButton } from "../ui/ActionButton";
import { Badge } from "../ui/Badge";
import { CustomSelect } from "../ui/CustomSelect";
import { DataState } from "../ui/DataState";

const TIME_ZONE_OPTIONS: { label: string; value: EarningsTimeZone }[] = [
  { label: "KST", value: "KST" },
  { label: "뉴욕", value: "NY" },
  { label: "UTC", value: "UTC" },
];

type CalendarViewProps = {
  calendarCells: CalendarCell[];
  canDeleteSharedData: boolean;
  canEditSharedData: boolean;
  currentMonth: number;
  currentYear: number;
  manualEvents: ManualCalendarEvent[];
  notes: NotesMap;
  onChangeMonth: (month: number) => void;
  onChangeYear: (year: number) => void;
  onDeleteManualEvent: (eventId: string) => void;
  onEditManualEvent: (event: ManualCalendarEvent) => void;
  onGoNextMonth: () => void;
  onGoPrevMonth: () => void;
  onGoToday: () => void;
  onOpenEventModal: (dateKey?: string) => void;
  onOpenDate: (year: number, month: number, day: number) => void;
  onRetryData: () => void;
  onChangeTimeZone: (timeZone: EarningsTimeZone) => void;
  resourceState: ApiResourceState;
  today: Date;
  timeZone: EarningsTimeZone;
  yearOptions: number[];
};

type CalendarDisplayEvent = {
  calendarDateKey: string;
  company: string;
  id: string;
  market: StockMarket;
  memo?: string;
  source: "api" | "manual";
  symbol: string;
  timeLabel: string;
};

export function CalendarView({
  calendarCells,
  canDeleteSharedData,
  canEditSharedData,
  currentMonth,
  currentYear,
  manualEvents,
  notes,
  onChangeMonth,
  onChangeYear,
  onDeleteManualEvent,
  onEditManualEvent,
  onGoNextMonth,
  onGoPrevMonth,
  onGoToday,
  onOpenEventModal,
  onOpenDate,
  onRetryData,
  onChangeTimeZone,
  resourceState,
  today,
  timeZone,
  yearOptions,
}: CalendarViewProps) {
  const initialSelectedDateKey = toDateKey(
    currentYear,
    currentMonth,
    currentYear === today.getFullYear() && currentMonth === today.getMonth() ? today.getDate() : 1,
  );
  const calendarMonthKey = `${currentYear}-${currentMonth}`;
  const [selectedDate, setSelectedDate] = useState({
    dateKey: initialSelectedDateKey,
    monthKey: calendarMonthKey,
  });
  const selectedDateKey =
    selectedDate.monthKey === calendarMonthKey ? selectedDate.dateKey : initialSelectedDateKey;
  const displayEvents: CalendarDisplayEvent[] = [
    ...EARNINGS_EVENTS.map((event) => ({
      calendarDateKey: event.calendarDateKey,
      company: event.company,
      id: `api-${event.market}-${event.symbol}-${event.calendarDateKey}`,
      market: event.market,
      source: "api" as const,
      symbol: event.symbol,
      timeLabel: event.timeByZone[timeZone],
    })),
    ...manualEvents.map((event) => ({
      calendarDateKey: event.calendarDateKey,
      company: event.company,
      id: event.id,
      market: event.market,
      memo: event.memo,
      source: "manual" as const,
      symbol: event.symbol,
      timeLabel: event.time || "시간 미정",
    })),
  ].sort((a, b) => `${a.calendarDateKey}-${a.timeLabel}`.localeCompare(`${b.calendarDateKey}-${b.timeLabel}`));

  const visibleDateKeys = new Set(calendarCells.map((cell) => toDateKey(cell.year, cell.month, cell.day)));
  const visibleEvents = displayEvents.filter((event) => visibleDateKeys.has(event.calendarDateKey));

  const earningsByDate = visibleEvents.reduce<Record<string, CalendarDisplayEvent[]>>(
    (eventMap, event) => {
      const events = eventMap[event.calendarDateKey] ?? [];
      events.push(event);
      eventMap[event.calendarDateKey] = events;
      return eventMap;
    },
    {},
  );
  const usEventCount = visibleEvents.filter((event) => event.market === "미장").length;
  const krEventCount = visibleEvents.filter((event) => event.market === "국장").length;
  const manualEventCount = visibleEvents.filter((event) => event.source === "manual").length;
  const selectedCell =
    calendarCells.find((cell) => toDateKey(cell.year, cell.month, cell.day) === selectedDateKey) ??
    calendarCells.find((cell) => !cell.dim) ??
    calendarCells[0];
  const selectedEvents = selectedDateKey ? earningsByDate[selectedDateKey] ?? [] : [];
  const selectedNote = selectedDateKey ? notes[selectedDateKey] : "";
  const selectedDateLabel = selectedCell ? `${selectedCell.month + 1}월 ${selectedCell.day}일` : "";

  return (
    <section className={styles.view}>
      <div className={styles.viewHeader}>
        <div>
          <h1>캘린더</h1>
          <div className={styles.viewDescription}>
            날짜를 선택하고 어닝, 시장 메모, 브리핑 메모를 빠르게 기록합니다.
          </div>
        </div>
      </div>

      <div className={styles.calendarLayout}>
        <div className={styles.panel}>
          <div className={styles.calendarToolbar}>
            <div />
            <div className={styles.monthNavigator}>
              <button
                aria-label="이전 달"
                className={`${styles.iconButton} ${styles.monthArrow}`}
                onClick={onGoPrevMonth}
                type="button"
              >
                <ChevronLeft aria-hidden size={17} />
              </button>
              <div className={styles.monthPicker} aria-label="달력 연월 선택">
                <CustomSelect
                  ariaLabel="연도 선택"
                  onChange={(value) => onChangeYear(Number(value))}
                  options={yearOptions.map((year) => ({ label: `${year}년`, value: String(year) }))}
                  value={String(currentYear)}
                  variant="pill"
                />
                <CustomSelect
                  ariaLabel="월 선택"
                  onChange={(value) => onChangeMonth(Number(value))}
                  options={Array.from({ length: 12 }, (_, month) => ({
                    label: `${month + 1}월`,
                    value: String(month),
                  }))}
                  value={String(currentMonth)}
                  variant="pill"
                />
              </div>
              <button
                aria-label="다음 달"
                className={`${styles.iconButton} ${styles.monthArrow}`}
                onClick={onGoNextMonth}
                type="button"
              >
                <ChevronRight aria-hidden size={17} />
              </button>
            </div>
            <div className={styles.calendarQuickActions}>
              <ActionButton
                disabled={!canEditSharedData}
                icon={<CalendarPlus aria-hidden size={16} />}
                onClick={() => onOpenEventModal()}
              >
                일정 추가
              </ActionButton>
              <ActionButton icon={<Crosshair aria-hidden size={16} />} onClick={onGoToday} variant="primary">
                오늘
              </ActionButton>
            </div>
          </div>

          {resourceState.errorMessage && (
            <DataState
              action={{ label: "다시 시도", onClick: onRetryData }}
              compact
              description={resourceState.errorMessage}
              title="캘린더 데이터를 불러오지 못했습니다"
              tone="error"
            />
          )}

          {!canEditSharedData && (
            <DataState
              compact
              description="읽기 전용 계정은 캘린더 일정과 메모를 조회만 할 수 있습니다."
              title="수정 권한이 없습니다"
              tone="forbidden"
            />
          )}

          <div className={styles.calendarGrid}>
            {DAY_NAMES.map((name, index) => (
              <div
                className={`${styles.calendarHeaderCell} ${index === 0 ? styles.sun : ""} ${
                  index === 6 ? styles.sat : ""
                }`}
                key={name}
              >
                {name}
              </div>
            ))}

            {calendarCells.map((cell) => {
              const key = toDateKey(cell.year, cell.month, cell.day);
              const weekday = new Date(cell.year, cell.month, cell.day).getDay();
              const hasNote = Boolean(notes[key]);
              const isToday = !cell.dim && isSameCalendarDay(today, cell.year, cell.month, cell.day);
              const isSelected = selectedDateKey === key;
              const dayEvents = earningsByDate[key] ?? [];

              return (
                <button
                  className={`${styles.calendarCell} ${cell.dim ? styles.dimmed : ""} ${
                    isToday ? styles.today : ""
                  } ${isSelected ? styles.selectedCalendarCell : ""}`}
                  aria-pressed={isSelected}
                  key={key}
                  onClick={() => setSelectedDate({ dateKey: key, monthKey: calendarMonthKey })}
                  type="button"
                >
                  <div
                    className={`${styles.calendarNumber} ${weekday === 0 ? styles.sun : ""} ${
                      weekday === 6 ? styles.sat : ""
                    }`}
                  >
                    {cell.day}
                  </div>
                  {dayEvents.length > 0 && (
                    <div className={styles.earningChips}>
                      {dayEvents.slice(0, 2).map((event) => (
                        <span
                          className={`${styles.earningChip} ${
                            event.market === "미장" ? styles.usEarningChip : styles.krEarningChip
                          } ${event.source === "manual" ? styles.manualEarningChip : ""}`}
                          key={event.id}
                          title={`${event.company} ${event.timeLabel}`}
                        >
                          <span className={styles.earningChipText}>
                            {event.market === "국장" ? event.company : event.symbol}
                          </span>
                        </span>
                      ))}
                      {dayEvents.length > 2 && <span className={styles.moreEarningChip}>+{dayEvents.length - 2}</span>}
                    </div>
                  )}
                  {hasNote && <div className={styles.notePreview}>{notes[key]}</div>}
                  {hasNote && <div className={styles.noteDot} />}
                </button>
              );
            })}
          </div>

          {selectedCell && (
            <div className={styles.selectedDatePanel}>
              <div className={styles.selectedDateHeader}>
                <div>
                  <span>선택한 날짜</span>
                  <strong>{selectedDateLabel}</strong>
                </div>
                <div className={styles.selectedDateActions}>
                  <ActionButton
                    disabled={!canEditSharedData}
                    icon={<CalendarPlus aria-hidden size={15} />}
                    onClick={() => onOpenEventModal(selectedDateKey)}
                  >
                    일정
                  </ActionButton>
                  <ActionButton
                    disabled={!canEditSharedData}
                    onClick={() => onOpenDate(selectedCell.year, selectedCell.month, selectedCell.day)}
                    variant="primary"
                  >
                    메모
                  </ActionButton>
                </div>
              </div>
              {selectedEvents.length > 0 || selectedNote ? (
                <div className={styles.selectedDateContent}>
                  {selectedEvents.map((event) => (
                    <div className={styles.selectedDateEvent} key={event.id}>
                      <strong>
                        {event.market === "국장" ? event.company : event.symbol}
                        <Badge variant={event.market === "미장" ? "us" : "kr"}>{event.market}</Badge>
                      </strong>
                      <span>{event.market === "국장" ? event.symbol : event.company}</span>
                      <em>{event.timeLabel}</em>
                    </div>
                  ))}
                  {selectedNote && (
                    <div className={styles.selectedDateNote}>
                      <span>메모</span>
                      <p>{selectedNote}</p>
                    </div>
                  )}
                </div>
              ) : (
                <DataState
                  compact
                  description="일정 추가나 메모 버튼으로 선택한 날짜에 내용을 남길 수 있습니다."
                  title="등록된 일정이나 메모가 없습니다"
                  tone="empty"
                />
              )}
            </div>
          )}
        </div>

        <aside className={styles.sideRail}>
          <div className={styles.railHeader}>
            <div>
              <span>표시 중인 일정</span>
              <small>{TIME_ZONE_OPTIONS.find((option) => option.value === timeZone)?.label} 기준</small>
            </div>
            <div className={styles.railTools}>
              <CustomSelect
                ariaLabel="어닝 시간대 선택"
                compact
                onChange={(value) => onChangeTimeZone(value as EarningsTimeZone)}
                options={TIME_ZONE_OPTIONS}
                value={timeZone}
                variant="pill"
              />
              <strong>{visibleEvents.length}</strong>
            </div>
          </div>
          <div className={styles.eventList}>
            <div className={styles.eventSummaryGrid}>
              <span>미장 {usEventCount}</span>
              <span>국장 {krEventCount}</span>
              <span>수동 {manualEventCount}</span>
            </div>
            {visibleEvents.map((event) => {
              const displayName = event.market === "국장" ? event.company : event.symbol;
              const subName = event.market === "국장" ? event.symbol : event.company;

              return (
                <div className={styles.eventItem} key={event.id}>
                  <div>
                    <strong>
                      {displayName}
                      <Badge variant={event.market === "미장" ? "us" : "kr"}>{event.market}</Badge>
                      {event.source === "manual" && <Badge variant="manual">수동</Badge>}
                    </strong>
                    <span>{subName}</span>
                    {event.memo && <small>{event.memo}</small>}
                  </div>
                  <em>{event.timeLabel}</em>
                  {event.source === "manual" && (
                    <>
                      <button
                        aria-label={`${event.company} 일정 수정`}
                        className={`${styles.removeEventButton} ${canDeleteSharedData ? styles.editEventButton : ""}`}
                        disabled={!canEditSharedData}
                        onClick={() =>
                          onEditManualEvent({
                            calendarDateKey: event.calendarDateKey,
                            company: event.company,
                            id: event.id,
                            market: event.market,
                            memo: event.memo ?? "",
                            symbol: event.symbol,
                            time: event.timeLabel === "시간 미정" ? "" : event.timeLabel,
                          })
                        }
                        type="button"
                      >
                        <Pencil aria-hidden size={14} />
                      </button>
                      {canDeleteSharedData && (
                        <button
                          aria-label={`${event.company} 일정 삭제`}
                          className={styles.removeEventButton}
                          onClick={() => onDeleteManualEvent(event.id)}
                          type="button"
                        >
                          <Trash2 aria-hidden size={14} />
                        </button>
                      )}
                    </>
                  )}
                </div>
              );
            })}
          </div>
        </aside>
      </div>
    </section>
  );
}
