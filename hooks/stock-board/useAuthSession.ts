"use client";

import { useEffect, useState } from "react";
import { stockBoardApi } from "@/lib/stock-board/api";
import type { AuthSession } from "@/types/stock-board";

type SignInInput = {
  email: string;
  password: string;
};

export function useAuthSession() {
  const [authError, setAuthError] = useState("");
  const [session, setSession] = useState<AuthSession | null>(() => stockBoardApi.auth.getSavedSession().data);

  const signIn = (input: SignInInput) => {
    try {
      const nextSession = stockBoardApi.auth.signIn(input).data;
      setSession(nextSession);
      setAuthError("");
    } catch (error) {
      setAuthError(error instanceof Error ? error.message : "로그인에 실패했습니다.");
    }
  };

  const signOut = () => {
    stockBoardApi.auth.clearSession();
    setSession(null);
    setAuthError("");
  };

  useEffect(() => {
    if (!session) {
      return undefined;
    }

    const delay = Math.max(session.expiresAt - Date.now(), 0);
    const timerId = window.setTimeout(() => {
      stockBoardApi.auth.clearSession();
      setSession(null);
      setAuthError("세션이 만료되었습니다. 다시 로그인해주세요.");
    }, delay);

    return () => window.clearTimeout(timerId);
  }, [session]);

  return {
    authError,
    session,
    signIn,
    signOut,
  };
}
