"use client";

import { BellRing, CalendarClock, MessageCircle, RefreshCw, TrendingDown, TrendingUp } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { useState } from "react";
import { inferIndexMarket, resolveMovementTone, type MovementTone } from "@/lib/stock-board/movement-colors";
import type { IndexItem, ManualCalendarEvent, StockMarket, StockSnapshot, UserSettings } from "@/types/stock-board";
import styles from "../stock-board.module.css";
import { ActionButton } from "../ui/ActionButton";
import { DataState } from "../ui/DataState";
import { MetricCard } from "../ui/MetricCard";
import { Panel } from "../ui/Panel";

type AlertCenterViewProps = {
  indices: IndexItem[];
  lastUpdated: Date;
  manualEvents: ManualCalendarEvent[];
  onOpenSettings: () => void;
  onRefresh: () => void;
  refreshIntervalMs: number;
  settings: UserSettings;
  stocks: StockSnapshot[];
};

const ALERT_FILTERS = ["전체", "중요", "읽지 않음", "디스코드"] as const;

type AlertFilter = (typeof ALERT_FILTERS)[number];
type AlertRow = {
  description: string;
  id: string;
  important: boolean;
  status: string;
  title: string;
  type: "discord" | "event" | "index" | "stock";
  unread: boolean;
  icon: LucideIcon;
  market?: StockMarket | null;
  variant?: "down" | "up";
};

const MOVEMENT_CLASS_BY_TONE: Record<MovementTone, string> = {
  krDown: styles.movementKrDown,
  krUp: styles.movementKrUp,
  usDown: styles.movementUsDown,
  usUp: styles.movementUsUp,
};

function formatUpdatedTime(date: Date) {
  return date.toLocaleTimeString("ko-KR", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
}

function getMovementText(stock: StockSnapshot) {
  const change = Number(stock.change);
  return `${change >= 0 ? "+" : ""}${change.toFixed(2)}%`;
}

export function AlertCenterView({
  indices,
  lastUpdated,
  manualEvents,
  onOpenSettings,
  onRefresh,
  refreshIntervalMs,
  settings,
  stocks,
}: AlertCenterViewProps) {
  const [activeFilter, setActiveFilter] = useState<AlertFilter>("전체");
  const movedStocks = stocks
    .filter((stock) => Math.abs(Number(stock.change)) >= 2.5)
    .sort((a, b) => Math.abs(Number(b.change)) - Math.abs(Number(a.change)))
    .slice(0, 4);
  const weakIndices = indices.filter((index) => !index.up).slice(0, 3);
  const upcomingEvents = manualEvents.slice(0, 3);
  const alertRows: AlertRow[] = [
    ...movedStocks.map((stock) => {
      const rising = Number(stock.change) >= 0;

      return {
        description: `${stock.name} · ${getMovementText(stock)} · ${stock.market}`,
        icon: rising ? TrendingUp : TrendingDown,
        id: `stock-${stock.symbol}`,
        important: Math.abs(Number(stock.change)) >= 3,
        market: stock.market,
        status: rising ? "상승" : "하락",
        title: `${stock.symbol} 변동성 확대`,
        type: "stock" as const,
        unread: true,
        variant: rising ? ("up" as const) : ("down" as const),
      };
    }),
    ...weakIndices.map((index) => ({
      description: `${index.value} · ${index.change}`,
      icon: TrendingDown,
      id: `index-${index.name}`,
      important: index.name === "NASDAQ" || index.name === "S&P 500",
      market: inferIndexMarket(index.name),
      status: "지수",
      title: `${index.name} 약세`,
      type: "index" as const,
      unread: true,
      variant: "down" as const,
    })),
    ...upcomingEvents.map((event) => ({
      description: `${event.calendarDateKey} · ${event.time || "시간 미정"}`,
      icon: CalendarClock,
      id: `event-${event.id}`,
      important: true,
      status: "일정",
      title: `${event.company} 수동 일정`,
      type: "event" as const,
      unread: false,
    })),
    {
      description: `${settings.discordChannel} · 리포트/히트맵 전송 상태 확인`,
      icon: MessageCircle,
      id: "discord-delivery",
      important: false,
      status: "전송 대기",
      title: "디스코드 전송 큐",
      type: "discord",
      unread: false,
    },
  ];
  const visibleAlerts = alertRows.filter((alert) => {
    if (activeFilter === "중요") {
      return alert.important;
    }

    if (activeFilter === "읽지 않음") {
      return alert.unread;
    }

    if (activeFilter === "디스코드") {
      return alert.type === "discord";
    }

    return true;
  });
  const alertCount = alertRows.length;

  return (
    <section className={styles.view}>
      <div className={styles.viewHeader}>
        <div>
          <h1>알림</h1>
          <div className={styles.viewDescription}>
            가격 변동, 어닝 일정, 디스코드 전송 상태를 한 화면에서 확인합니다.
          </div>
        </div>
        <ActionButton icon={<RefreshCw aria-hidden size={16} />} onClick={onRefresh}>
          즉시 갱신
        </ActionButton>
      </div>

      <div className={styles.alertSummaryGrid}>
        <MetricCard description={`${Math.round(refreshIntervalMs / 1000)}초마다 조건 재확인`} label="활성 알림" value={alertCount} />
        <MetricCard description="화면 전체 새로고침 없이 데이터만 갱신" label="최근 갱신" value={formatUpdatedTime(lastUpdated)} />
        <MetricCard description="장 마감 히트맵과 리포트 전송 관리" label="디스코드 채널" value={settings.discordChannel} />
      </div>

      <div className={styles.alertLayout}>
        <Panel title="오늘 뜬 알림">
          <div className={styles.alertFilterTabs} aria-label="알림 필터">
            {ALERT_FILTERS.map((filter) => (
              <button
                className={`${styles.alertFilterTab} ${activeFilter === filter ? styles.alertFilterTabActive : ""}`}
                key={filter}
                onClick={() => setActiveFilter(filter)}
                type="button"
              >
                {filter}
              </button>
            ))}
          </div>
          <div className={styles.alertList}>
            {visibleAlerts.map((alert) => {
              const Icon = alert.icon;
              const movementClassName = alert.variant
                ? MOVEMENT_CLASS_BY_TONE[
                    resolveMovementTone(alert.variant === "up", alert.market ?? null, settings.marketColorMode)
                  ]
                : "";
              return (
                <article className={styles.alertItem} key={alert.id}>
                  <Icon aria-hidden className={movementClassName} size={18} />
                  <div>
                    <strong>{alert.title}</strong>
                    <span>{alert.description}</span>
                  </div>
                  <em className={`${alert.important ? styles.alertImportantPill : ""} ${movementClassName}`}>
                    {alert.status}
                  </em>
                </article>
              );
            })}

            {visibleAlerts.length === 0 && (
              <DataState
                compact
                description="선택한 필터에 맞는 알림이 없습니다. 다른 필터를 선택하거나 알림 기준을 조정하세요."
                title="현재 표시할 알림이 없습니다"
                tone="empty"
              />
            )}
          </div>
        </Panel>

        <aside className={styles.alertSideStack}>
          <Panel title="알림 규칙">
            <div className={styles.ruleList}>
              <div>
                <BellRing aria-hidden size={16} />
                <span>관심종목 ±2.5% 이상 변동</span>
              </div>
              <div>
                <CalendarClock aria-hidden size={16} />
                <span>어닝 D-1, 당일 아침, 발표 30분 전</span>
              </div>
              <div>
                <MessageCircle aria-hidden size={16} />
                <span>히트맵 이미지 생성 완료 후 디스코드 전송</span>
              </div>
            </div>
          </Panel>

          <Panel title="설정 필요 항목">
            <p className={styles.settingsHint}>
              알림 기준값, 채널, 조용한 시간대를 계정별로 관리할 수 있습니다.
            </p>
            <ActionButton onClick={onOpenSettings} variant="primary">
              알림 설정 열기
            </ActionButton>
          </Panel>
        </aside>
      </div>
    </section>
  );
}
