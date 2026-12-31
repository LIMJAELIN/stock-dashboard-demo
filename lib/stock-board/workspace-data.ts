import {
  DEFAULT_WATCHLIST,
  STORAGE_ACTIVITY_LOG,
  STORAGE_MANUAL_EVENTS,
  STORAGE_NOTES,
  STORAGE_WATCHLIST,
} from "@/lib/stock-board/constants";
import { STOCK_PROFILE_MAP } from "@/lib/stock-board/seed-data";
import { readJsonStorage, workspaceStorageKey, writeJsonStorage } from "@/lib/stock-board/storage";
import type {
  ActivityAction,
  ActivityLogEntry,
  AuthUser,
  ManualCalendarEvent,
  ManualCalendarEventInput,
  NotesMap,
  WatchlistItem,
} from "@/types/stock-board";

type StoredWatchlistItem = string | Partial<WatchlistItem> | null;

function createId(prefix: string) {
  return `${prefix}-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function normalizeSymbol(symbol: string) {
  const trimmedSymbol = symbol.trim();
  return /^[a-z.]+$/i.test(trimmedSymbol) ? trimmedSymbol.toUpperCase() : trimmedSymbol;
}

function normalizeWatchlistItem(item: StoredWatchlistItem): WatchlistItem | null {
  if (!item) {
    return null;
  }

  const rawSymbol = typeof item === "string" ? item : item.symbol;

  if (!rawSymbol) {
    return null;
  }

  const symbol = normalizeSymbol(rawSymbol);
  const profile = STOCK_PROFILE_MAP[symbol];

  return {
    category: item && typeof item !== "string" && item.category ? item.category : (profile?.category ?? "직접 추가"),
    market: item && typeof item !== "string" && item.market ? item.market : (profile?.market ?? "미장"),
    name: item && typeof item !== "string" && item.name ? item.name : profile?.name,
    symbol,
  };
}

function normalizeWatchlist(items: StoredWatchlistItem[]) {
  return items.reduce<WatchlistItem[]>((result, item) => {
    const normalizedItem = normalizeWatchlistItem(item);

    if (normalizedItem && !result.some((stock) => stock.symbol === normalizedItem.symbol)) {
      result.push(normalizedItem);
    }

    return result;
  }, []);
}

function normalizeEvent(event: Partial<ManualCalendarEvent>): ManualCalendarEvent | null {
  if (!event.calendarDateKey || !event.symbol || !event.company || !event.market) {
    return null;
  }

  return {
    calendarDateKey: event.calendarDateKey,
    company: event.company,
    id: event.id ?? createId("manual"),
    market: event.market,
    memo: event.memo ?? "",
    symbol: event.symbol,
    time: event.time ?? "",
  };
}

function activityStorageKey(workspaceId: string) {
  return workspaceStorageKey(STORAGE_ACTIVITY_LOG, workspaceId);
}

function watchlistStorageKey(workspaceId: string) {
  return workspaceStorageKey(STORAGE_WATCHLIST, workspaceId);
}

function manualEventsStorageKey(workspaceId: string) {
  return workspaceStorageKey(STORAGE_MANUAL_EVENTS, workspaceId);
}

function notesStorageKey(workspaceId: string) {
  return workspaceStorageKey(STORAGE_NOTES, workspaceId);
}

function appendActivity(
  workspaceId: string,
  actor: AuthUser,
  activity: {
    action: ActivityAction;
    description: string;
    target: string;
  },
) {
  const storageKey = activityStorageKey(workspaceId);
  const nextActivity: ActivityLogEntry = {
    ...activity,
    actorId: actor.id,
    actorName: actor.name,
    createdAt: new Date().toISOString(),
    id: createId("activity"),
    workspaceId,
  };
  const nextLog = [nextActivity, ...getWorkspaceActivityLog(workspaceId)].slice(0, 80);
  writeJsonStorage(storageKey, nextLog);
  return nextLog;
}

export function getWorkspaceActivityLog(workspaceId: string) {
  return readJsonStorage<ActivityLogEntry[]>(activityStorageKey(workspaceId), []);
}

export function getWorkspaceWatchlist(workspaceId: string) {
  return normalizeWatchlist(readJsonStorage<StoredWatchlistItem[]>(watchlistStorageKey(workspaceId), DEFAULT_WATCHLIST));
}

export function addWorkspaceWatchlistItem(workspaceId: string, item: WatchlistItem, actor: AuthUser) {
  const normalizedItem = normalizeWatchlistItem(item);
  const watchlist = getWorkspaceWatchlist(workspaceId);

  if (!normalizedItem || watchlist.some((stock) => stock.symbol === normalizedItem.symbol)) {
    return watchlist;
  }

  const nextWatchlist = [...watchlist, normalizedItem];
  writeJsonStorage(watchlistStorageKey(workspaceId), nextWatchlist);
  appendActivity(workspaceId, actor, {
    action: "watchlist.add",
    description: `${normalizedItem.symbol} 관심종목 추가`,
    target: normalizedItem.symbol,
  });
  return nextWatchlist;
}

export function removeWorkspaceWatchlistItem(workspaceId: string, symbol: string, actor: AuthUser) {
  const watchlist = getWorkspaceWatchlist(workspaceId);
  const nextWatchlist = watchlist.filter((item) => item.symbol !== symbol);
  writeJsonStorage(watchlistStorageKey(workspaceId), nextWatchlist);
  appendActivity(workspaceId, actor, {
    action: "watchlist.delete",
    description: `${symbol} 관심종목 삭제`,
    target: symbol,
  });
  return nextWatchlist;
}

export function getWorkspaceManualEvents(workspaceId: string) {
  return readJsonStorage<Partial<ManualCalendarEvent>[]>(manualEventsStorageKey(workspaceId), [])
    .map(normalizeEvent)
    .filter((event): event is ManualCalendarEvent => Boolean(event));
}

export function addWorkspaceManualEvent(workspaceId: string, event: ManualCalendarEventInput, actor: AuthUser) {
  const normalizedEvent = normalizeEvent({
    ...event,
    id: createId("manual"),
  });
  const manualEvents = getWorkspaceManualEvents(workspaceId);

  if (!normalizedEvent) {
    return manualEvents;
  }

  const nextEvents = [...manualEvents, normalizedEvent].sort((a, b) =>
    `${a.calendarDateKey}-${a.time}`.localeCompare(`${b.calendarDateKey}-${b.time}`),
  );
  writeJsonStorage(manualEventsStorageKey(workspaceId), nextEvents);
  appendActivity(workspaceId, actor, {
    action: "calendar.event.add",
    description: `${normalizedEvent.company} 일정 추가`,
    target: normalizedEvent.company,
  });
  return nextEvents;
}

export function updateWorkspaceManualEvent(
  workspaceId: string,
  eventId: string,
  event: ManualCalendarEventInput,
  actor: AuthUser,
) {
  const manualEvents = getWorkspaceManualEvents(workspaceId);
  const normalizedEvent = normalizeEvent({
    ...event,
    id: eventId,
  });

  if (!normalizedEvent) {
    return manualEvents;
  }

  const nextEvents = manualEvents
    .map((manualEvent) => (manualEvent.id === eventId ? normalizedEvent : manualEvent))
    .sort((a, b) => `${a.calendarDateKey}-${a.time}`.localeCompare(`${b.calendarDateKey}-${b.time}`));

  writeJsonStorage(manualEventsStorageKey(workspaceId), nextEvents);
  appendActivity(workspaceId, actor, {
    action: "calendar.event.update",
    description: `${normalizedEvent.company} 일정 수정`,
    target: normalizedEvent.company,
  });
  return nextEvents;
}

export function deleteWorkspaceManualEvent(workspaceId: string, eventId: string, actor: AuthUser) {
  const manualEvents = getWorkspaceManualEvents(workspaceId);
  const deletedEvent = manualEvents.find((event) => event.id === eventId);
  const nextEvents = manualEvents.filter((event) => event.id !== eventId);
  writeJsonStorage(manualEventsStorageKey(workspaceId), nextEvents);

  if (deletedEvent) {
    appendActivity(workspaceId, actor, {
      action: "calendar.event.delete",
      description: `${deletedEvent.company} 일정 삭제`,
      target: deletedEvent.company,
    });
  }

  return nextEvents;
}

export function getWorkspaceNotes(workspaceId: string) {
  return readJsonStorage<NotesMap>(notesStorageKey(workspaceId), {});
}

export function saveWorkspaceNote(workspaceId: string, key: string, value: string, actor: AuthUser) {
  const nextNotes = { ...getWorkspaceNotes(workspaceId) };
  const trimmedValue = value.trim();

  if (trimmedValue) {
    nextNotes[key] = trimmedValue;
    appendActivity(workspaceId, actor, {
      action: "calendar.note.save",
      description: `${key} 메모 저장`,
      target: key,
    });
  } else {
    delete nextNotes[key];
    appendActivity(workspaceId, actor, {
      action: "calendar.note.delete",
      description: `${key} 메모 삭제`,
      target: key,
    });
  }

  writeJsonStorage(notesStorageKey(workspaceId), nextNotes);
  return nextNotes;
}

export function deleteWorkspaceNote(workspaceId: string, key: string, actor: AuthUser) {
  const nextNotes = { ...getWorkspaceNotes(workspaceId) };
  delete nextNotes[key];
  writeJsonStorage(notesStorageKey(workspaceId), nextNotes);
  appendActivity(workspaceId, actor, {
    action: "calendar.note.delete",
    description: `${key} 메모 삭제`,
    target: key,
  });
  return nextNotes;
}
