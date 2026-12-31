# Stock Dashboard

Next.js · React · TypeScript로 만든 로컬 시세 대시보드입니다. 시작 화면에서 관리자, 멤버, 읽기 전용 역할 중 하나를 선택합니다. 시세와 뉴스는 예시이며, 히트맵은 실제 시장 정보를 담지 않은 샘플 SVG입니다.

## 실행
Node.js 22 및 npm 사용. 의존성을 설치한 뒤 http://127.0.0.1:3000 에서 확인합니다.

~~~sh
npm ci --ignore-scripts
npm run dev
~~~

빌드는 npm run build, 타입 검사는 npm run typecheck로 실행합니다.

- app: 메인 화면과 스타일
- components/stock-board: 관심종목, 일정, 히트맵, 알림, 리포트, 설정
- hooks/stock-board: 화면 상태와 사용자 작업
- lib/stock-board/api: 데모용 응답과 데이터 상태 처리

실제 인증, 메시지 발송, 외부 데이터 수집 및 사용자 간 동기화는 제공하지 않습니다. 저장 공간은 브라우저에만 있습니다. 민감한 데이터를 입력하거나 운영 서비스에 그대로 사용하지 마세요.
