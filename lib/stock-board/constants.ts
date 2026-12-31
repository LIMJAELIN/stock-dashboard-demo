import type { UserSettings, WatchlistItem, Workspace } from "@/types/stock-board";

export const STORAGE_AUTH_SESSION = "stockboard.demo.authSession.v1";
export const STORAGE_ACTIVITY_LOG = "stockboard.demo.activityLog.v1";
export const STORAGE_NOTES = "stockboard.demo.notes.v1";
export const STORAGE_WATCHLIST = "stockboard.demo.watchlist.v1";
export const STORAGE_MANUAL_EVENTS = "stockboard.demo.manualEvents.v1";
export const STORAGE_SETTINGS = "stockboard.demo.settings.v1";

export const DEFAULT_WORKSPACE: Workspace = {
  id: "demo-shared",
  name: "데모 주식방",
};

export const DEFAULT_WATCHLIST: WatchlistItem[] = [
  { category: "빅테크", market: "미장", name: "Apple Inc.", symbol: "AAPL" },
  { category: "반도체", market: "국장", name: "Samsung Electronics", symbol: "삼성전자" },
  { category: "전기차", market: "미장", name: "Tesla, Inc.", symbol: "TSLA" },
  { category: "AI·반도체", market: "미장", name: "NVIDIA Corp.", symbol: "NVDA" },
];
export const DAY_NAMES = ["일", "월", "화", "수", "목", "금", "토"];
export const WATCHLIST_CATEGORY_OPTIONS = [
  "AI·반도체",
  "빅테크",
  "반도체",
  "전기차",
  "인터넷",
  "플랫폼",
  "커머스",
  "직접 추가",
];

export const DATA_UPDATED_AT = {
  heatmapKr: "오늘 15:45",
  heatmapUs: "오늘 06:10",
  market: "오늘 08:30",
  news: "오늘 09:10",
  report: "오늘 09:20",
};

export const REFRESH_INTERVAL_OPTIONS = [
  { label: "15초", value: 15_000 },
  { label: "30초", value: 30_000 },
  { label: "1분", value: 60_000 },
];

export const DEFAULT_SETTINGS: UserSettings = {
  defaultMarket: "전체",
  discordChannel: "#market-briefing",
  marketColorMode: "auto",
  refreshIntervalMs: 15_000,
  themeMode: "dark",
  timeZone: "KST",
};
