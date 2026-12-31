"use client";

import { useMemo } from "react";
import { INITIAL_INDICES } from "@/lib/stock-board/seed-data";
import { markIndexFlashes, randomizeIndices } from "@/lib/stock-board/market";

export function useReport(refreshSignal = 0) {
  const indices = useMemo(() => {
    const nextIndices = randomizeIndices(INITIAL_INDICES, `indices-${refreshSignal}`);
    const previousIndices =
      refreshSignal === 0 ? [] : randomizeIndices(INITIAL_INDICES, `indices-${refreshSignal - 1}`);

    return markIndexFlashes(previousIndices, nextIndices);
  }, [refreshSignal]);

  return { indices };
}
