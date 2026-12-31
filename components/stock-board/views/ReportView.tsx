"use client";

import {
  MessageCircle,
  Newspaper,
  Radio,
  RefreshCw,
  Send,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import { useState } from "react";
import { DATA_UPDATED_AT } from "@/lib/stock-board/constants";
import { resolveMovementTone, type MovementTone } from "@/lib/stock-board/movement-colors";
import { MACRO_ITEMS, SAMPLE_NEWS } from "@/lib/stock-board/seed-data";
import type { IndexItem, MarketColorMode, StockSnapshot, UserSettings } from "@/types/stock-board";
import styles from "../stock-board.module.css";
import { ActionButton } from "../ui/ActionButton";
import { DataState } from "../ui/DataState";
import { MetricCard } from "../ui/MetricCard";
import { Panel } from "../ui/Panel";

type ReportHistoryItem = {
  date: string;
  summary: string;
  title: string;
};

type ReportViewProps = {
  indices: IndexItem[];
  lastUpdated: Date;
  marketColorMode: MarketColorMode;
  onRefresh: () => void;
  settings: UserSettings;
  stocks: StockSnapshot[];
};

const REPORT_HISTORY: ReportHistoryItem[] = [
  {
    date: "오늘",
    title: "반도체 수급과 금리 완화",
    summary: "대형 기술주와 국내 반도체 수급을 같이 보는 날입니다.",
  },
  {
    date: "어제",
    title: "환율 부담과 수출주 상대강도",
    summary: "달러 강세 구간에서 국장 수출주의 방어력을 체크했습니다.",
  },
  {
    date: "이번 주",
    title: "어닝 이벤트 집중 구간",
    summary: "실적 발표 전후 변동성이 큰 종목을 따로 분리했습니다.",
  },
];

const MOVEMENT_CLASS_BY_TONE: Record<MovementTone, string> = {
  krDown: styles.movementKrDown,
  krUp: styles.movementKrUp,
  usDown: styles.movementUsDown,
  usUp: styles.movementUsUp,
};

function formatUpdatedTime(date: Date) {
  return date.toLocaleTimeString("ko-KR", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
}

function formatSignedPercent(value: string) {
  const numericValue = Number(value);

  if (Number.isNaN(numericValue)) {
    return value;
  }

  return `${numericValue >= 0 ? "+" : ""}${numericValue.toFixed(2)}%`;
}

function getMovementClassName(stock: StockSnapshot, colorMode: MarketColorMode) {
  return MOVEMENT_CLASS_BY_TONE[resolveMovementTone(Number(stock.change) >= 0, stock.market, colorMode)];
}

export function ReportView({ indices, lastUpdated, marketColorMode, onRefresh, settings, stocks }: ReportViewProps) {
  const [selectedHistory, setSelectedHistory] = useState(REPORT_HISTORY[0]);
  const topMovers = [...stocks].sort((a, b) => Math.abs(Number(b.change)) - Math.abs(Number(a.change))).slice(0, 4);
  const risingStocks = stocks.filter((stock) => Number(stock.change) >= 0).length;
  const fallingStocks = Math.max(stocks.length - risingStocks, 0);
  const strongIndices = indices.filter((index) => index.up);
  const weakIndices = indices.filter((index) => !index.up);
  const riskOnCount = MACRO_ITEMS.filter((item) => item.status === "risk-on").length;
  const riskOffCount = MACRO_ITEMS.filter((item) => item.status === "risk-off").length;
  const neutralCount = MACRO_ITEMS.length - riskOnCount - riskOffCount;
  const leadMover = topMovers[0];
  const reportTitle = leadMover
    ? `${leadMover.category} 흐름과 ${leadMover.symbol} 변동성 우선 체크`
    : "지수와 매크로 흐름을 먼저 확인할 시간";
  const reportLead = leadMover
    ? `${leadMover.name}(${leadMover.symbol}) 변동성이 커졌습니다. 관심종목 내부 쏠림과 지수 방향이 같은지 먼저 확인하고, 장 마감 히트맵 전송 전까지 관련 뉴스 강도를 같이 봅니다.`
    : "관심종목이 비어 있으면 지수, 매크로, 뉴스만으로 브리핑을 구성합니다. 관심종목을 추가하면 종목별 영향까지 자동으로 묶어 볼 수 있습니다.";
  const deliverySteps = [
    { icon: Newspaper, label: "뉴스 수집", status: "완료" },
    { icon: Radio, label: "히트맵 이미지", status: "대기" },
    { icon: MessageCircle, label: settings.discordChannel, status: "전송 대기" },
  ];

  return (
    <section className={styles.view}>
      <div className={styles.viewHeader}>
        <div>
          <h1>리포트</h1>
          <div className={styles.viewDescription}>
            주요 경제 뉴스와 데일리 브리핑을 읽기 좋게 정리합니다. 기준 시각 {DATA_UPDATED_AT.report}
          </div>
        </div>
        <ActionButton icon={<RefreshCw aria-hidden size={16} />} onClick={onRefresh}>
          브리핑 새로고침
        </ActionButton>
      </div>

      <Panel className={styles.reportBriefing}>
        <div className={styles.reportHeroLayout}>
          <div>
            <div className={styles.reportBriefingEyebrow}>데일리 시장 브리핑</div>
            <h2>{reportTitle}</h2>
            <p>{reportLead}</p>
            <div className={styles.reportBriefingPoints}>
              <span>관심종목 등락률과 관련 뉴스 강도 먼저 확인</span>
              <span>매크로 risk-on/risk-off 비율로 시장 온도 판단</span>
              <span>디스코드 전송 전 히트맵과 주요 문장 재확인</span>
            </div>
          </div>
          <div className={styles.reportStatusCard}>
            <span>최근 갱신</span>
            <strong>{formatUpdatedTime(lastUpdated)}</strong>
            <em>화면 새로고침 없이 브리핑 데이터만 갱신</em>
            <ActionButton disabled icon={<Send aria-hidden size={16} />} variant="primary">
              디스코드 전송 준비
            </ActionButton>
          </div>
        </div>
      </Panel>

      <div className={styles.reportMetricGrid}>
        <MetricCard
          description={
            <>
              상승 {risingStocks} · 하락 {fallingStocks}
            </>
          }
          label="관심종목"
          value={stocks.length}
        />
        <MetricCard
          description="강세 지수 : 약세 지수"
          label="지수 방향"
          value={
            <>
              {strongIndices.length}:{weakIndices.length}
            </>
          }
        />
        <MetricCard
          description="risk-on / 중립 / risk-off"
          label="매크로"
          value={
            <>
              {riskOnCount}/{neutralCount}/{riskOffCount}
            </>
          }
        />
        <MetricCard description="리포트와 히트맵 전송 대기" label="전송 채널" value={settings.discordChannel} />
      </div>

      <div className={styles.reportGrid}>
        <div className={styles.reportMainStack}>
          <Panel title="관심종목 영향">
            {topMovers.length > 0 ? (
              <div className={styles.reportImpactList}>
                {topMovers.map((stock) => {
                  const movementClassName = getMovementClassName(stock, marketColorMode);
                  const Icon = Number(stock.change) >= 0 ? TrendingUp : TrendingDown;

                  return (
                    <article className={styles.reportImpactItem} key={stock.symbol}>
                      <Icon aria-hidden className={movementClassName} size={18} />
                      <div>
                        <strong>
                          {stock.symbol}
                          <span>{stock.market}</span>
                        </strong>
                        <p>{stock.summary}</p>
                      </div>
                      <em className={movementClassName}>{formatSignedPercent(stock.change)}</em>
                    </article>
                  );
                })}
              </div>
            ) : (
              <DataState
                compact
                description="관심종목을 추가하면 리포트에서 변동률이 큰 종목과 관련 뉴스를 같이 묶어 보여줍니다."
                title="관심종목 영향이 없습니다"
                tone="empty"
              />
            )}
          </Panel>

          <Panel title="주요 경제 뉴스">
            <ul className={styles.newsList}>
              {SAMPLE_NEWS.map((news) => (
                <li key={`${news.source}-${news.title}`}>
                  <div className={styles.newsTitle}>{news.title}</div>
                  <div className={styles.newsMeta}>
                    {news.source} · {news.time}
                  </div>
                  <div className={styles.newsSummary}>{news.summary}</div>
                </li>
              ))}
            </ul>
          </Panel>
        </div>

        <div className={styles.reportSide}>
          <Panel title="디스코드 전송 상태">
            <div className={styles.reportDeliveryList}>
              {deliverySteps.map((step) => {
                const Icon = step.icon;

                return (
                  <div className={styles.reportDeliveryItem} key={`${step.label}-${step.status}`}>
                    <Icon aria-hidden size={16} />
                    <span>{step.label}</span>
                    <strong>{step.status}</strong>
                  </div>
                );
              })}
            </div>
          </Panel>

          <Panel title="매크로 체크">
            <div className={styles.reportMacroList}>
              {MACRO_ITEMS.slice(0, 6).map((item) => (
                <div className={`${styles.reportMacroItem} ${styles[`macro${item.status}`]}`} key={item.label}>
                  <span>{item.category}</span>
                  <strong>{item.label}</strong>
                  <em>
                    {item.value} · {item.change}
                  </em>
                </div>
              ))}
            </div>
          </Panel>

          <Panel title="리포트 히스토리">
            <div className={styles.reportHistoryList}>
              {REPORT_HISTORY.map((report) => (
                <button
                  className={`${styles.reportHistoryItem} ${
                    selectedHistory.date === report.date ? styles.reportHistoryItemActive : ""
                  }`}
                  key={report.date}
                  onClick={() => setSelectedHistory(report)}
                  type="button"
                >
                  <span>{report.date}</span>
                  <strong>{report.title}</strong>
                  <em>{report.summary}</em>
                </button>
              ))}
            </div>
          </Panel>

          <Panel title="선택한 저장본">
            <div className={styles.selectedReportBox}>
              <span>{selectedHistory.date} 저장본</span>
              <strong>{selectedHistory.title}</strong>
            </div>
            <div className={styles.marketBrief}>
              {selectedHistory.summary}
              <br />
              <br />
              저장본에는 브리핑 본문, 사용한 뉴스 출처, 디스코드 전송 결과를 함께 남깁니다.
            </div>
          </Panel>
        </div>
      </div>
    </section>
  );
}
