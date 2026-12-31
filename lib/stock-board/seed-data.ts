import type { EarningsEvent, IndexItem, MacroItem, NewsItem, StockMarket } from "@/types/stock-board";

export const STOCK_PROFILE_MAP: Record<string, { category: string; market: StockMarket; name: string }> = {
  AAPL: { category: "빅테크", market: "미장", name: "Apple Inc." },
  TSLA: { category: "전기차", market: "미장", name: "Tesla, Inc." },
  NVDA: { category: "AI·반도체", market: "미장", name: "NVIDIA Corp." },
  MSFT: { category: "빅테크", market: "미장", name: "Microsoft Corp." },
  GOOGL: { category: "인터넷", market: "미장", name: "Alphabet Inc." },
  AMZN: { category: "커머스", market: "미장", name: "Amazon.com Inc." },
  삼성전자: { category: "반도체", market: "국장", name: "Samsung Electronics" },
  SK하이닉스: { category: "AI·반도체", market: "국장", name: "SK Hynix" },
  카카오: { category: "플랫폼", market: "국장", name: "Kakao Corp." },
  NAVER: { category: "인터넷", market: "국장", name: "NAVER Corp." },
};

export const NEWS_TEMPLATES = [
  "{name}, 실적 발표 기대감에 투자 심리 개선",
  "{name}, 신규 사업 확대 소식에 관심 집중",
  "애널리스트, {name} 목표주가 상향 조정",
  "{name}, 차세대 제품 공개 기대감 부각",
  "{name}, 자사주 매입 계획 발표",
  "공급망 완화에 {name} 수익성 개선 기대",
  "{name}, 경쟁 심화 속 점유율 방어 주목",
  "{name}, 단기 조정 이후 반등 시도",
];

export const SAMPLE_NEWS: NewsItem[] = [
  {
    title: "미 연준, 금리 동결 기조 유지 가능성 확대",
    source: "데모 뉴스",
    time: "오전 7:45",
    summary:
      "연준 위원들의 발언이 대체로 신중한 톤을 유지하면서 성장주 중심의 투자 심리가 다시 개선되고 있습니다.",
  },
  {
    title: "국제유가, 중동 리스크 완화 기대에 소폭 하락",
    source: "데모 뉴스",
    time: "오전 6:30",
    summary:
      "WTI 기준 유가는 장중 변동성에도 불구하고 공급 우려가 다소 완화되며 안정적인 흐름을 보였습니다.",
  },
  {
    title: "AI 반도체 수요 기대 지속, 국내 반도체주 강세",
    source: "데모 뉴스",
    time: "오전 9:10",
    summary:
      "대형주 중심의 수급이 반도체 섹터로 쏠리며 관련 종목 전반의 탄력이 유지되는 분위기입니다.",
  },
  {
    title: "코스피, 외국인 매수세에 2,700선 재도전",
    source: "데모 뉴스",
    time: "오후 3:35",
    summary:
      "반도체와 2차전지의 엇갈린 흐름 속에서 대형 수출주가 지수 반등을 주도했습니다.",
  },
  {
    title: "비트코인, ETF 자금 유입에 강보합권 유지",
    source: "데모 뉴스",
    time: "오전 5:20",
    summary:
      "위험자산 선호 회복과 함께 크립토 시장도 안정적인 흐름을 이어가고 있습니다.",
  },
];

export const INITIAL_INDICES: IndexItem[] = [
  { name: "KOSPI", value: "2,712.43", change: "+0.84%", up: true },
  { name: "KOSDAQ", value: "865.12", change: "-0.21%", up: false },
  { name: "S&P 500", value: "5,210.77", change: "+0.53%", up: true },
  { name: "NASDAQ", value: "16,420.50", change: "+0.91%", up: true },
  { name: "Nikkei 225", value: "38,950.20", change: "-0.34%", up: false },
  { name: "USD/KRW", value: "1,365.40", change: "+0.12%", up: true },
];

export const MACRO_ITEMS: MacroItem[] = [
  {
    basis: "NYMEX · 배럴",
    category: "원자재",
    change: "-0.8%",
    label: "WTI 유가",
    note: "인플레 압력 완화 쪽",
    status: "risk-on",
    value: "$78.42",
  },
  {
    basis: "미국채 · 연율",
    category: "금리",
    change: "-3bp",
    label: "미 10년물",
    note: "성장주 밸류 부담 완화",
    status: "risk-on",
    value: "4.28%",
  },
  {
    basis: "DXY · 포인트",
    category: "환율",
    change: "+0.12%",
    label: "달러 인덱스",
    note: "강달러 지속 여부 확인",
    status: "neutral",
    value: "104.6",
  },
  {
    basis: "CBOE · 포인트",
    category: "변동성",
    change: "-2.1%",
    label: "VIX",
    note: "위험선호 회복 신호",
    status: "risk-on",
    value: "14.8",
  },
  {
    basis: "FOMC 목표 범위",
    category: "금리",
    change: "5.25~5.50%",
    label: "연준 기준금리",
    note: "동결 구간, 인하 시점 주목",
    status: "neutral",
    value: "동결",
  },
  {
    basis: "COMEX · 온스",
    category: "원자재",
    change: "+0.4%",
    label: "금",
    note: "안전자산 수요 체크",
    status: "risk-off",
    value: "$2,345",
  },
  {
    basis: "BTC/USD",
    category: "크립토",
    change: "+1.8%",
    label: "비트코인",
    note: "위험자산 선호 확인",
    status: "risk-on",
    value: "$68,420",
  },
  {
    basis: "ETH/USD",
    category: "크립토",
    change: "+1.2%",
    label: "이더리움",
    note: "크립토 베타 흐름 체크",
    status: "risk-on",
    value: "$3,520",
  },
  {
    basis: "COMEX · 온스",
    category: "원자재",
    change: "+0.7%",
    label: "은",
    note: "귀금속·산업 수요 동시 확인",
    status: "neutral",
    value: "$29.8",
  },
  {
    basis: "COMEX · 파운드",
    category: "원자재",
    change: "-0.5%",
    label: "구리",
    note: "경기민감 원자재 흐름",
    status: "risk-off",
    value: "$4.62",
  },
];

export const EARNINGS_EVENTS: EarningsEvent[] = [
  {
    calendarDateKey: "2026-04-30",
    company: "Microsoft",
    date: "4/29",
    market: "미장",
    symbol: "MSFT",
    timeByZone: { KST: "4/30 05:30 예정", NY: "4/29 16:30 예정", UTC: "4/29 20:30 예정" },
  },
  {
    calendarDateKey: "2026-05-02",
    company: "Apple",
    date: "5/1",
    market: "미장",
    symbol: "AAPL",
    timeByZone: { KST: "5/2 05:30 예정", NY: "5/1 16:30 예정", UTC: "5/1 20:30 예정" },
  },
  {
    calendarDateKey: "2026-05-02",
    company: "Amazon",
    date: "5/1",
    market: "미장",
    symbol: "AMZN",
    timeByZone: { KST: "5/2 05:00 예정", NY: "5/1 16:00 예정", UTC: "5/1 20:00 예정" },
  },
  {
    calendarDateKey: "2026-04-30",
    company: "삼성전자",
    date: "4/30",
    market: "국장",
    symbol: "005930",
    timeByZone: { KST: "4/30 08:40 예정", NY: "4/29 19:40 예정", UTC: "4/29 23:40 예정" },
  },
  {
    calendarDateKey: "2026-05-02",
    company: "SK하이닉스",
    date: "5/2",
    market: "국장",
    symbol: "000660",
    timeByZone: { KST: "시간 미정", NY: "시간 미정", UTC: "시간 미정" },
  },
];
