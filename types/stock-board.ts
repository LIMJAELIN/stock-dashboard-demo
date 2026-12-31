export type View = "calendar" | "watchlist" | "heatmap" | "market" | "report" | "alerts" | "settings";

export type NotesMap = Record<string, string>;

export type StockMarket = "국장" | "미장";

export type DefaultMarket = "전체" | StockMarket;

export type WorkspaceRole = "admin" | "member" | "viewer";

export type AuthUser = {
  email: string;
  id: string;
  name: string;
  role: WorkspaceRole;
};

export type Workspace = {
  id: string;
  name: string;
};

export type ActivityAction =
  | "calendar.event.add"
  | "calendar.event.delete"
  | "calendar.event.update"
  | "calendar.note.delete"
  | "calendar.note.save"
  | "watchlist.add"
  | "watchlist.delete";

export type ActivityLogEntry = {
  action: ActivityAction;
  actorId: string;
  actorName: string;
  createdAt: string;
  description: string;
  id: string;
  target: string;
  workspaceId: string;
};

export type AuthSession = {
  accessToken: string;
  expiresAt: number;
  refreshTokenHint: string;
  user: AuthUser;
  workspace: Workspace;
};

export type CalendarCell = {
  day: number;
  month: number;
  year: number;
  dim: boolean;
};

export type EditingDate = {
  day: number;
  month: number;
  year: number;
};

export type ManualCalendarEvent = {
  calendarDateKey: string;
  company: string;
  id: string;
  market: StockMarket;
  memo: string;
  symbol: string;
  time: string;
};

export type ManualCalendarEventInput = Omit<ManualCalendarEvent, "id">;

export type WatchlistItem = {
  category: string;
  market: StockMarket;
  name?: string;
  symbol: string;
};

export type StockSnapshot = {
  category: string;
  market: StockMarket;
  symbol: string;
  name: string;
  price: string;
  change: string;
  flash?: "up" | "down";
  news: string;
  summary: string;
};

export type NewsItem = {
  title: string;
  source: string;
  time: string;
  summary: string;
};

export type IndexItem = {
  name: string;
  value: string;
  change: string;
  flash?: "up" | "down";
  up: boolean;
};

export type MacroItem = {
  basis: string;
  category: "금리" | "원자재" | "크립토" | "변동성" | "환율";
  change: string;
  label: string;
  note: string;
  status: "risk-on" | "risk-off" | "neutral";
  value: string;
};

export type EarningsTimeZone = "KST" | "NY" | "UTC";

export type ThemeMode = "dark" | "light";

export type MarketColorMode = "us" | "kr" | "auto";

export type DataStateTone = "empty" | "error" | "forbidden" | "loading";

export type ApiResourceState = {
  errorMessage: string;
  isLoading: boolean;
  lastSyncedAt: string | null;
};

export type UserSettings = {
  defaultMarket: DefaultMarket;
  discordChannel: string;
  marketColorMode: MarketColorMode;
  refreshIntervalMs: number;
  themeMode: ThemeMode;
  timeZone: EarningsTimeZone;
};

export type EarningsEvent = {
  calendarDateKey: string;
  company: string;
  date: string;
  market: StockMarket;
  symbol: string;
  timeByZone: Record<EarningsTimeZone, string>;
};
