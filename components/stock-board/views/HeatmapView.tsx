import { useState } from "react";
import { Clock3, ImageDown, MessageCircle } from "lucide-react";
import { DATA_UPDATED_AT } from "@/lib/stock-board/constants";
import { MarketHeatmap } from "../market/MarketHeatmap";
import styles from "../stock-board.module.css";

const HEATMAP_DATE_OPTIONS = ["오늘", "어제", "최근 7일"] as const;
const HEATMAP_HISTORY = [
  { date: "오늘", memo: "국장 반도체 강세, 미장 AI 섹터 온도 유지", status: "업로드 완료" },
  { date: "어제", memo: "2차전지 약세, 빅테크 방어 흐름", status: "보관 완료" },
  { date: "최근 7일", memo: "국장/미장 모두 반도체 쏠림이 가장 컸던 구간", status: "요약 생성" },
];

export function HeatmapView() {
  const [selectedDate, setSelectedDate] = useState<(typeof HEATMAP_DATE_OPTIONS)[number]>("오늘");
  const selectedHistory = HEATMAP_HISTORY.find((history) => history.date === selectedDate) ?? HEATMAP_HISTORY[0];

  return (
    <section className={styles.view}>
      <div className={styles.viewHeader}>
        <div>
          <h1>히트맵</h1>
          <div className={styles.viewDescription}>
            디스코드 봇이 장 마감 후 생성한 국장/미장 히트맵 이미지를 크게 확인합니다.
          </div>
        </div>
      </div>

      <div className={styles.heatmapHeroGrid}>
        <div className={styles.heatmapPanel}>
          <div className={styles.panelHeader}>
            <div>
              <h3>오늘의 히트맵</h3>
              <span>{selectedDate} 기준 · {selectedHistory.memo}</span>
            </div>
            <strong>{selectedHistory.status}</strong>
          </div>
          <div className={styles.heatmapDateTabs} aria-label="히트맵 날짜 선택">
            {HEATMAP_DATE_OPTIONS.map((option) => (
              <button
                className={`${styles.heatmapDateTab} ${selectedDate === option ? styles.heatmapDateTabActive : ""}`}
                key={option}
                onClick={() => setSelectedDate(option)}
                type="button"
              >
                {option}
              </button>
            ))}
          </div>
          <MarketHeatmap variant="hero" />
        </div>

        <aside className={styles.heatmapSidePanel}>
          <div className={styles.panel}>
            <h3 className={styles.sectionTitle}>업데이트 상태</h3>
            <div className={styles.heatmapStatusList}>
              <div>
                <Clock3 aria-hidden size={16} />
                <span>국장</span>
                <strong>{DATA_UPDATED_AT.heatmapKr} 갱신</strong>
              </div>
              <div>
                <Clock3 aria-hidden size={16} />
                <span>미장</span>
                <strong>{DATA_UPDATED_AT.heatmapUs} 갱신</strong>
              </div>
            </div>
          </div>

          <div className={styles.panel}>
            <h3 className={styles.sectionTitle}>히스토리</h3>
            <div className={styles.heatmapHistoryList}>
              {HEATMAP_HISTORY.map((history) => (
                <button
                  className={`${styles.heatmapHistoryItem} ${
                    selectedDate === history.date ? styles.heatmapHistoryItemActive : ""
                  }`}
                  key={history.date}
                  onClick={() => setSelectedDate(history.date as (typeof HEATMAP_DATE_OPTIONS)[number])}
                  type="button"
                >
                  <span>{history.date}</span>
                  <strong>{history.status}</strong>
                  <em>{history.memo}</em>
                </button>
              ))}
            </div>
          </div>

          <div className={styles.panel}>
            <h3 className={styles.sectionTitle}>사용 흐름</h3>
            <div className={styles.heatmapGuideList}>
              <div>
                <ImageDown aria-hidden size={16} />
                <span>봇이 만든 장 마감 히트맵 이미지를 보관</span>
              </div>
              <div>
                <MessageCircle aria-hidden size={16} />
                <span>디스코드 원본 메시지 링크와 함께 보관</span>
              </div>
              <div>
                <Clock3 aria-hidden size={16} />
                <span>오늘/어제/이번 주 이미지를 날짜별로 비교</span>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </section>
  );
}
