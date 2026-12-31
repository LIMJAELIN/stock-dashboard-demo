import { createSession, isSessionValid } from "@/lib/stock-board/auth";
import { STORAGE_AUTH_SESSION } from "@/lib/stock-board/constants";
import { readJsonStorage, removeJsonStorage, writeJsonStorage } from "@/lib/stock-board/storage";
import {
  addWorkspaceManualEvent,
  addWorkspaceWatchlistItem,
  deleteWorkspaceManualEvent,
  deleteWorkspaceNote,
  getWorkspaceActivityLog,
  getWorkspaceManualEvents,
  getWorkspaceNotes,
  getWorkspaceWatchlist,
  removeWorkspaceWatchlistItem,
  saveWorkspaceNote,
  updateWorkspaceManualEvent,
} from "@/lib/stock-board/workspace-data";
import { getUserSettings, saveUserSettings } from "@/lib/stock-board/user-preferences";
import type { AuthSession } from "@/types/stock-board";
import type { ApiResponse, StockBoardApiClient } from "./types";

function respond<T>(data: T): ApiResponse<T> {
  return {
    data,
    receivedAt: new Date().toISOString(),
    source: "mock",
  };
}

export const mockStockBoardApi: StockBoardApiClient = {
  auth: {
    clearSession: () => {
      removeJsonStorage(STORAGE_AUTH_SESSION);
      return respond(null);
    },
    getSavedSession: () => {
      const savedSession = readJsonStorage<AuthSession | null>(STORAGE_AUTH_SESSION, null);

      if (!isSessionValid(savedSession)) {
        removeJsonStorage(STORAGE_AUTH_SESSION);
        return respond(null);
      }

      return respond(savedSession);
    },
    signIn: (input) => {
      const session = createSession(input);
      writeJsonStorage(STORAGE_AUTH_SESSION, session);
      return respond(session);
    },
  },
  settings: {
    getUserSettings: (userId) => respond(getUserSettings(userId)),
    saveUserSettings: (userId, settings) => respond(saveUserSettings(userId, settings)),
  },
  workspace: {
    addManualEvent: (workspaceId, event, actor) =>
      respond(addWorkspaceManualEvent(workspaceId, event, actor)),
    addWatchlistItem: (workspaceId, item, actor) =>
      respond(addWorkspaceWatchlistItem(workspaceId, item, actor)),
    deleteManualEvent: (workspaceId, eventId, actor) =>
      respond(deleteWorkspaceManualEvent(workspaceId, eventId, actor)),
    deleteNote: (workspaceId, key, actor) => respond(deleteWorkspaceNote(workspaceId, key, actor)),
    getActivityLog: (workspaceId) => respond(getWorkspaceActivityLog(workspaceId)),
    getManualEvents: (workspaceId) => respond(getWorkspaceManualEvents(workspaceId)),
    getNotes: (workspaceId) => respond(getWorkspaceNotes(workspaceId)),
    getWatchlist: (workspaceId) => respond(getWorkspaceWatchlist(workspaceId)),
    removeWatchlistItem: (workspaceId, symbol, actor) =>
      respond(removeWorkspaceWatchlistItem(workspaceId, symbol, actor)),
    saveNote: (workspaceId, key, value, actor) =>
      respond(saveWorkspaceNote(workspaceId, key, value, actor)),
    updateManualEvent: (workspaceId, eventId, event, actor) =>
      respond(updateWorkspaceManualEvent(workspaceId, eventId, event, actor)),
  },
};
