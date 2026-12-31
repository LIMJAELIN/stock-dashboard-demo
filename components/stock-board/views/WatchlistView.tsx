"use client";

import { ChevronDown, Plus, X } from "lucide-react";
import { useEffect, useState } from "react";
import { WATCHLIST_CATEGORY_OPTIONS } from "@/lib/stock-board/constants";
import { resolveMovementTone, type MovementTone } from "@/lib/stock-board/movement-colors";
import { STOCK_PROFILE_MAP } from "@/lib/stock-board/seed-data";
import type { ApiResourceState, MarketColorMode, StockMarket, StockSnapshot, WatchlistItem } from "@/types/stock-board";
import styles from "../stock-board.module.css";
import { ActionButton } from "../ui/ActionButton";
import { Badge } from "../ui/Badge";
import { ConfirmDialog } from "../ui/ConfirmDialog";
import { CustomSelect } from "../ui/CustomSelect";
import { DataState } from "../ui/DataState";
import { MetricCard } from "../ui/MetricCard";
import { StatusStrip } from "../ui/StatusStrip";

const BASE_FILTERS = ["전체", "미장", "국장"];
const SORT_OPTIONS = ["카테고리순", "등락률순", "이름순"] as const;
type WatchlistSort = (typeof SORT_OPTIONS)[number];
type WatchlistNotice = {
  message: string;
  tone: "Error" | "Info" | "Success";
  undoItem?: WatchlistItem;
};

const MOVEMENT_CLASS_BY_TONE: Record<MovementTone, string> = {
  krDown: styles.movementKrDown,
  krUp: styles.movementKrUp,
  usDown: styles.movementUsDown,
  usUp: styles.movementUsUp,
};

const FLASH_CLASS_BY_TONE: Record<MovementTone, string> = {
  krDown: styles.flashKrDown,
  krUp: styles.flashKrUp,
  usDown: styles.flashUsDown,
  usUp: styles.flashUsUp,
};

type WatchlistViewProps = {
  canDeleteSharedData: boolean;
  canEditSharedData: boolean;
  defaultMarket: "전체" | StockMarket;
  lastUpdated: Date;
  marketColorMode: MarketColorMode;
  onAddStock: (item: WatchlistItem) => void;
  onRemoveStock: (symbol: string) => void;
  onRefresh: () => void;
  onRetryData: () => void;
  refreshIntervalMs: number;
  resourceState: ApiResourceState;
  stocks: StockSnapshot[];
};

function formatUpdatedTime(date: Date) {
  return date.toLocaleTimeString("ko-KR", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
}

function normalizeStockSymbol(value: string) {
  const trimmedValue = value.trim();
  return /^[a-z.]+$/i.test(trimmedValue) ? trimmedValue.toUpperCase() : trimmedValue;
}

function resolveMovementClassName(isRising: boolean, market: StockMarket | null, colorMode: MarketColorMode) {
  return MOVEMENT_CLASS_BY_TONE[resolveMovementTone(isRising, market, colorMode)];
}

export function WatchlistView({
  canDeleteSharedData,
  canEditSharedData,
  defaultMarket,
  lastUpdated,
  marketColorMode,
  onAddStock,
  onRefresh,
  onRetryData,
  onRemoveStock,
  resourceState,
  refreshIntervalMs,
  stocks,
}: WatchlistViewProps) {
  const [activeFilter, setActiveFilter] = useState<string>(defaultMarket);
  const [categoryValue, setCategoryValue] = useState("직접 추가");
  const [addPanelOpen, setAddPanelOpen] = useState(false);
  const [collapsedGroups, setCollapsedGroups] = useState<string[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [marketValue, setMarketValue] = useState<StockMarket>("미장");
  const [notice, setNotice] = useState<WatchlistNotice | null>(null);
  const [pendingRemoval, setPendingRemoval] = useState<StockSnapshot | null>(null);
  const [sortMode, setSortMode] = useState<WatchlistSort>("카테고리순");
  const normalizedInput = normalizeStockSymbol(inputValue);
  const categoryFilters = Array.from(new Set(stocks.map((stock) => stock.category)));
  const filterOptions = [...BASE_FILTERS, ...categoryFilters.filter((category) => !BASE_FILTERS.includes(category))];
  const duplicateStock = Boolean(normalizedInput) && stocks.some((stock) => stock.symbol === normalizedInput);
  const canAddStock = Boolean(normalizedInput) && !duplicateStock;
  const visibleStocks = stocks.filter(
    (stock) => activeFilter === "전체" || stock.market === activeFilter || stock.category === activeFilter,
  );
  const sortedStocks = [...visibleStocks].sort((a, b) => {
    if (sortMode === "등락률순") {
      return Number(b.change) - Number(a.change);
    }

    if (sortMode === "이름순") {
      return a.symbol.localeCompare(b.symbol);
    }

    return a.category.localeCompare(b.category) || a.symbol.localeCompare(b.symbol);
  });
  const stockGroups = Array.from(
    sortedStocks
      .reduce<Map<string, StockSnapshot[]>>((groups, stock) => {
        const groupKey = sortMode === "등락률순" ? "등락률순" : stock.category;
        const group = groups.get(groupKey) ?? [];
        group.push(stock);
        groups.set(groupKey, group);
        return groups;
      }, new Map())
      .entries(),
  );
  const allGroupsCollapsed =
    stockGroups.length > 0 && stockGroups.every(([category]) => collapsedGroups.includes(category));
  const risingCount = stocks.filter((stock) => Number(stock.change) >= 0).length;
  const fallingCount = stocks.length - risingCount;
  const topMover = [...stocks].sort((a, b) => Math.abs(Number(b.change)) - Math.abs(Number(a.change)))[0];
  const topMoverChange = topMover ? Number(topMover.change) : null;
  const aggregateUpClassName = resolveMovementClassName(true, null, marketColorMode);
  const aggregateDownClassName = resolveMovementClassName(false, null, marketColorMode);
  const topMoverClassName =
    topMover && topMoverChange !== null
      ? resolveMovementClassName(topMoverChange >= 0, topMover.market, marketColorMode)
      : "";

  useEffect(() => {
    if (!notice) {
      return undefined;
    }

    const timer = window.setTimeout(() => setNotice(null), notice.undoItem ? 7000 : 3600);
    return () => window.clearTimeout(timer);
  }, [notice]);

  const updateInputValue = (value: string) => {
    setInputValue(value);

    const normalizedSymbol = normalizeStockSymbol(value);
    const profile = STOCK_PROFILE_MAP[normalizedSymbol];

    if (profile) {
      setMarketValue(profile.market);
      setCategoryValue(profile.category);
    }
  };

  const addStock = () => {
    if (!canEditSharedData) {
      setNotice({ message: "관심종목 추가는 멤버 이상만 할 수 있습니다.", tone: "Error" });
      return;
    }

    if (!normalizedInput) {
      setNotice({ message: "종목명을 입력해야 추가할 수 있습니다.", tone: "Error" });
      return;
    }

    if (duplicateStock) {
      setNotice({ message: `${normalizedInput}은 이미 관심종목에 있습니다.`, tone: "Error" });
      return;
    }

    onAddStock({
      category: categoryValue,
      market: marketValue,
      symbol: normalizedInput,
    });
    setNotice({ message: `${normalizedInput} 관심종목을 추가했습니다.`, tone: "Success" });
    setInputValue("");
    setAddPanelOpen(false);
  };

  const removeStock = (stock: StockSnapshot) => {
    if (!canDeleteSharedData) {
      setNotice({ message: "관심종목 삭제는 관리자만 할 수 있습니다.", tone: "Error" });
      return;
    }

    const undoItem: WatchlistItem = {
      category: stock.category,
      market: stock.market,
      name: stock.name,
      symbol: stock.symbol,
    };

    onRemoveStock(stock.symbol);
    setNotice({ message: `${stock.symbol} 관심종목을 삭제했습니다.`, tone: "Info", undoItem });
  };

  const undoRemove = (item: WatchlistItem) => {
    onAddStock(item);
    setNotice({ message: `${item.symbol} 관심종목을 되돌렸습니다.`, tone: "Success" });
  };

  const toggleGroup = (category: string) => {
    setCollapsedGroups((groups) =>
      groups.includes(category) ? groups.filter((group) => group !== category) : [...groups, category],
    );
  };

  const toggleAllGroups = () => {
    setCollapsedGroups(allGroupsCollapsed ? [] : stockGroups.map(([category]) => category));
  };

  return (
    <section className={styles.view}>
      <div className={styles.viewHeader}>
        <div>
          <h1>관심종목</h1>
          <div className={styles.viewDescription}>
            종목을 추가하고 하루 등락률과 관련 뉴스를 카드형으로 확인합니다.
          </div>
        </div>
        <ActionButton onClick={onRefresh}>
          즉시 갱신
        </ActionButton>
      </div>

      <div className={styles.panel}>
        <StatusStrip
          description={`최근 갱신 ${formatUpdatedTime(lastUpdated)}`}
          label={resourceState.errorMessage ? "확인 필요" : "정상"}
          value={`${Math.round(refreshIntervalMs / 1000)}초 자동 갱신`}
        />

        {resourceState.errorMessage && (
          <DataState
            action={{ label: "다시 시도", onClick: onRetryData }}
            description={resourceState.errorMessage}
            title="관심종목 데이터를 불러오지 못했습니다"
            tone="error"
          />
        )}

        <div className={styles.watchlistTopRow}>
          <div className={styles.watchlistSummaryGrid}>
            <MetricCard
              description={
                <>
                  <span className={aggregateUpClassName}>상승 {risingCount}</span>
                  <span>·</span>
                  <span className={aggregateDownClassName}>하락 {fallingCount}</span>
                </>
              }
              descriptionClassName={styles.watchlistMovementLine}
              label="등록 종목"
              value={stocks.length}
            />
            <MetricCard
              description={
                topMover && topMoverChange !== null
                  ? `${topMoverChange >= 0 ? "▲ +" : "▼ -"}${Math.abs(topMoverChange).toFixed(2)}%`
                  : "대기"
              }
              descriptionClassName={topMoverClassName}
              label="최대 변동"
              value={topMover ? topMover.symbol : "-"}
            />
            <MetricCard description="필요한 카테고리만 펼쳐 보기" label="보기 방식" value="그룹 접기" />
          </div>
          <ActionButton
            aria-expanded={addPanelOpen}
            className={styles.watchlistAddToggle}
            disabled={!canEditSharedData}
            icon={<Plus aria-hidden size={16} />}
            onClick={() => setAddPanelOpen((open) => !open)}
            variant={addPanelOpen ? "default" : "primary"}
          >
            종목 추가
          </ActionButton>
        </div>

        {!canEditSharedData && (
          <div className={styles.permissionNotice}>읽기 전용 계정은 관심종목을 조회만 할 수 있습니다.</div>
        )}

        {addPanelOpen && (
          <div className={styles.watchlistAddPanel}>
            <div className={styles.watchlistAdd}>
              <input
                className={styles.input}
                onChange={(event) => updateInputValue(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    addStock();
                  }
                }}
                placeholder="종목 티커 또는 이름 입력 (예: AAPL, 삼성전자)"
                value={inputValue}
              />
              <div className={styles.watchlistMetaControls}>
                <CustomSelect
                  ariaLabel="관심종목 시장 선택"
                  onChange={(value) => setMarketValue(value as StockMarket)}
                  options={[
                    { label: "미장", value: "미장" },
                    { label: "국장", value: "국장" },
                  ]}
                  value={marketValue}
                />
                <CustomSelect
                  ariaLabel="관심종목 카테고리 선택"
                  onChange={setCategoryValue}
                  options={WATCHLIST_CATEGORY_OPTIONS.map((category) => ({ label: category, value: category }))}
                  value={categoryValue}
                />
              </div>
              <ActionButton
                disabled={!canAddStock}
                icon={<Plus aria-hidden size={16} />}
                onClick={addStock}
                variant="primary"
              >
                추가
              </ActionButton>
            </div>
            {duplicateStock && <div className={styles.inlineHint}>{normalizedInput}은 이미 등록된 종목입니다.</div>}
          </div>
        )}
        {notice && (
          <div className={`${styles.toastNotice} ${styles[`toastNotice${notice.tone}`]}`}>
            <span>{notice.message}</span>
            {notice.undoItem && (
              <button onClick={() => notice.undoItem && undoRemove(notice.undoItem)} type="button">
                되돌리기
              </button>
            )}
          </div>
        )}

        <div className={styles.watchlistControlBar}>
          <div className={styles.watchlistFilterPanel}>
            <span className={styles.controlLabel}>필터</span>
            <div className={styles.horizontalScrollShell}>
              <div className={styles.watchlistFilters} aria-label="관심종목 카테고리 필터">
                {filterOptions.map((filter) => (
                  <button
                    className={`${styles.watchlistFilter} ${
                      activeFilter === filter ? styles.watchlistFilterActive : ""
                    }`}
                    key={filter}
                    onClick={() => setActiveFilter(filter)}
                    type="button"
                  >
                    {filter}
                  </button>
                ))}
              </div>
            </div>
          </div>
          <div className={styles.watchlistControlTools}>
            <label className={styles.watchlistSortBox}>
              <span>정렬</span>
              <CustomSelect
                ariaLabel="관심종목 정렬 선택"
                onChange={(value) => setSortMode(value as WatchlistSort)}
                options={SORT_OPTIONS.map((option) => ({ label: option, value: option }))}
                value={sortMode}
              />
            </label>
            <div className={styles.watchlistFoldActions}>
              <button
                className={styles.watchlistFoldButton}
                disabled={stockGroups.length === 0}
                onClick={toggleAllGroups}
                aria-pressed={allGroupsCollapsed}
                aria-label={allGroupsCollapsed ? "관심종목 모두 펼치기" : "관심종목 모두 접기"}
                title={allGroupsCollapsed ? "모두 펼치기" : "모두 접기"}
                type="button"
              >
                <ChevronDown
                  aria-hidden
                  className={`${styles.foldButtonIcon} ${allGroupsCollapsed ? "" : styles.foldButtonIconActive}`}
                  size={16}
                />
              </button>
            </div>
          </div>
        </div>

        {stocks.length === 0 ? (
          <DataState
            action={{ label: "종목 추가 열기", onClick: () => setAddPanelOpen(true) }}
            description="이 브라우저에 저장하는 데모 관심종목입니다."
            title="아직 등록된 관심종목이 없습니다"
            tone="empty"
          />
        ) : visibleStocks.length === 0 ? (
          <DataState
            description="선택한 시장이나 카테고리에 맞는 종목이 없습니다. 필터를 전체로 바꾸거나 새 종목을 추가하세요."
            title="조건에 맞는 종목이 없습니다"
            tone="empty"
          />
        ) : (
          <div className={styles.watchlistSections}>
            {stockGroups.map(([category, groupStocks]) => (
              <section className={styles.watchlistGroup} key={category}>
                <button className={styles.watchlistGroupHeader} onClick={() => toggleGroup(category)} type="button">
                  <h3>{category}</h3>
                  <span>
                    {groupStocks.length}종목
                    <ChevronDown
                      aria-hidden
                      className={collapsedGroups.includes(category) ? styles.chevronClosed : ""}
                      size={16}
                    />
                  </span>
                </button>
                <div
                  className={`${styles.watchlistCollapse} ${
                    collapsedGroups.includes(category) ? styles.watchlistCollapseClosed : ""
                  }`}
                >
                  <div className={styles.watchlistGrid}>
                    {groupStocks.map((stock) => {
                      const rising = Number(stock.change) >= 0;
                      const movementClassName = resolveMovementClassName(rising, stock.market, marketColorMode);
                      const flashTone = stock.flash
                        ? resolveMovementTone(stock.flash === "up", stock.market, marketColorMode)
                        : null;

                      return (
                        <article
                          className={`${styles.stockCard} ${flashTone ? FLASH_CLASS_BY_TONE[flashTone] : ""}`}
                          key={stock.flash ? `${stock.symbol}-${stock.flash}-${lastUpdated.getTime()}` : stock.symbol}
                        >
                          {canDeleteSharedData && (
                            <button
                              className={styles.removeButton}
                              onClick={() => setPendingRemoval(stock)}
                              title="종목 제거"
                              type="button"
                            >
                              <X aria-hidden size={15} />
                            </button>
                          )}
                          <div className={styles.stockRow}>
                            <div>
                              <div className={styles.stockSymbol}>{stock.symbol}</div>
                              <div className={styles.stockName}>{stock.name}</div>
                              <div className={styles.stockBadges}>
                                <Badge variant={stock.market === "미장" ? "us" : "kr"}>{stock.market}</Badge>
                                <Badge>{stock.category}</Badge>
                              </div>
                            </div>
                            <div className={styles.stockMetric}>
                              <div className={styles.stockPrice}>{stock.price}</div>
                              <div className={`${styles.stockChange} ${movementClassName}`}>
                                {rising ? "▲ +" : "▼ -"}{Math.abs(Number(stock.change)).toFixed(2)}%
                              </div>
                            </div>
                          </div>
                          <div className={styles.stockNews}>
                            <b>관련 뉴스</b>
                            <br />
                            {stock.news}
                            <br />
                            <span>{stock.summary}</span>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                </div>
              </section>
            ))}
          </div>
        )}
      </div>
      {pendingRemoval && (
        <ConfirmDialog
          confirmLabel="삭제"
          description={`${pendingRemoval.symbol} 관심종목을 삭제합니다. 삭제 후에는 잠시 동안 되돌리기 버튼으로 복구할 수 있습니다.`}
          onClose={() => setPendingRemoval(null)}
          onConfirm={() => {
            removeStock(pendingRemoval);
            setPendingRemoval(null);
          }}
          title="관심종목 삭제"
          tone="danger"
        />
      )}
    </section>
  );
}
