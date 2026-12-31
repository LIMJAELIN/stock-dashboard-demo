"use client";

import { useState } from "react";
import { stockBoardApi } from "@/lib/stock-board/api";
import { createFailedResourceState, createSyncedResourceState } from "@/lib/stock-board/api/resource-state";
import type { ApiResourceState, AuthUser, NotesMap } from "@/types/stock-board";

type NotesResource = {
  data: NotesMap;
  state: ApiResourceState;
};

function loadNotes(workspaceId: string): NotesResource {
  const response = stockBoardApi.workspace.getNotes(workspaceId);

  return {
    data: response.data,
    state: createSyncedResourceState(response.receivedAt),
  };
}

export function useCalendarNotes(workspaceId: string, actor: AuthUser) {
  const [notesResource, setNotesResource] = useState<NotesResource>(() => loadNotes(workspaceId));

  const refreshNotes = () => {
    try {
      setNotesResource(loadNotes(workspaceId));
    } catch (error) {
      setNotesResource((resource) => ({
        ...resource,
        state: createFailedResourceState(error, "캘린더 메모를 다시 불러오지 못했습니다."),
      }));
    }
  };

  const saveNote = (key: string, value: string) => {
    try {
      const response = stockBoardApi.workspace.saveNote(workspaceId, key, value, actor);
      setNotesResource({
        data: response.data,
        state: createSyncedResourceState(response.receivedAt),
      });
    } catch (error) {
      setNotesResource((resource) => ({
        ...resource,
        state: createFailedResourceState(error, "캘린더 메모를 저장하지 못했습니다."),
      }));
    }
  };

  const deleteNote = (key: string) => {
    try {
      const response = stockBoardApi.workspace.deleteNote(workspaceId, key, actor);
      setNotesResource({
        data: response.data,
        state: createSyncedResourceState(response.receivedAt),
      });
    } catch (error) {
      setNotesResource((resource) => ({
        ...resource,
        state: createFailedResourceState(error, "캘린더 메모를 삭제하지 못했습니다."),
      }));
    }
  };

  return {
    deleteNote,
    notes: notesResource.data,
    notesState: notesResource.state,
    refreshNotes,
    saveNote,
  };
}
