"use client";

import { useEffect, useMemo, useState } from "react";
import { useActivityLog } from "@/hooks/stock-board/useActivityLog";
import { useAutoRefresh } from "@/hooks/stock-board/useAutoRefresh";
import { useCalendarNotes } from "@/hooks/stock-board/useCalendarNotes";
import { useManualCalendarEvents } from "@/hooks/stock-board/useManualCalendarEvents";
import { useReport } from "@/hooks/stock-board/useReport";
import { useSmoothWindowScroll } from "@/hooks/stock-board/useSmoothWindowScroll";
import { useUserSettings } from "@/hooks/stock-board/useUserSettings";
import { useWatchlist } from "@/hooks/stock-board/useWatchlist";
import { buildCalendar, toDateKey } from "@/lib/stock-board/calendar";
import { generateStockSnapshot, markStockFlashes } from "@/lib/stock-board/market";
import { canUseWorkspaceAction } from "@/lib/stock-board/permissions";
import type { AuthSession, EditingDate, ManualCalendarEvent, ManualCalendarEventInput, View } from "@/types/stock-board";
import { EventModal } from "../modals/EventModal";
import { NoteModal } from "../modals/NoteModal";
import styles from "../stock-board.module.css";
import { ConfirmDialog } from "../ui/ConfirmDialog";
import { AlertCenterView } from "../views/AlertCenterView";
import { CalendarView } from "../views/CalendarView";
import { HeatmapView } from "../views/HeatmapView";
import { MarketView } from "../views/MarketView";
import { ReportView } from "../views/ReportView";
import { SettingsView } from "../views/SettingsView";
import { WatchlistView } from "../views/WatchlistView";
import { MarketTopBar } from "./MarketTopBar";
import { SidebarNav } from "./SidebarNav";

function getToday() {
  return new Date();
}

function createDefaultEventDraft(date: Date): ManualCalendarEventInput {
  return {
    calendarDateKey: toDateKey(date.getFullYear(), date.getMonth(), date.getDate()),
    company: "",
    market: "미장",
    memo: "",
    symbol: "",
    time: "",
  };
}

type StockBoardShellProps = {
  onSignOut: () => void;
  session: AuthSession;
};

type ConfirmDialogState = {
  confirmLabel: string;
  description: string;
  onConfirm: () => void;
  title: string;
  tone: "danger" | "warning";
};

export default function StockBoardShell({ onSignOut, session }: StockBoardShellProps) {
  useSmoothWindowScroll();

  const [activeView, setActiveView] = useState<View>("calendar");
  const [today] = useState(getToday);
  const [currentYear, setCurrentYear] = useState(() => getToday().getFullYear());
  const [currentMonth, setCurrentMonth] = useState(() => getToday().getMonth());
  const [editingDate, setEditingDate] = useState<EditingDate | null>(null);
  const [editingEventId, setEditingEventId] = useState<string | null>(null);
  const [eventDraft, setEventDraft] = useState<ManualCalendarEventInput>(() => createDefaultEventDraft(getToday()));
  const [eventModalOpen, setEventModalOpen] = useState(false);
  const [confirmDialog, setConfirmDialog] = useState<ConfirmDialogState | null>(null);
  const [modalText, setModalText] = useState("");
  const workspaceId = session.workspace.id;
  const canDeleteSharedData = canUseWorkspaceAction(session.user.role, "deleteSharedData");
  const canEditSharedData = canUseWorkspaceAction(session.user.role, "editSharedData");

  const { activityLog, activityLogState, refreshActivityLog } = useActivityLog(workspaceId);
  const { deleteNote, notes, notesState, refreshNotes, saveNote } = useCalendarNotes(workspaceId, session.user);
  const { addManualEvent, deleteManualEvent, manualEvents, manualEventsState, refreshManualEvents, updateManualEvent } =
    useManualCalendarEvents(workspaceId, session.user);
  const { refreshSettings, settings, settingsState, updateSettings } = useUserSettings(session.user.id);
  const { addWatchlistItem, refreshWatchlist, removeWatchlistItem, watchlist, watchlistState } = useWatchlist(
    workspaceId,
    session.user,
  );
  const { lastUpdated, refreshIntervalMs, refreshSignal, triggerRefresh } = useAutoRefresh(settings.refreshIntervalMs);
  const { indices } = useReport(refreshSignal);

  useEffect(() => {
    if (!editingDate && !eventModalOpen) {
      return undefined;
    }

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setEditingDate(null);
        setEventModalOpen(false);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [editingDate, eventModalOpen]);

  const daySeed = useMemo(() => `${today.getFullYear()}-${today.getMonth() + 1}-${today.getDate()}`, [today]);

  const yearOptions = useMemo(
    () => Array.from({ length: 11 }, (_, index) => today.getFullYear() - 5 + index),
    [today],
  );

  const calendarCells = useMemo(() => buildCalendar(currentYear, currentMonth), [currentMonth, currentYear]);

  const stockSnapshots = useMemo(() => {
    const nextStocks = watchlist.map((item) => generateStockSnapshot(item, `${daySeed}-${refreshSignal}`));
    const previousStocks =
      refreshSignal === 0
        ? []
        : watchlist.map((item) => generateStockSnapshot(item, `${daySeed}-${refreshSignal - 1}`));

    return markStockFlashes(previousStocks, nextStocks);
  }, [daySeed, refreshSignal, watchlist]);
  const calendarResourceState = notesState.errorMessage ? notesState : manualEventsState;

  const editingKey = editingDate
    ? toDateKey(editingDate.year, editingDate.month, editingDate.day)
    : null;

  const openModal = (year: number, month: number, day: number) => {
    if (!canEditSharedData) {
      return;
    }

    const key = toDateKey(year, month, day);
    setEditingDate({ day, month, year });
    setModalText(notes[key] ?? "");
  };

  const openEventModal = (
    dateKey = toDateKey(
      currentYear,
      currentMonth,
      currentYear === today.getFullYear() && currentMonth === today.getMonth() ? today.getDate() : 1,
    ),
  ) => {
    if (!canEditSharedData) {
      return;
    }

    setEventDraft({
      ...createDefaultEventDraft(today),
      calendarDateKey: dateKey,
    });
    setEditingEventId(null);
    setEventModalOpen(true);
  };

  const openEditEventModal = (event: ManualCalendarEvent) => {
    if (!canEditSharedData) {
      return;
    }

    setEventDraft({
      calendarDateKey: event.calendarDateKey,
      company: event.company,
      market: event.market,
      memo: event.memo,
      symbol: event.symbol,
      time: event.time,
    });
    setEditingEventId(event.id);
    setEventModalOpen(true);
  };

  const closeModal = () => {
    setEditingDate(null);
    setModalText("");
  };

  const addSharedWatchlistItem = (item: Parameters<typeof addWatchlistItem>[0]) => {
    if (!canEditSharedData) {
      return;
    }

    addWatchlistItem(item);
    refreshActivityLog();
  };

  const removeSharedWatchlistItem = (symbol: string) => {
    if (!canDeleteSharedData) {
      return;
    }

    removeWatchlistItem(symbol);
    refreshActivityLog();
  };

  const saveCurrentNote = () => {
    if (!editingKey) {
      return;
    }

    if (!canEditSharedData) {
      return;
    }

    saveNote(editingKey, modalText);
    refreshActivityLog();
    closeModal();
  };

  const saveManualCalendarEvent = () => {
    if (!eventDraft.calendarDateKey || !eventDraft.company.trim() || !eventDraft.symbol.trim()) {
      return;
    }

    if (!canEditSharedData) {
      return;
    }

    const nextEvent = {
      ...eventDraft,
      company: eventDraft.company.trim(),
      memo: eventDraft.memo.trim(),
      symbol: eventDraft.symbol.trim(),
    };

    if (editingEventId) {
      updateManualEvent(editingEventId, nextEvent);
    } else {
      addManualEvent(nextEvent);
    }

    refreshActivityLog();
    setEditingEventId(null);
    setEventModalOpen(false);
  };

  const deleteCurrentNote = () => {
    if (!editingKey) {
      return;
    }

    if (!canDeleteSharedData) {
      return;
    }

    setConfirmDialog({
      confirmLabel: "삭제",
      description: `${editingKey} 메모를 삭제합니다. 삭제한 메모는 되돌릴 수 없습니다.`,
      onConfirm: () => {
        deleteNote(editingKey);
        refreshActivityLog();
        closeModal();
        setConfirmDialog(null);
      },
      title: "메모 삭제",
      tone: "danger",
    });
  };

  const deleteSharedManualEvent = (eventId: string) => {
    if (!canDeleteSharedData) {
      return;
    }

    const targetEvent = manualEvents.find((event) => event.id === eventId);

    setConfirmDialog({
      confirmLabel: "삭제",
      description: `${targetEvent?.company ?? "선택한"} 일정을 삭제합니다. 캘린더와 변경 이력에 바로 반영됩니다.`,
      onConfirm: () => {
        deleteManualEvent(eventId);
        refreshActivityLog();
        setConfirmDialog(null);
      },
      title: "일정 삭제",
      tone: "danger",
    });
  };

  const retryCalendarData = () => {
    refreshNotes();
    refreshManualEvents();
  };

  const retrySettingsData = () => {
    refreshSettings();
    refreshActivityLog();
  };

  const goPrevMonth = () => {
    if (currentMonth === 0) {
      setCurrentMonth(11);
      setCurrentYear((year) => year - 1);
      return;
    }

    setCurrentMonth((month) => month - 1);
  };

  const goNextMonth = () => {
    if (currentMonth === 11) {
      setCurrentMonth(0);
      setCurrentYear((year) => year + 1);
      return;
    }

    setCurrentMonth((month) => month + 1);
  };

  const goToday = () => {
    setCurrentYear(today.getFullYear());
    setCurrentMonth(today.getMonth());
  };

  const shellClassName = `${styles.appShell} ${settings.themeMode === "light" ? styles.themeLight : styles.themeDark}`;

  return (
    <>
      <div className={shellClassName}>
        <SidebarNav activeView={activeView} onChangeView={setActiveView} />

        <main className={styles.main}>
          <MarketTopBar
            indices={indices}
            lastUpdated={lastUpdated}
            marketColorMode={settings.marketColorMode}
            onOpenAlerts={() => setActiveView("alerts")}
            onOpenMarket={() => setActiveView("market")}
            onOpenSettings={() => setActiveView("settings")}
            onSignOut={onSignOut}
            refreshIntervalMs={refreshIntervalMs}
            session={session}
          />

          {activeView === "calendar" && (
            <CalendarView
              calendarCells={calendarCells}
              canDeleteSharedData={canDeleteSharedData}
              canEditSharedData={canEditSharedData}
              currentMonth={currentMonth}
              currentYear={currentYear}
              notes={notes}
              manualEvents={manualEvents}
              onChangeMonth={setCurrentMonth}
              onChangeYear={setCurrentYear}
              onDeleteManualEvent={deleteSharedManualEvent}
              onEditManualEvent={openEditEventModal}
              onChangeTimeZone={(timeZone) => updateSettings({ timeZone })}
              onRetryData={retryCalendarData}
              onOpenEventModal={openEventModal}
              onGoNextMonth={goNextMonth}
              onGoPrevMonth={goPrevMonth}
              onGoToday={goToday}
              onOpenDate={openModal}
              resourceState={calendarResourceState}
              today={today}
              timeZone={settings.timeZone}
              yearOptions={yearOptions}
            />
          )}

          {activeView === "watchlist" && (
            <WatchlistView
              canDeleteSharedData={canDeleteSharedData}
              canEditSharedData={canEditSharedData}
              defaultMarket={settings.defaultMarket}
              marketColorMode={settings.marketColorMode}
              onAddStock={addSharedWatchlistItem}
              lastUpdated={lastUpdated}
              onRemoveStock={removeSharedWatchlistItem}
              onRefresh={triggerRefresh}
              onRetryData={refreshWatchlist}
              refreshIntervalMs={refreshIntervalMs}
              resourceState={watchlistState}
              stocks={stockSnapshots}
            />
          )}

          {activeView === "heatmap" && <HeatmapView />}

          {activeView === "market" && (
            <MarketView
              indices={indices}
              lastUpdated={lastUpdated}
              marketColorMode={settings.marketColorMode}
              onRefresh={triggerRefresh}
              refreshIntervalMs={refreshIntervalMs}
            />
          )}

          {activeView === "report" && (
            <ReportView
              indices={indices}
              lastUpdated={lastUpdated}
              marketColorMode={settings.marketColorMode}
              onRefresh={triggerRefresh}
              settings={settings}
              stocks={stockSnapshots}
            />
          )}

          {activeView === "alerts" && (
            <AlertCenterView
              indices={indices}
              lastUpdated={lastUpdated}
              manualEvents={manualEvents}
              onOpenSettings={() => setActiveView("settings")}
              onRefresh={triggerRefresh}
              refreshIntervalMs={refreshIntervalMs}
              settings={settings}
              stocks={stockSnapshots}
            />
          )}

          {activeView === "settings" && (
            <SettingsView
              activityLog={activityLog}
              activityLogState={activityLogState}
              onRefresh={triggerRefresh}
              onRetryData={retrySettingsData}
              onSignOut={onSignOut}
              onUpdateSettings={updateSettings}
              resourceState={settingsState}
              session={session}
              settings={settings}
            />
          )}
        </main>
      </div>

      {editingDate && (
        <NoteModal
          canDelete={canDeleteSharedData}
          editingDate={editingDate}
          modalText={modalText}
          onChangeText={setModalText}
          onClose={closeModal}
          onDelete={deleteCurrentNote}
          onSave={saveCurrentNote}
        />
      )}

      {eventModalOpen && (
        <EventModal
          draft={eventDraft}
          mode={editingEventId ? "edit" : "add"}
          onChangeDraft={setEventDraft}
          onClose={() => {
            setEditingEventId(null);
            setEventModalOpen(false);
          }}
          onSave={saveManualCalendarEvent}
        />
      )}

      {confirmDialog && (
        <ConfirmDialog
          confirmLabel={confirmDialog.confirmLabel}
          description={confirmDialog.description}
          onClose={() => setConfirmDialog(null)}
          onConfirm={confirmDialog.onConfirm}
          title={confirmDialog.title}
          tone={confirmDialog.tone}
        />
      )}
    </>
  );
}
