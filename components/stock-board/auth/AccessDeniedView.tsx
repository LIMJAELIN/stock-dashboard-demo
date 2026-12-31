"use client";

import { LockKeyhole } from "lucide-react";
import type { AuthSession } from "@/types/stock-board";
import styles from "../stock-board.module.css";
import { DataState } from "../ui/DataState";

type AccessDeniedViewProps = {
  onSignOut: () => void;
  session: AuthSession;
};

export function AccessDeniedView({ onSignOut, session }: AccessDeniedViewProps) {
  return (
    <main className={styles.loginShell}>
      <section className={`${styles.loginCard} ${styles.accessDeniedCard}`}>
        <div className={styles.loginCopy}>
          <div className={styles.loginBadge}>
            <LockKeyhole aria-hidden size={16} />
            접근 권한 확인
          </div>
          <h1>권한이 없습니다</h1>
          <p>{session.user.email} 계정은 이 워크스페이스에 접근할 수 없습니다.</p>
        </div>
        <div className={styles.loginForm}>
          <div className={styles.loginFormHeader}>
            <LockKeyhole aria-hidden size={18} />
            <div>
              <h2>접근 차단</h2>
              <span>관리자에게 워크스페이스 초대를 요청하세요.</span>
            </div>
          </div>
          <DataState
            action={{ label: "다른 계정으로 로그인", onClick: onSignOut }}
            compact
            description="초대된 계정으로 다시 로그인하거나 관리자에게 워크스페이스 초대를 요청하세요."
            title="권한 확인이 필요합니다"
            tone="forbidden"
          />
        </div>
      </section>
    </main>
  );
}
