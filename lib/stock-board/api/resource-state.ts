import type { ApiResourceState } from "@/types/stock-board";

export function createSyncedResourceState(receivedAt: string): ApiResourceState {
  return {
    errorMessage: "",
    isLoading: false,
    lastSyncedAt: receivedAt,
  };
}

export function createFailedResourceState(error: unknown, fallbackMessage: string): ApiResourceState {
  return {
    errorMessage: error instanceof Error ? error.message : fallbackMessage,
    isLoading: false,
    lastSyncedAt: null,
  };
}
