import { DEFAULT_SETTINGS, STORAGE_SETTINGS } from "@/lib/stock-board/constants";
import { readJsonStorage, userStorageKey, writeJsonStorage } from "@/lib/stock-board/storage";
import type { UserSettings } from "@/types/stock-board";

function normalizeSettings(settings: Partial<UserSettings>): UserSettings {
  return {
    ...DEFAULT_SETTINGS,
    ...settings,
  };
}

function settingsStorageKey(userId: string) {
  return userStorageKey(STORAGE_SETTINGS, userId);
}

export function getUserSettings(userId: string) {
  return normalizeSettings(readJsonStorage<Partial<UserSettings>>(settingsStorageKey(userId), DEFAULT_SETTINGS));
}

export function saveUserSettings(userId: string, settings: Partial<UserSettings>) {
  const nextSettings = normalizeSettings(settings);
  writeJsonStorage(settingsStorageKey(userId), nextSettings);
  return nextSettings;
}
