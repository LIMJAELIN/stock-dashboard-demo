"use client";

import { Database, LogOut, MessageCircle, RefreshCw, ServerCog, SlidersHorizontal, UsersRound } from "lucide-react";
import { useState } from "react";
import { REFRESH_INTERVAL_OPTIONS } from "@/lib/stock-board/constants";
import { canUseWorkspaceAction, formatWorkspaceRole } from "@/lib/stock-board/permissions";
import type {
  ActivityLogEntry,
  ApiResourceState,
  AuthSession,
  DefaultMarket,
  EarningsTimeZone,
  MarketColorMode,
  ThemeMode,
  UserSettings,
} from "@/types/stock-board";
import styles from "../stock-board.module.css";
import { ActionButton } from "../ui/ActionButton";
import { CustomSelect } from "../ui/CustomSelect";
import { DataState } from "../ui/DataState";

type SettingsViewProps = {
  activityLog: ActivityLogEntry[];
  activityLogState: ApiResourceState;
  onRefresh: () => void;
  onRetryData: () => void;
  onSignOut: () => void;
  onUpdateSettings: (settings: Partial<UserSettings>) => void;
  resourceState: ApiResourceState;
  session: AuthSession;
  settings: UserSettings;
};

const TIME_ZONE_OPTIONS: { label: string; value: EarningsTimeZone }[] = [
  { label: "KST", value: "KST" },
  { label: "뉴욕", value: "NY" },
  { label: "UTC", value: "UTC" },
];

const MARKET_OPTIONS: { label: string; value: DefaultMarket }[] = [
  { label: "전체", value: "전체" },
  { label: "미장", value: "미장" },
  { label: "국장", value: "국장" },
];

const THEME_OPTIONS: { label: string; value: ThemeMode }[] = [
  { label: "다크 모드", value: "dark" },
  { label: "라이트 모드", value: "light" },
];

const MARKET_COLOR_OPTIONS: { label: string; value: MarketColorMode }[] = [
  { label: "시장별 자동", value: "auto" },
  { label: "US 기준", value: "us" },
  { label: "KR 기준", value: "kr" },
];

function formatActivityTime(value: string) {
  return new Date(value).toLocaleString("ko-KR", {
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    month: "2-digit",
  });
}

function formatSessionExpiry(value: number) {
  return new Date(value).toLocaleString("ko-KR", {
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    month: "2-digit",
  });
}

export function SettingsView({
  activityLog,
  activityLogState,
  onRefresh,
  onRetryData,
  onSignOut,
  onUpdateSettings,
  resourceState,
  session,
  settings,
}: SettingsViewProps) {
  const [savedAt, setSavedAt] = useState<Date | null>(null);
  const canManageWorkspaceSettings = canUseWorkspaceAction(session.user.role, "manageWorkspaceSettings");

  const updateSettings = (nextSettings: Partial<UserSettings>) => {
    onUpdateSettings(nextSettings);
    setSavedAt(new Date());
  };

  const updateWorkspaceSettings = (nextSettings: Partial<UserSettings>) => {
    if (!canManageWorkspaceSettings) {
      return;
    }

    updateSettings(nextSettings);
  };

  return (
    <section className={styles.view}>
      <div className={styles.viewHeader}>
        <div>
          <h1>설정</h1>
          <div className={styles.viewDescription}>
            갱신 주기, 시간대, 디스코드 전송 채널처럼 운영에 필요한 값을 미리 정리합니다.
          </div>
        </div>
        <ActionButton icon={<RefreshCw aria-hidden size={16} />} onClick={onRefresh}>
          데이터 갱신
        </ActionButton>
      </div>

      {resourceState.errorMessage && (
        <DataState
          action={{ label: "다시 시도", onClick: onRetryData }}
          description={resourceState.errorMessage}
          title="설정 데이터를 불러오지 못했습니다"
          tone="error"
        />
      )}

      <div className={styles.settingsGrid}>
        <div className={styles.panel}>
          <div className={styles.settingsSectionHeader}>
            <h3 className={styles.sectionTitle}>개인 화면 기본값</h3>
            {savedAt && (
              <span className={styles.settingsSavedState}>
                저장됨 {savedAt.toLocaleTimeString("ko-KR", { hour: "2-digit", minute: "2-digit", second: "2-digit" })}
              </span>
            )}
          </div>
          <div className={styles.settingsSectionStack}>
            <section className={styles.settingsSectionBlock}>
              <div>
                <strong>화면 표시</strong>
                <span>개인별로 보는 방식만 바뀝니다.</span>
              </div>
              <div className={styles.settingsForm}>
                <label>
                  <span>화면 테마</span>
                  <CustomSelect
                    ariaLabel="화면 테마 선택"
                    onChange={(value) => updateSettings({ themeMode: value as ThemeMode })}
                    options={THEME_OPTIONS}
                    value={settings.themeMode}
                  />
                </label>

                <label>
                  <span>등락 색상</span>
                  <CustomSelect
                    ariaLabel="등락 색상 규칙 선택"
                    onChange={(value) => updateSettings({ marketColorMode: value as MarketColorMode })}
                    options={MARKET_COLOR_OPTIONS}
                    value={settings.marketColorMode}
                  />
                </label>

                <label>
                  <span>기본 시장</span>
                  <CustomSelect
                    ariaLabel="기본 시장 선택"
                    onChange={(value) => updateSettings({ defaultMarket: value as DefaultMarket })}
                    options={MARKET_OPTIONS}
                    value={settings.defaultMarket}
                  />
                </label>
              </div>
            </section>

            <section className={styles.settingsSectionBlock}>
              <div>
                <strong>운영 기본값</strong>
                <span>
                  {canManageWorkspaceSettings
                    ? "공유 워크스페이스와 알림 동작에 영향을 줍니다."
                    : "관리자만 수정할 수 있습니다."}
                </span>
              </div>
              <div className={styles.settingsForm}>
                <label>
                  <span>어닝 시간대</span>
                  <CustomSelect
                    ariaLabel="어닝 시간대 선택"
                    disabled={!canManageWorkspaceSettings}
                    onChange={(value) => updateWorkspaceSettings({ timeZone: value as EarningsTimeZone })}
                    options={TIME_ZONE_OPTIONS}
                    value={settings.timeZone}
                  />
                </label>

                <label>
                  <span>시세 갱신 주기</span>
                  <CustomSelect
                    ariaLabel="시세 갱신 주기 선택"
                    disabled={!canManageWorkspaceSettings}
                    onChange={(value) => updateWorkspaceSettings({ refreshIntervalMs: Number(value) })}
                    options={REFRESH_INTERVAL_OPTIONS.map((option) => ({
                      label: option.label,
                      value: String(option.value),
                    }))}
                    value={String(settings.refreshIntervalMs)}
                  />
                </label>

                <label className={styles.settingsWide}>
                  <span>디스코드 채널</span>
                  <input
                    className={`${styles.input} ${!canManageWorkspaceSettings ? styles.inputLocked : ""}`}
                    disabled={!canManageWorkspaceSettings}
                    onChange={(event) => updateWorkspaceSettings({ discordChannel: event.target.value })}
                    placeholder="#market-briefing"
                    value={settings.discordChannel}
                  />
                </label>
              </div>
              {!canManageWorkspaceSettings && (
                <div className={styles.permissionNotice}>운영 기본값 변경은 관리자에게 요청해야 합니다.</div>
              )}
            </section>
          </div>
        </div>

        <div className={styles.panel}>
          <h3 className={styles.sectionTitle}>계정과 공용 워크스페이스</h3>
          <div className={styles.accountCard}>
            <UsersRound aria-hidden size={18} />
            <div>
              <span>{session.workspace.name}</span>
              <strong>{session.user.name}</strong>
              <em>
                {session.user.email} · {formatWorkspaceRole(session.user.role)}
              </em>
              <em>세션 만료 {formatSessionExpiry(session.expiresAt)}</em>
            </div>
            <ActionButton icon={<LogOut aria-hidden size={16} />} onClick={onSignOut}>
              로그아웃
            </ActionButton>
          </div>
          <div className={styles.sharedDataNote}>
            로그인 계정은 접속 권한과 개인 설정에만 사용합니다. 관심종목, 수동 일정, 리포트, 히트맵은 이
            워크스페이스의 공용 데이터로 저장합니다.
          </div>
        </div>

        <div className={styles.panel}>
          <h3 className={styles.sectionTitle}>최근 변경 이력</h3>
          <div className={styles.activityList}>
            {activityLog.slice(0, 6).map((activity) => (
              <div className={styles.activityItem} key={activity.id}>
                <div>
                  <strong>{activity.description}</strong>
                  <span>
                    {activity.actorName} · {formatActivityTime(activity.createdAt)}
                  </span>
                </div>
                <em>{activity.target}</em>
              </div>
            ))}
            {activityLogState.errorMessage ? (
              <DataState
                action={{ label: "다시 시도", onClick: onRetryData }}
                compact
                description={activityLogState.errorMessage}
                title="변경 이력을 불러오지 못했습니다"
                tone="error"
              />
            ) : activityLog.length === 0 ? (
              <DataState
                compact
                description="공용 일정이나 관심종목 변경이 생기면 이 영역에 최근 작업 순서대로 표시됩니다."
                title="아직 기록된 변경 이력이 없습니다"
                tone="empty"
              />
            ) : null}
          </div>
        </div>

        <div className={styles.panel}>
          <h3 className={styles.sectionTitle}>운영 연결 상태</h3>
          <div className={styles.integrationList}>
            <div>
              <ServerCog aria-hidden size={17} />
              <strong>API 서버</strong>
              <span>공용 데이터와 개인 설정을 분리해서 관리합니다.</span>
            </div>
            <div>
              <Database aria-hidden size={17} />
              <strong>DB 저장</strong>
              <span>관심종목, 일정, 리포트 히스토리, 알림 규칙 저장</span>
            </div>
            <div>
              <MessageCircle aria-hidden size={17} />
              <strong>디스코드 봇</strong>
              <span>히트맵 이미지 업로드와 리포트 전송 worker 연결</span>
            </div>
            <div>
              <SlidersHorizontal aria-hidden size={17} />
              <strong>사용자 설정</strong>
              <span>계정별 화면 설정과 알림 선호도를 유지합니다.</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
