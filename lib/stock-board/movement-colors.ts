import type { MarketColorMode, StockMarket } from "@/types/stock-board";

export type MovementTone = "krDown" | "krUp" | "usDown" | "usUp";

export function inferIndexMarket(indexName: string): StockMarket | null {
  if (indexName === "KOSPI" || indexName === "KOSDAQ") {
    return "국장";
  }

  if (indexName === "S&P 500" || indexName === "NASDAQ") {
    return "미장";
  }

  return null;
}

export function resolveMovementTone(
  isRising: boolean,
  market: StockMarket | null,
  colorMode: MarketColorMode,
): MovementTone {
  const resolvedMode = colorMode === "auto" ? (market === "국장" ? "kr" : "us") : colorMode;

  if (resolvedMode === "kr") {
    return isRising ? "krUp" : "krDown";
  }

  return isRising ? "usUp" : "usDown";
}
