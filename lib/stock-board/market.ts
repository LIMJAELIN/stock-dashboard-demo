import type { IndexItem, StockSnapshot, WatchlistItem } from "@/types/stock-board";
import { NEWS_TEMPLATES, STOCK_PROFILE_MAP } from "./seed-data";

function seededRandom(seed: string) {
  let hash = 2166136261;

  for (let index = 0; index < seed.length; index += 1) {
    hash ^= seed.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }

  return () => {
    hash += 0x6d2b79f5;
    let t = hash;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function generateStockSnapshot(item: WatchlistItem, seed: string): StockSnapshot {
  const rng = seededRandom(`${item.symbol}-${seed}`);
  const change = rng() * 8 - 4;
  const price = rng() * 800 + 20;
  const news = NEWS_TEMPLATES[Math.floor(rng() * NEWS_TEMPLATES.length)].replace("{name}", item.symbol);
  const profile = STOCK_PROFILE_MAP[item.symbol] ?? {
    category: "직접 추가",
    market: "미장" as const,
    name: "등록된 종목명 없음",
  };

  return {
    category: item.category || profile.category,
    symbol: item.symbol,
    market: item.market || profile.market,
    name: item.name || profile.name,
    price: price.toFixed(2),
    change: change.toFixed(2),
    news,
    summary: "실시간 가격과 관련 뉴스 흐름을 함께 확인합니다.",
  };
}

export function markStockFlashes(previousStocks: StockSnapshot[], nextStocks: StockSnapshot[]): StockSnapshot[] {
  return nextStocks.map((stock) => {
    const previousStock = previousStocks.find((item) => item.symbol === stock.symbol);

    if (!previousStock) {
      return stock;
    }

    const previousPrice = Number(previousStock.price);
    const nextPrice = Number(stock.price);

    const flash: StockSnapshot["flash"] =
      nextPrice > previousPrice ? "up" : nextPrice < previousPrice ? "down" : undefined;

    return {
      ...stock,
      flash,
    };
  });
}

export function markIndexFlashes(previousIndices: IndexItem[], nextIndices: IndexItem[]): IndexItem[] {
  return nextIndices.map((index) => {
    const previousIndex = previousIndices.find((item) => item.name === index.name);

    if (!previousIndex) {
      return index;
    }

    const previousValue = Number(previousIndex.value.replaceAll(",", ""));
    const nextValue = Number(index.value.replaceAll(",", ""));

    const flash: IndexItem["flash"] =
      nextValue > previousValue ? "up" : nextValue < previousValue ? "down" : undefined;

    return {
      ...index,
      flash,
    };
  });
}

export function randomizeIndices(indices: IndexItem[], seed = String(Date.now())) {
  return indices.map((index) => {
    const rng = seededRandom(`${index.name}-${seed}`);
    const base = Number(index.value.replaceAll(",", ""));
    const delta = (rng() * 2 - 1) * (base * 0.005);
    const nextValue = base + delta;
    const change = (delta / base) * 100;

    return {
      ...index,
      value: nextValue.toLocaleString(undefined, { maximumFractionDigits: 2 }),
      change: `${change >= 0 ? "+" : ""}${change.toFixed(2)}%`,
      up: change >= 0,
    };
  });
}
