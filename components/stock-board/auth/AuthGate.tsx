"use client";

import { useAuthSession } from "@/hooks/stock-board/useAuthSession";
import { hasWorkspaceAccess } from "@/lib/stock-board/auth";
import { AccessDeniedView } from "./AccessDeniedView";
import { LoginView } from "./LoginView";
import StockBoardShell from "../shell/StockBoardShell";

export function AuthGate() {
  const { authError, session, signIn, signOut } = useAuthSession();

  if (!session) {
    return <LoginView error={authError} onSignIn={signIn} />;
  }

  if (!hasWorkspaceAccess(session)) {
    return <AccessDeniedView onSignOut={signOut} session={session} />;
  }

  return <StockBoardShell key={session.user.id} onSignOut={signOut} session={session} />;
}
