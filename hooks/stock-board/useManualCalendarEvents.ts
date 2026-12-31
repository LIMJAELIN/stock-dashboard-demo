"use client";

import { useState } from "react";
import { stockBoardApi } from "@/lib/stock-board/api";
import { createFailedResourceState, createSyncedResourceState } from "@/lib/stock-board/api/resource-state";
import type { ApiResourceState, AuthUser, ManualCalendarEvent, ManualCalendarEventInput } from "@/types/stock-board";

type ManualEventsResource = {
  data: ManualCalendarEvent[];
  state: ApiResourceState;
};

function loadManualEvents(workspaceId: string): ManualEventsResource {
  const response = stockBoardApi.workspace.getManualEvents(workspaceId);

  return {
    data: response.data,
    state: createSyncedResourceState(response.receivedAt),
  };
}

export function useManualCalendarEvents(workspaceId: string, actor: AuthUser) {
  const [manualEventsResource, setManualEventsResource] = useState<ManualEventsResource>(() =>
    loadManualEvents(workspaceId),
  );

  const refreshManualEvents = () => {
    try {
      setManualEventsResource(loadManualEvents(workspaceId));
    } catch (error) {
      setManualEventsResource((resource) => ({
        ...resource,
        state: createFailedResourceState(error, "수동 일정을 다시 불러오지 못했습니다."),
      }));
    }
  };

  const addManualEvent = (event: ManualCalendarEventInput) => {
    try {
      const response = stockBoardApi.workspace.addManualEvent(workspaceId, event, actor);
      setManualEventsResource({
        data: response.data,
        state: createSyncedResourceState(response.receivedAt),
      });
    } catch (error) {
      setManualEventsResource((resource) => ({
        ...resource,
        state: createFailedResourceState(error, "수동 일정을 저장하지 못했습니다."),
      }));
    }
  };

  const deleteManualEvent = (eventId: string) => {
    try {
      const response = stockBoardApi.workspace.deleteManualEvent(workspaceId, eventId, actor);
      setManualEventsResource({
        data: response.data,
        state: createSyncedResourceState(response.receivedAt),
      });
    } catch (error) {
      setManualEventsResource((resource) => ({
        ...resource,
        state: createFailedResourceState(error, "수동 일정을 삭제하지 못했습니다."),
      }));
    }
  };

  const updateManualEvent = (eventId: string, event: ManualCalendarEventInput) => {
    try {
      const response = stockBoardApi.workspace.updateManualEvent(workspaceId, eventId, event, actor);
      setManualEventsResource({
        data: response.data,
        state: createSyncedResourceState(response.receivedAt),
      });
    } catch (error) {
      setManualEventsResource((resource) => ({
        ...resource,
        state: createFailedResourceState(error, "수동 일정을 수정하지 못했습니다."),
      }));
    }
  };

  return {
    addManualEvent,
    deleteManualEvent,
    manualEvents: manualEventsResource.data,
    manualEventsState: manualEventsResource.state,
    refreshManualEvents,
    updateManualEvent,
  };
}
