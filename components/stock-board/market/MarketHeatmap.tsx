import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { Download, Maximize2, X } from "lucide-react";
import styles from "../stock-board.module.css";

type HeatmapMode = "all" | "us" | "kr";

const HEATMAPS = [
  {
    alt: "미장 히트맵 이미지",
    caption: "미장",
    description: "미국 장 마감 히트맵",
    mode: "us",
    src: "/heatmaps/us-heatmap.svg",
  },
  {
    alt: "국장 히트맵 이미지",
    caption: "국장",
    description: "국내 장 마감 히트맵",
    mode: "kr",
    src: "/heatmaps/kr-heatmap.svg",
  },
] as const;

const HEATMAP_MODE_OPTIONS: { label: string; value: HeatmapMode }[] = [
  { label: "전체", value: "all" },
  { label: "미장", value: "us" },
  { label: "국장", value: "kr" },
];

type MarketHeatmapProps = {
  variant?: "compact" | "hero";
};

export function MarketHeatmap({ variant = "compact" }: MarketHeatmapProps) {
  const [mode, setMode] = useState<HeatmapMode>("all");
  const [expandedHeatmap, setExpandedHeatmap] = useState<(typeof HEATMAPS)[number] | null>(null);
  const [activeHeatmapIndex, setActiveHeatmapIndex] = useState(0);
  const imageGridRef = useRef<HTMLDivElement>(null);
  const visibleHeatmaps = mode === "all" ? HEATMAPS : HEATMAPS.filter((heatmap) => heatmap.mode === mode);

  useEffect(() => {
    if (!expandedHeatmap) {
      return undefined;
    }

    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setExpandedHeatmap(null);
      }
    };

    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [expandedHeatmap]);

  const updateActiveHeatmapIndex = () => {
    const grid = imageGridRef.current;

    if (!grid || visibleHeatmaps.length <= 1) {
      return;
    }

    const firstCard = grid.querySelector("article");
    const cardWidth = firstCard instanceof HTMLElement ? firstCard.offsetWidth : grid.clientWidth;
    const gap = 14;
    const nextIndex = Math.round(grid.scrollLeft / Math.max(1, cardWidth + gap));

    setActiveHeatmapIndex(Math.min(visibleHeatmaps.length - 1, Math.max(0, nextIndex)));
  };

  const changeMode = (nextMode: HeatmapMode) => {
    setMode(nextMode);
    setActiveHeatmapIndex(0);
    imageGridRef.current?.scrollTo({ left: 0 });
  };

  return (
    <div className={`${styles.heatmapBlock} ${variant === "hero" ? styles.heatmapBlockHero : ""}`}>
      <div className={styles.heatmapTabs} aria-label="히트맵 보기 선택">
        {HEATMAP_MODE_OPTIONS.map((option) => (
          <button
            className={`${styles.heatmapTab} ${mode === option.value ? styles.heatmapTabActive : ""}`}
            key={option.value}
            onClick={() => changeMode(option.value)}
            type="button"
          >
            {option.label}
          </button>
        ))}
      </div>

      {visibleHeatmaps.length > 1 && (
        <div className={styles.heatmapCarouselHint} aria-hidden>
          <span>좌우로 넘겨보기</span>
          <strong>
            {activeHeatmapIndex + 1} / {visibleHeatmaps.length}
          </strong>
        </div>
      )}

      <div
        className={`${styles.heatmapImageGrid} ${mode !== "all" ? styles.heatmapImageGridSingle : ""}`}
        onScroll={updateActiveHeatmapIndex}
        ref={imageGridRef}
      >
        {visibleHeatmaps.map((heatmap) => (
          <article className={styles.heatmapImageCard} key={heatmap.mode}>
            <div className={styles.heatmapImageFrame}>
              <Image
                alt={heatmap.alt}
                className={styles.heatmapImage}
                height={720}
                loading={variant === "hero" ? "eager" : "lazy"}
                priority={variant === "hero" && heatmap.mode === "us"}
                src={heatmap.src}
                unoptimized
                width={1280}
              />
            </div>
            <div className={styles.heatmapImageMeta}>
              <div>
                <strong>{heatmap.caption}</strong>
                <span>{heatmap.description}</span>
              </div>
              <div className={styles.heatmapImageActions}>
                <button className={styles.iconTextButton} onClick={() => setExpandedHeatmap(heatmap)} type="button">
                  <Maximize2 aria-hidden size={14} />
                  크게 보기
                </button>
                <a className={styles.iconTextButton} download href={heatmap.src}>
                  <Download aria-hidden size={14} />
                  다운로드
                </a>
              </div>
            </div>
          </article>
        ))}
      </div>

      {expandedHeatmap && (
        <div className={styles.modalBackdrop} onClick={() => setExpandedHeatmap(null)} role="presentation">
          <div
            aria-modal="true"
            className={styles.heatmapPreviewModal}
            onClick={(event) => event.stopPropagation()}
            role="dialog"
          >
            <div className={styles.heatmapPreviewHeader}>
              <div>
                <strong>{expandedHeatmap.caption} 히트맵</strong>
                <span>{expandedHeatmap.description}</span>
              </div>
              <button className={styles.iconButton} onClick={() => setExpandedHeatmap(null)} type="button">
                <X aria-hidden size={17} />
              </button>
            </div>
            <Image
              alt={expandedHeatmap.alt}
              className={styles.heatmapPreviewImage}
              height={720}
              src={expandedHeatmap.src}
              unoptimized
              width={1280}
            />
          </div>
        </div>
      )}
    </div>
  );
}
