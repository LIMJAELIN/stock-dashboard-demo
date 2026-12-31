import type { WorkspaceRole } from "@/types/stock-board";

type WorkspaceAction = "deleteSharedData" | "editSharedData" | "manageWorkspaceSettings";

const ROLE_LABELS: Record<WorkspaceRole, string> = {
  admin: "관리자",
  member: "멤버",
  viewer: "읽기 전용",
};

export function canUseWorkspaceAction(role: WorkspaceRole, action: WorkspaceAction) {
  if (role === "admin") {
    return true;
  }

  if (role === "member") {
    return action === "editSharedData";
  }

  return false;
}

export function formatWorkspaceRole(role: WorkspaceRole) {
  return ROLE_LABELS[role];
}
