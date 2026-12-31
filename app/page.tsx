"use client";

import dynamic from "next/dynamic";
import styles from "@/components/stock-board/stock-board.module.css";
import { DataState } from "@/components/stock-board/ui/DataState";

const StockBoard = dynamic(() => import("./stock-board"), {
  ssr: false,
  loading: () => (
    <div className={styles.bootShell}>
      <DataState
        description="화면 구성과 로컬 데이터를 준비하고 있습니다."
        title="Stock Board를 불러오는 중입니다"
        tone="loading"
      />
    </div>
  ),
});

export default function Home() {
  return <StockBoard />;
}
