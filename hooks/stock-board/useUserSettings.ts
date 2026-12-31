"use client";

import { useState } from "react";
import { stockBoardApi } from "@/lib/stock-board/api";
import { createFailedResourceState, createSyncedResourceState } from "@/lib/stock-board/api/resource-state";
import type { ApiResourceState, UserSettings } from "@/types/stock-board";

type SettingsResource = {
  data: UserSettings;
  state: ApiResourceState;
};

function loadSettings(userId: string): SettingsResource {
  const response = stockBoardApi.settings.getUserSettings(userId);

  return {
    data: response.data,
    state: createSyncedResourceState(response.receivedAt),
  };
}

export function useUserSettings(userId: string) {
  const [settingsResource, setSettingsResource] = useState<SettingsResource>(() => loadSettings(userId));

  const refreshSettings = () => {
    try {
      setSettingsResource(loadSettings(userId));
    } catch (error) {
      setSettingsResource((resource) => ({
        ...resource,
        state: createFailedResourceState(error, "개인 설정을 다시 불러오지 못했습니다."),
      }));
    }
  };

  const updateSettings = (nextSettings: Partial<UserSettings>) => {
    try {
      const response = stockBoardApi.settings.saveUserSettings(userId, {
        ...settingsResource.data,
        ...nextSettings,
      });
      setSettingsResource({
        data: response.data,
        state: createSyncedResourceState(response.receivedAt),
      });
    } catch (error) {
      setSettingsResource((resource) => ({
        ...resource,
        state: createFailedResourceState(error, "개인 설정을 저장하지 못했습니다."),
      }));
    }
  };

  return {
    refreshSettings,
    settings: settingsResource.data,
    settingsState: settingsResource.state,
    updateSettings,
  };
}
