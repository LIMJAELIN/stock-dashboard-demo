"use client";

import { useState } from "react";
import { RefreshCw } from "lucide-react";
import { DATA_UPDATED_AT } from "@/lib/stock-board/constants";
import { inferIndexMarket, resolveMovementTone, type MovementTone } from "@/lib/stock-board/movement-colors";
import { MACRO_ITEMS } from "@/lib/stock-board/seed-data";
import type { IndexItem, MarketColorMode } from "@/types/stock-board";
import styles from "../stock-board.module.css";
import { ActionButton } from "../ui/ActionButton";
import { StatusStrip } from "../ui/StatusStrip";

type MarketViewProps = {
  indices: IndexItem[];
  lastUpdated: Date;
  marketColorMode: MarketColorMode;
  onRefresh: () => void;
  refreshIntervalMs: number;
};

const INDEX_GROUPS = [
  { names: ["KOSPI", "KOSDAQ"], title: "국장" },
  { names: ["S&P 500", "NASDAQ"], title: "미장" },
  { names: ["USD/KRW", "Nikkei 225"], title: "환율/기타" },
];
const MACRO_FILTERS = ["전체", "금리", "원자재", "크립토", "변동성", "환율"] as const;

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

function formatUpdatedTime(date: Date) {
  return date.toLocaleTimeString("ko-KR", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
}

export function MarketView({ indices, lastUpdated, marketColorMode, onRefresh, refreshIntervalMs }: MarketViewProps) {
  const [macroFilter, setMacroFilter] = useState<(typeof MACRO_FILTERS)[number]>("전체");
  const groupedIndices = INDEX_GROUPS.map((group) => ({
    ...group,
    items: indices.filter((index) => group.names.includes(index.name)),
  })).filter((group) => group.items.length > 0);
  const visibleMacroItems = MACRO_ITEMS.filter((item) => macroFilter === "전체" || item.category === macroFilter);
  const riskOnCount = MACRO_ITEMS.filter((item) => item.status === "risk-on").length;
  const riskOffCount = MACRO_ITEMS.filter((item) => item.status === "risk-off").length;
  const neutralCount = MACRO_ITEMS.filter((item) => item.status === "neutral").length;
  const marketMood = riskOnCount >= riskOffCount ? "위험선호 우위" : "위험회피 우위";
  const weakIndexCount = indices.filter((index) => !index.up).length;

  return (
    <section className={styles.view}>
      <div className={styles.viewHeader}>
        <div>
          <h1>시장</h1>
          <div className={styles.viewDescription}>
            주요 지수, 환율, 금리, 유가 같은 시장 배경 변수를 빠르게 확인합니다. 기준 시각 {DATA_UPDATED_AT.market}
          </div>
        </div>
        <ActionButton icon={<RefreshCw aria-hidden size={16} />} onClick={onRefresh}>
          새로고침
        </ActionButton>
      </div>

      <StatusStrip
        description={`최근 갱신 ${formatUpdatedTime(lastUpdated)}`}
        label="정상"
        value={`${Math.round(refreshIntervalMs / 1000)}초 자동 갱신`}
      />

      <div className={styles.marketPulseGrid}>
        <article>
          <span>시장 톤</span>
          <strong>{marketMood}</strong>
          <em>
            위험선호 {riskOnCount} · 방어 {riskOffCount} · 중립 {neutralCount}
          </em>
        </article>
        <article>
          <span>약세 지수</span>
          <strong>{weakIndexCount}개</strong>
          <em>국장/미장/환율을 같이 확인</em>
        </article>
        <article>
          <span>체크 포인트</span>
          <strong>금리·환율·원자재</strong>
          <em>히트맵은 별도 메뉴에서 크게 확인</em>
        </article>
      </div>

      <div className={styles.marketCompactStack}>
        <div className={styles.panel}>
          <h3 className={styles.sectionTitle}>주요 지수</h3>
          <div className={styles.indexGroupList}>
            {groupedIndices.map((group) => (
              <section className={styles.indexGroup} key={group.title}>
                <div className={styles.indexGroupHeader}>{group.title}</div>
                <div className={styles.indexCompactGrid}>
                  {group.items.map((index) => {
                    const indexMarket = inferIndexMarket(index.name);
                    const movementTone = resolveMovementTone(index.up, indexMarket, marketColorMode);
                    const flashTone = index.flash
                      ? resolveMovementTone(index.flash === "up", indexMarket, marketColorMode)
                      : null;

                    return (
                      <article
                        className={`${styles.indexCompactCard} ${flashTone ? FLASH_CLASS_BY_TONE[flashTone] : ""}`}
                        key={index.flash ? `${index.name}-${index.flash}-${lastUpdated.getTime()}` : index.name}
                      >
                        <span>{index.name}</span>
                        <strong>{index.value}</strong>
                        <em className={MOVEMENT_CLASS_BY_TONE[movementTone]}>
                          {index.up ? "▲" : "▼"} {index.change}
                        </em>
                      </article>
                    );
                  })}
                </div>
              </section>
            ))}
          </div>
        </div>

        <div className={styles.panel}>
          <h3 className={styles.sectionTitle}>매크로 체크</h3>
          <div className={styles.macroTabs} aria-label="매크로 그룹 선택">
            {MACRO_FILTERS.map((filter) => (
              <button
                className={`${styles.macroTab} ${macroFilter === filter ? styles.macroTabActive : ""}`}
                key={filter}
                onClick={() => setMacroFilter(filter)}
                type="button"
              >
                {filter}
              </button>
            ))}
          </div>
          <div className={styles.macroGrid}>
            {visibleMacroItems.map((item) => (
              <article className={styles.macroCard} key={item.label}>
                <div className={styles.macroCardTop}>
                  <span>{item.label}</span>
                  <em className={styles[`macro${item.status}`]}>{item.change}</em>
                </div>
                <strong>{item.value}</strong>
                <small>{item.basis} · {DATA_UPDATED_AT.market}</small>
                <p>{item.note}</p>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
