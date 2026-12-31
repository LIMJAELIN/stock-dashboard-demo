"use client";

import { useEffect, useState } from "react";

export const PRICE_REFRESH_INTERVAL_MS = 15_000;

export function useAutoRefresh(refreshIntervalMs = PRICE_REFRESH_INTERVAL_MS) {
  const [lastUpdated, setLastUpdated] = useState(() => new Date());
  const [refreshSignal, setRefreshSignal] = useState(0);

  const triggerRefresh = () => {
    setRefreshSignal((current) => current + 1);
    setLastUpdated(new Date());
  };

  useEffect(() => {
    const timerId = window.setInterval(() => {
      setRefreshSignal((current) => current + 1);
      setLastUpdated(new Date());
    }, refreshIntervalMs);

    return () => window.clearInterval(timerId);
  }, [refreshIntervalMs]);

  return {
    lastUpdated,
    refreshIntervalMs,
    refreshSignal,
    triggerRefresh,
  };
}
