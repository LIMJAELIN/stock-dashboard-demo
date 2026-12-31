import { Activity, Bell, ChevronLeft, ChevronRight, LogOut, Radio } from "lucide-react";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { inferIndexMarket, resolveMovementTone, type MovementTone } from "@/lib/stock-board/movement-colors";
import type { AuthSession, IndexItem, MarketColorMode } from "@/types/stock-board";
import styles from "../stock-board.module.css";

type MarketTopBarProps = {
  indices: IndexItem[];
  lastUpdated: Date;
  marketColorMode: MarketColorMode;
  onOpenAlerts: () => void;
  onOpenMarket: () => void;
  onOpenSettings: () => void;
  onSignOut: () => void;
  refreshIntervalMs: number;
  session: AuthSession;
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

function formatUpdatedTime(date: Date) {
  return date.toLocaleTimeString("ko-KR", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
}

export function MarketTopBar({
  indices,
  lastUpdated,
  marketColorMode,
  onOpenAlerts,
  onOpenMarket,
  onOpenSettings,
  onSignOut,
  refreshIntervalMs,
  session,
}: MarketTopBarProps) {
  const tickerFrameRef = useRef<HTMLDivElement>(null);
  const tickerRef = useRef<HTMLDivElement>(null);
  const [tickerScroll, setTickerScroll] = useState({
    atEnd: true,
    atStart: true,
    canScroll: false,
    thumbLeft: 0,
  });

  useEffect(() => {
    const frame = tickerFrameRef.current;
    const ticker = tickerRef.current;
    let wheelAnimationFrame: number | null = null;
    let wheelTargetLeft = 0;

    if (!frame || !ticker) {
      return undefined;
    }

    wheelTargetLeft = ticker.scrollLeft;

    const updateTickerProgress = () => {
      const maxScroll = ticker.scrollWidth - ticker.clientWidth;
      setTickerScroll({
        atEnd: maxScroll <= 1 || ticker.scrollLeft >= maxScroll - 1,
        atStart: ticker.scrollLeft <= 1,
        canScroll: maxScroll > 1,
        thumbLeft: maxScroll > 1 ? Math.min(68, Math.max(0, (ticker.scrollLeft / maxScroll) * 68)) : 0,
      });
    };

    const animateTickerTo = (nextScrollLeft: number) => {
      const startLeft = ticker.scrollLeft;
      const distance = nextScrollLeft - startLeft;

      if (Math.abs(distance) < 0.5) {
        ticker.scrollLeft = nextScrollLeft;
        return;
      }

      if (wheelAnimationFrame !== null) {
        window.cancelAnimationFrame(wheelAnimationFrame);
      }

      const startedAt = performance.now();
      const duration = Math.min(360, Math.max(140, Math.abs(distance) * 1.25));

      const tick = (now: number) => {
        const progress = Math.min(1, (now - startedAt) / duration);
        const easedProgress = 1 - Math.pow(1 - progress, 3);

        ticker.scrollLeft = startLeft + distance * easedProgress;

        if (progress < 1) {
          wheelAnimationFrame = window.requestAnimationFrame(tick);
          return;
        }

        ticker.scrollLeft = nextScrollLeft;
        wheelAnimationFrame = null;
      };

      wheelAnimationFrame = window.requestAnimationFrame(tick);
    };

    const handleTickerWheel = (event: globalThis.WheelEvent) => {
      if (event.ctrlKey) {
        return;
      }

      const maxScroll = ticker.scrollWidth - ticker.clientWidth;

      if (maxScroll <= 1) {
        return;
      }

      const primaryDelta = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY;
      const deltaScale = event.deltaMode === 1 ? 24 : event.deltaMode === 2 ? ticker.clientWidth : 1;
      const currentTarget = wheelAnimationFrame === null ? ticker.scrollLeft : wheelTargetLeft;
      const nextScrollLeft = Math.min(maxScroll, Math.max(0, currentTarget + primaryDelta * deltaScale));

      if (nextScrollLeft === currentTarget && Math.abs(ticker.scrollLeft - nextScrollLeft) < 1) {
        return;
      }

      event.preventDefault();
      wheelTargetLeft = nextScrollLeft;
      animateTickerTo(nextScrollLeft);
    };

    window.requestAnimationFrame(updateTickerProgress);
    ticker.addEventListener("scroll", updateTickerProgress, { passive: true });
    frame.addEventListener("wheel", handleTickerWheel, { passive: false });
    window.addEventListener("resize", updateTickerProgress);
    return () => {
      if (wheelAnimationFrame !== null) {
        window.cancelAnimationFrame(wheelAnimationFrame);
      }

      ticker.removeEventListener("scroll", updateTickerProgress);
      frame.removeEventListener("wheel", handleTickerWheel);
      window.removeEventListener("resize", updateTickerProgress);
    };
  }, [indices.length]);

  const tickerFrameStyle = { "--ticker-thumb-left": `${tickerScroll.thumbLeft}%` } as CSSProperties;

  const moveTicker = (direction: "next" | "prev") => {
    const ticker = tickerRef.current;

    if (!ticker) {
      return;
    }

    const amount = Math.max(180, ticker.clientWidth * 0.82);
    ticker.scrollBy({ behavior: "smooth", left: direction === "next" ? amount : -amount });
  };

  return (
    <header className={styles.marketTopBar}>
      <div className={styles.marketStatus}>
        <span className={styles.liveDot} />
        <div>
          <div className={styles.marketStatusLabel}>MARKET</div>
          <div className={styles.marketStatusText}>
            정상 · {Math.round(refreshIntervalMs / 1000)}초 자동 갱신 · {formatUpdatedTime(lastUpdated)}
          </div>
        </div>
      </div>

      <div
        className={`${styles.marketTickerFrame} ${tickerScroll.canScroll ? styles.marketTickerFrameScrollable : ""}`}
        ref={tickerFrameRef}
        style={tickerFrameStyle}
      >
        {tickerScroll.canScroll && (
          <div className={styles.tickerScrollButtons} aria-label="지수바 이동">
            <button
              aria-label="지수바 왼쪽으로 이동"
              className={styles.tickerScrollButton}
              disabled={tickerScroll.atStart}
              onClick={() => moveTicker("prev")}
              type="button"
            >
              <ChevronLeft aria-hidden size={15} />
            </button>
            <button
              aria-label="지수바 오른쪽으로 이동"
              className={styles.tickerScrollButton}
              disabled={tickerScroll.atEnd}
              onClick={() => moveTicker("next")}
              type="button"
            >
              <ChevronRight aria-hidden size={15} />
            </button>
          </div>
        )}
        <div className={styles.marketTicker} aria-label="주요 지수" ref={tickerRef}>
          {indices.map((index) => {
            const indexMarket = inferIndexMarket(index.name);
            const movementTone = resolveMovementTone(index.up, indexMarket, marketColorMode);
            const flashTone = index.flash
              ? resolveMovementTone(index.flash === "up", indexMarket, marketColorMode)
              : null;

            return (
              <div
                className={`${styles.tickerItem} ${flashTone ? FLASH_CLASS_BY_TONE[flashTone] : ""}`}
                key={index.flash ? `${index.name}-${index.flash}-${lastUpdated.getTime()}` : index.name}
              >
                <span>{index.name}</span>
                <strong>{index.value}</strong>
                <em className={MOVEMENT_CLASS_BY_TONE[movementTone]}>
                  {index.up ? "▲" : "▼"} {index.change}
                </em>
              </div>
            );
          })}
        </div>
        <div className={styles.tickerScrollRail} aria-hidden>
          <span />
        </div>
      </div>

      <div className={styles.marketActions}>
        <div className={styles.userChip} title={`${session.workspace.name} · ${session.user.email}`}>
          <span>{session.workspace.name}</span>
          <strong>{session.user.name}</strong>
        </div>
        <button className={styles.iconButton} onClick={onOpenMarket} title="시장 상태" type="button">
          <Activity aria-hidden size={17} />
        </button>
        <button className={styles.iconButton} onClick={onOpenSettings} title="실시간 수집 설정" type="button">
          <Radio aria-hidden size={17} />
        </button>
        <button className={styles.iconButton} onClick={onOpenAlerts} title="알림" type="button">
          <Bell aria-hidden size={17} />
        </button>
        <button className={styles.iconButton} onClick={onSignOut} title="로그아웃" type="button">
          <LogOut aria-hidden size={17} />
        </button>
      </div>
    </header>
  );
}
