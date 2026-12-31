"use client";

import { useState } from "react";
import { stockBoardApi } from "@/lib/stock-board/api";
import { createFailedResourceState, createSyncedResourceState } from "@/lib/stock-board/api/resource-state";
import type { ActivityLogEntry, ApiResourceState } from "@/types/stock-board";

type ActivityLogResource = {
  data: ActivityLogEntry[];
  state: ApiResourceState;
};

function loadActivityLog(workspaceId: string): ActivityLogResource {
  const response = stockBoardApi.workspace.getActivityLog(workspaceId);

  return {
    data: response.data,
    state: createSyncedResourceState(response.receivedAt),
  };
}

export function useActivityLog(workspaceId: string) {
  const [activityLogResource, setActivityLogResource] = useState<ActivityLogResource>(() =>
    loadActivityLog(workspaceId),
  );

  const refreshActivityLog = () => {
    try {
      setActivityLogResource(loadActivityLog(workspaceId));
    } catch (error) {
      setActivityLogResource((resource) => ({
        ...resource,
        state: createFailedResourceState(error, "변경 이력을 다시 불러오지 못했습니다."),
      }));
    }
  };

  return {
    activityLog: activityLogResource.data,
    activityLogState: activityLogResource.state,
    refreshActivityLog,
  };
}
