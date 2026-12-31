"use client";

import { useState } from "react";
import { stockBoardApi } from "@/lib/stock-board/api";
import { createFailedResourceState, createSyncedResourceState } from "@/lib/stock-board/api/resource-state";
import type { ApiResourceState, AuthUser, WatchlistItem } from "@/types/stock-board";

type WatchlistResource = {
  data: WatchlistItem[];
  state: ApiResourceState;
};

function loadWatchlist(workspaceId: string): WatchlistResource {
  const response = stockBoardApi.workspace.getWatchlist(workspaceId);

  return {
    data: response.data,
    state: createSyncedResourceState(response.receivedAt),
  };
}

export function useWatchlist(workspaceId: string, actor: AuthUser) {
  const [watchlistResource, setWatchlistResource] = useState<WatchlistResource>(() => loadWatchlist(workspaceId));

  const refreshWatchlist = () => {
    try {
      setWatchlistResource(loadWatchlist(workspaceId));
    } catch (error) {
      setWatchlistResource((resource) => ({
        ...resource,
        state: createFailedResourceState(error, "관심종목을 다시 불러오지 못했습니다."),
      }));
    }
  };

  const addWatchlistItem = (item: WatchlistItem) => {
    try {
      const response = stockBoardApi.workspace.addWatchlistItem(workspaceId, item, actor);
      setWatchlistResource({
        data: response.data,
        state: createSyncedResourceState(response.receivedAt),
      });
    } catch (error) {
      setWatchlistResource((resource) => ({
        ...resource,
        state: createFailedResourceState(error, "관심종목을 추가하지 못했습니다."),
      }));
    }
  };

  const removeWatchlistItem = (symbol: string) => {
    try {
      const response = stockBoardApi.workspace.removeWatchlistItem(workspaceId, symbol, actor);
      setWatchlistResource({
        data: response.data,
        state: createSyncedResourceState(response.receivedAt),
      });
    } catch (error) {
      setWatchlistResource((resource) => ({
        ...resource,
        state: createFailedResourceState(error, "관심종목을 삭제하지 못했습니다."),
      }));
    }
  };

  return {
    addWatchlistItem,
    removeWatchlistItem,
    refreshWatchlist,
    watchlist: watchlistResource.data,
    watchlistState: watchlistResource.state,
  };
}
