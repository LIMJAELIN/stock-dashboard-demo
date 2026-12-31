"use client";

import { Activity, Bell, CalendarDays, FileText, Flame, MoreHorizontal, Settings, Star } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { View } from "@/types/stock-board";
import styles from "../stock-board.module.css";

type SidebarNavProps = {
  activeView: View;
  onChangeView: (view: View) => void;
};

const tabs = [
  { icon: CalendarDays, label: "캘린더", view: "calendar" },
  { icon: Star, label: "관심종목", view: "watchlist" },
  { icon: Flame, label: "히트맵", view: "heatmap" },
  { icon: Activity, label: "시장", view: "market" },
  { icon: FileText, label: "리포트", view: "report" },
  { icon: Bell, label: "알림", view: "alerts" },
  { icon: Settings, label: "설정", view: "settings" },
] satisfies Array<{
  icon: typeof CalendarDays;
  label: string;
  view: View;
}>;

const mobilePrimaryViews: View[] = ["calendar", "watchlist", "heatmap", "market"];
const mobilePrimaryTabs = tabs.filter((tab) => mobilePrimaryViews.includes(tab.view));
const mobileSecondaryTabs = tabs.filter((tab) => !mobilePrimaryViews.includes(tab.view));

export function SidebarNav({ activeView, onChangeView }: SidebarNavProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const mobileMoreRef = useRef<HTMLDivElement>(null);
  const secondaryActive = mobileSecondaryTabs.some((tab) => tab.view === activeView);

  useEffect(() => {
    if (!mobileMenuOpen) {
      return undefined;
    }

    const closeOnOutsideClick = (event: PointerEvent) => {
      if (!mobileMoreRef.current?.contains(event.target as Node)) {
        setMobileMenuOpen(false);
      }
    };

    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileMenuOpen(false);
      }
    };

    window.addEventListener("pointerdown", closeOnOutsideClick);
    window.addEventListener("keydown", closeOnEscape);
    return () => {
      window.removeEventListener("pointerdown", closeOnOutsideClick);
      window.removeEventListener("keydown", closeOnEscape);
    };
  }, [mobileMenuOpen]);

  const renderTabButtons = () =>
    tabs.map(({ icon: Icon, label, view }) => (
      <button
        className={`${styles.tab} ${activeView === view ? styles.tabActive : ""}`}
        key={view}
        onClick={() => onChangeView(view)}
        type="button"
      >
        <Icon aria-hidden className={styles.tabIcon} />
        {label}
      </button>
    ));

  const changeMobileView = (view: View) => {
    onChangeView(view);
    setMobileMenuOpen(false);
  };

  return (
    <>
      <aside className={styles.sidebar}>
        <div className={styles.brand}>
          <div className={styles.logo}>S</div>
          <div>
            <div className={styles.brandTitle}>Stock Board</div>
            <div className={styles.brandSub}>데모 주식 대시보드</div>
          </div>
        </div>

        <nav className={styles.tabList} aria-label="주요 화면">
          {renderTabButtons()}
        </nav>

        <div className={styles.sidebarFooter}>공용 워크스페이스 기준으로 관심종목과 일정을 함께 관리합니다.</div>
      </aside>

      <nav className={styles.mobileTabBar} aria-label="모바일 주요 화면">
        {mobilePrimaryTabs.map(({ icon: Icon, label, view }) => (
          <button
            className={`${styles.tab} ${activeView === view ? styles.tabActive : ""}`}
            key={view}
            onClick={() => changeMobileView(view)}
            type="button"
          >
            <Icon aria-hidden className={styles.tabIcon} />
            {label}
          </button>
        ))}
        <div className={styles.mobileMore} ref={mobileMoreRef}>
          <button
            aria-expanded={mobileMenuOpen}
            className={`${styles.tab} ${secondaryActive ? styles.tabActive : ""}`}
            onClick={() => setMobileMenuOpen((open) => !open)}
            type="button"
          >
            <MoreHorizontal aria-hidden className={styles.tabIcon} />
            더보기
          </button>
          {mobileMenuOpen && (
            <div className={styles.mobileMoreMenu}>
              {mobileSecondaryTabs.map(({ icon: Icon, label, view }) => (
                <button
                  className={`${styles.mobileMoreItem} ${activeView === view ? styles.mobileMoreItemActive : ""}`}
                  key={view}
                  onClick={() => changeMobileView(view)}
                  type="button"
                >
                  <Icon aria-hidden size={15} />
                  {label}
                </button>
              ))}
            </div>
          )}
        </div>
      </nav>
    </>
  );
}
