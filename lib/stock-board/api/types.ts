import type {
  ActivityLogEntry,
  AuthSession,
  AuthUser,
  ManualCalendarEvent,
  ManualCalendarEventInput,
  NotesMap,
  UserSettings,
  WatchlistItem,
} from "@/types/stock-board";

export type SignInInput = {
  email: string;
  password: string;
};

export type ApiResponse<T> = {
  data: T;
  receivedAt: string;
  source: "mock";
};

export type StockBoardApiClient = {
  auth: {
    clearSession: () => ApiResponse<null>;
    getSavedSession: () => ApiResponse<AuthSession | null>;
    signIn: (input: SignInInput) => ApiResponse<AuthSession>;
  };
  settings: {
    getUserSettings: (userId: string) => ApiResponse<UserSettings>;
    saveUserSettings: (userId: string, settings: UserSettings) => ApiResponse<UserSettings>;
  };
  workspace: {
    addManualEvent: (
      workspaceId: string,
      event: ManualCalendarEventInput,
      actor: AuthUser,
    ) => ApiResponse<ManualCalendarEvent[]>;
    addWatchlistItem: (workspaceId: string, item: WatchlistItem, actor: AuthUser) => ApiResponse<WatchlistItem[]>;
    deleteManualEvent: (workspaceId: string, eventId: string, actor: AuthUser) => ApiResponse<ManualCalendarEvent[]>;
    deleteNote: (workspaceId: string, key: string, actor: AuthUser) => ApiResponse<NotesMap>;
    getActivityLog: (workspaceId: string) => ApiResponse<ActivityLogEntry[]>;
    getManualEvents: (workspaceId: string) => ApiResponse<ManualCalendarEvent[]>;
    getNotes: (workspaceId: string) => ApiResponse<NotesMap>;
    getWatchlist: (workspaceId: string) => ApiResponse<WatchlistItem[]>;
    removeWatchlistItem: (workspaceId: string, symbol: string, actor: AuthUser) => ApiResponse<WatchlistItem[]>;
    saveNote: (workspaceId: string, key: string, value: string, actor: AuthUser) => ApiResponse<NotesMap>;
    updateManualEvent: (
      workspaceId: string,
      eventId: string,
      event: ManualCalendarEventInput,
      actor: AuthUser,
    ) => ApiResponse<ManualCalendarEvent[]>;
  };
};
