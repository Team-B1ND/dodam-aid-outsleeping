# dodam-aid-outsleeping

도담 앱 WebView 안에서 도는 외박 관리 화면. React + TypeScript + Vite, 패키지 매니저는 pnpm.

## 시작하기

```bash
pnpm install
cp .env.example .env   # VITE_API_URL, VITE_CLIENT_ID 채우기
pnpm dev
```

| 스크립트 | 설명 |
| --- | --- |
| `pnpm dev` | 개발 서버 (도담 API는 `vite.config.ts`의 proxy로 우회) |
| `pnpm build` | `tsc -b` 타입 체크 후 `vite build` |
| `pnpm lint` | ESLint (flat config) |
| `pnpm preview` | 빌드 결과 미리보기 |

## 인증

도담 앱이 WebView URL 쿼리(`?token=`)로 액세스 토큰을 넘겨준다. `src/main.tsx`가 이를
받아 저장하고, 만료되면 `src/components/AccessTokenBridge`가 브리지로 새 토큰을 요청한다.
API 호출은 `src/api/client.ts`의 `apiClient`를 쓰면 토큰 첨부와 재시도가 자동으로 붙는다.

## 배포

`v*` 태그를 푸시하면 `.github/workflows/release.yml`이 빌드해 `dist.zip` 릴리스와
GitHub Pages 배포를 만든다. `VITE_API_URL`, `VITE_CLIENT_ID`는 저장소 시크릿으로 넣는다.

## 구조

`dodamdodam-web`의 교사용 외박 관리 화면(`features/manage-out-sleeping`)을 이 앱에 맞게 옮긴 것이다.
react-query·Tailwind 대신 커스텀 훅과 CSS를 쓴다.

```
src/
  api/        client(토큰·재시도) · error · jwt · token · paging
  types/      outSleeping.ts   외박 타입과 REST 호출 (/out-sleeping)
  hooks/      useOutSleepingApplications  하루치 목록 조회
              useOutSleepingActions       승인 · 거절 · 되돌리기 · 일괄 처리
  components/ PageShell · PullToRefreshList · Dialog · DenyDialog
              LoadingSpinner · NoPermission · AccessTokenBridge
  pages/outSleeping/   목록 화면과 상세 다이얼로그
```

서버가 하루치를 페이지로 나눠 주므로 `api/paging.ts`가 `hasNext`를 따라 끝까지 이어 받고,
목록은 대기중 → 승인 → 거절 순으로 세워 처리할 신청이 위로 오게 한다.
