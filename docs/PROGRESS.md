# 📋 [오늘장보기] 프로젝트 인수인계 및 진행 내역 지침서 (PROGRESS.md)

> **문서 버전**: v1.7.0  
> **최종 갱신일**: 2026년 12월 7일  
> **프로젝트 경로**: `<workspace>/groceryShopping` (예: `d:\workspace\groceryShopping`, `c:\dev\workspace\groceryShopping` 등 PC별 클론 경로)  
> **Git 원격 저장소**: `https://github.com/poby26/groceryShopping.git` (기본 브랜치: `master`, 로그인 계정: `poby26`)  
> **문서 목적**: 사무실, 자택 등 서로 다른 PC의 **Antigravity 에이전트**가 프로젝트 컨텍스트를 즉시 100% 복원하여 끊김 없이 작업을 이어가도록 안내하며, **사용자**가 프로젝트 진행 현황과 아키텍처를 한눈에 확인할 수 있도록 지원합니다.

---

## 📌 1. 프로젝트 개요 (Project Overview)

- **앱 명칭**: **오늘장보기 (스마트 장보기 플래너)**
- **서비스 성격**: 장보러 가기 전 구매할 품목과 예상 금액을 정리하고, 마트에서 실시간으로 품목을 체크하며 실제 판매가·할인가·결제 금액을 기록·관리하는 React Native(Expo) 모바일 앱 (Android / iOS / Web 크로스 플랫폼 지원)
- **기술 스택**:
  - **Core**: Expo SDK 58 (`~58.0.26`), React 19.3, React Native 0.88.1, TypeScript `~6.0.3`
  - **Navigation**: Expo Router (`~58.0.32`) + 중앙 흐름·탭 관리 모듈(`src/navigation/`)
  - **State & Storage**: Zustand (`^5.1.0`) + `@react-native-async-storage/async-storage` (`2.2.0`)
  - **Typography & Icons**: `@expo-google-fonts/noto-sans-kr`, `@expo-google-fonts/red-hat-mono`, `@expo/vector-icons` (MaterialIcons)
  - **Web Support**: `react-native-web`, `react-dom` (Metro 번들러 기반 웹 실행 지원)
- **개발 디렉터리 구조**:
  ```text
  groceryShopping/
  ├── AGENTS.md                            # Antigravity 에이전트 프로젝트 규칙 (한국어)
  ├── README.md                            # 프로젝트 소개 및 설치/실행 가이드
  ├── app.json                             # Expo 앱 설정 (오늘장보기, Android/iOS/Web, EAS 프로젝트 ID)
  ├── eas.json                             # EAS Build/Submit 프로필 설정 (preview APK 등)
  ├── package.json                         # 의존성 및 실행 스크립트 (main: expo-router/entry)
  ├── docs/
  │   └── PROGRESS.md                      # [본 문서] 프로젝트 인수인계 및 진행 내역서
  └── src/
      ├── navigation/                      # 프로그램 흐름 및 탭·라우트 중앙 관리
      │   ├── routes.ts                    # ROUTES 상수 및 TAB_ITEMS(홈/히스토리) 정의
      │   └── useAppFlow.ts                # 화면 전환·탭 이동·장보기 시작/완료 흐름 제어 훅
      ├── app/                             # Expo Router 화면 라우트 (UI 렌더링 전담)
      │   ├── index.tsx                    # 루트('/') 진입 → ROUTES.HOME('/tabs') 리다이렉트
      │   ├── _layout.tsx                  # 루트 레이아웃 (폰트 로드, SplashScreen, Stack 정의)
      │   ├── tabs/                        # 하단 탭 그룹
      │   │   ├── _layout.tsx              # TAB_ITEMS 기반 하단 탭 바 구성
      │   │   ├── index.tsx                # 홈 화면 (지출 요약, 새 장보기 작성, 예정 목록)
      │   │   └── history.tsx              # 장보기 이력 화면 (전체/주간/월간/연간 필터)
      │   ├── create/
      │   │   └── index.tsx                # 장보기 목록 작성 / 수정 화면
      │   ├── shopping/[id].tsx            # 장보기 진행 화면 (체크리스트, 정산 기록)
      │   └── history/[id].tsx             # 장보기 상세 영수증 화면
      ├── components/
      │   ├── ui/                          # 공통 UI 컴포넌트 (Button, Card, InputField, SegmentedTabs, AppHeader)
      │   └── shopping/                    # 장보기 진행 모달 (ItemPriceModal, AddItemModal)
      ├── data/
      │   └── seedData.ts                  # 개발 확인용 샘플 데이터 (배포 전 제거 예정, 격리 관리)
      ├── store/
      │   └── useGroceryStore.ts           # Zustand + AsyncStorage 영속화 스토어
      ├── theme/
      │   └── tokens.ts                    # Stitch 디자인 시스템 토큰 (컬러, 타이포, 간격, 라운드)
      ├── types/
      │   └── grocery.ts                   # 도메인 모델 (ShoppingList, ShoppingItem, 통계 인터페이스)
      └── utils/
          ├── alert.ts                     # 모바일(Alert.alert) / 웹(window.alert·confirm) 공용 알림 유틸
          ├── calculations.ts              # 예상/실제 금액, 체크 합계, 주간/월간/연간 통계 계산
          └── format.ts                    # 원화, 할인, 한국어 날짜/시간, 숫자 파싱 유틸
  ```

---

## 🎨 1-1. 화면 기획 및 UI 생성 파이프라인 (Google Stitch & MCP Workflow)

본 프로젝트는 기획부터 컴포넌트 설계, 화면 구현까지 **Google Stitch**와 **MCP(Model Context Protocol)** 연동을 기반으로 구축되었습니다.

- **Stitch 프로젝트**: `스마트 장보기 플래너` (`projects/1286837208810951354`)
- **디자인 시스템**: `오늘장보기 - Design System` (`assets/canvas_node_node_16672908794440105585`)
  - **디자인 스타일**: *Modern Utility + Warm Botanical Minimalism* (라이트 모드 중심, 그림자/블러 없이 톤 계층 + 1px 저대비 외곽선)
  - **핵심 컬러**: Primary `#005639` (보태니컬 그린), Secondary `#9E4300` (테라코타 오렌지), Surface `#F4FBF4`, Surface Lowest `#FFFFFF`, Outline Variant `#BFC9C1`
  - **타이포그래피**: `Noto Sans KR` (기본) + `Red Hat Mono` (보조 수치), 모든 금액·수량·날짜에 `tabular-nums` 적용
- **Stitch 화면 ↔ 앱 라우트 매핑 (5개 화면 + 2개 모달)**:

| Stitch 화면명 | Screen ID | 앱 라우트 파일 | 주요 역할 |
| :--- | :--- | :--- | :--- |
| `홈 - 오늘장보기` | `node_15236273331104572632` | [`src/app/tabs/index.tsx`](file:///c:/dev/workspace/groceryShopping/src/app/tabs/index.tsx) | 주간/월간/연간 요약, 새 장보기 작성, 예정 목록 |
| `장보기 목록 작성` | `node_12967649652847261007` | [`src/app/create/index.tsx`](file:///c:/dev/workspace/groceryShopping/src/app/create/index.tsx) | 장보기 이름, 품목 추가/삭제, 예상 총액 |
| `장보기 진행` | `node_8595984325034494641` | [`src/app/shopping/[id].tsx`](file:///c:/dev/workspace/groceryShopping/src/app/shopping/[id].tsx) | 체크리스트, 실구매가/새 품목 모달, 결제 정산 |
| `장보기 이력` | `node_11714906081935503311` | [`src/app/tabs/history.tsx`](file:///c:/dev/workspace/groceryShopping/src/app/tabs/history.tsx) | 전체/주간/월간/연간 완료 이력 조회 |
| `장보기 상세` | `node_1249847352511554731` | [`src/app/history/[id].tsx`](file:///c:/dev/workspace/groceryShopping/src/app/history/[id].tsx) | 영수증 요약 및 구매/미구매 품목 상세 |

- **향후 신규 화면 추가 및 디자인 수정 시 표준 워크플로우**:
  1. Google Stitch에서 화면/컴포넌트 기획 및 디자인 스펙 확인 (MCP `get_screen`, `download_file` 활용)
  2. [`src/theme/tokens.ts`](file:///c:/dev/workspace/groceryShopping/src/theme/tokens.ts) 토큰과 [`src/components/ui/`](file:///c:/dev/workspace/groceryShopping/src/components/ui) 공통 컴포넌트를 우선 재사용하여 구현
  3. 화면 이동은 반드시 [`src/navigation/routes.ts`](file:///c:/dev/workspace/groceryShopping/src/navigation/routes.ts) 및 [`src/navigation/useAppFlow.ts`](file:///c:/dev/workspace/groceryShopping/src/navigation/useAppFlow.ts)를 통해 연결
  4. `npx tsc --noEmit` 및 웹/모바일 번들 빌드 검증 후 `docs/PROGRESS.md` 갱신

---

## 🚨 2. 에이전트 핵심 행동 수칙 (Agent Core Rules)

다른 PC의 Antigravity 에이전트는 작업을 시작할 때 **다음 규칙을 반드시 준수**해야 합니다:

1. **사전 계획 제시 및 사용자 승인 필수 (Work Protocol & Planning)**
   - 실제 파일 수정이나 코드 변경에 착수하기 전에, **어떻게 작업을 진행할 것인지에 대한 구체적인 계획을 먼저 한국어로 제시**하고 사용자의 확인 및 승인을 받은 뒤에 진행합니다.
2. **기본 언어는 한국어 유지 (Language & Communication)**
   - 모든 대화, 설명, 코드 주석, 문서는 **한국어(Korean)**를 기본으로 유지합니다.
3. **중앙 흐름 및 라우팅 원칙 준수**
   - 화면 컴포넌트 내부에서 `useRouter()`나 경로 문자열(`'/tabs/...'`)을 직접 호출하지 않고, 반드시 [`useAppFlow`](file:///c:/dev/workspace/groceryShopping/src/navigation/useAppFlow.ts)를 통해 화면 전환 및 탭 이동을 처리합니다.
4. **Expo 공식 권장 방식 및 샘플 데이터 격리 유지**
   - 패키지 추가 시 `npx expo install <package>`를 사용하며, `ios/`·`android/` 폴더를 수동 생성하지 않습니다.
   - [`src/data/seedData.ts`](file:///c:/dev/workspace/groceryShopping/src/data/seedData.ts)의 샘플 데이터는 비즈니스 로직과 결합하지 않고 격리 상태를 유지합니다.
5. **작업 완료 전 타입 및 빌드 검증 필수**
   - 코드 변경 후에는 반드시 `npx tsc --noEmit` 및 관련 번들(`web` / `android`) 검증을 수행해 오류가 0건임을 확인합니다.

---

## ⚙️ 3. 핵심 아키텍처 및 기술 규격 (Architecture & Decisions)

| 영역 | 구현 방식 및 설계 의도 | 관련 파일 |
| :--- | :--- | :--- |
| **중앙 흐름 & 탭 관리** | `ROUTES` 상수와 `TAB_ITEMS` 배열을 분리하고, `useAppFlow()` 훅이 탭 전환(`switchTab`, `goHomeTab`, `goHistoryTab`)과 주요 흐름(`startShoppingFlow`, `completeShoppingFlow`)을 전담 | [`routes.ts`](file:///c:/dev/workspace/groceryShopping/src/navigation/routes.ts), [`useAppFlow.ts`](file:///c:/dev/workspace/groceryShopping/src/navigation/useAppFlow.ts) |
| **로컬 저장소 영속화** | 서버 동기화 전 단계로 기기 내 오프라인 동작을 보장하기 위해 `Zustand` + `AsyncStorage` (`oneul-jangbogi-storage-v1`) 적용 | [`useGroceryStore.ts`](file:///c:/dev/workspace/groceryShopping/src/store/useGroceryStore.ts) |
| **정산 & 통계 계산** | 주간(월요일 00:00 시작)·월간·연간 기간 판정, 체크 품목 합산, 전월 대비 증감, 최다 방문 장소, 연간 월별 그룹핑을 순수 함수로 분리 | [`calculations.ts`](file:///c:/dev/workspace/groceryShopping/src/utils/calculations.ts) |
| **모바일 / 웹 Alert 호환** | `react-native-web`에서 `Alert.alert`가 동작하지 않는 문제를 해결하기 위해 `Platform.OS === 'web'`일 때 `window.alert`/`window.confirm`으로 자동 분기 | [`alert.ts`](file:///c:/dev/workspace/groceryShopping/src/utils/alert.ts) |
| **샘플 데이터 격리** | 초기 확인용 예시 데이터(`ENABLE_SEED_DATA = false`)를 단일 파일로 격리. 필요 시 플래그 전환만으로 켜거나 파일 삭제 후 스토어 초기값을 `[]`로 정리 가능 | [`seedData.ts`](file:///c:/dev/workspace/groceryShopping/src/data/seedData.ts) |

---

## 🏆 4. 현재까지 완료된 작업 상세 내역 (Completed Progress)

### ✅ [1단계] Stitch MCP 분석 및 Expo TypeScript 프로젝트 초기 세팅 완료
- Stitch MCP로 `스마트 장보기 플래너` 디자인 시스템 및 5개 화면 스펙을 추출·분석했습니다.
- Expo SDK 58 (`blank-typescript`) 템플릿 초기화 후 `expo-router`, `zustand`, `@react-native-async-storage/async-storage`, `@expo/vector-icons`, `@expo-google-fonts/noto-sans-kr`, `@expo-google-fonts/red-hat-mono`를 설치했습니다.
- [`app.json`](file:///c:/dev/workspace/groceryShopping/app.json)에 앱명(`오늘장보기`), Android/iOS 패키지 식별자(`com.oneuljangbogi.app`), 라이트 모드 배경색(`#F4FBF4`)을 설정했습니다.

### ✅ [2단계] 디자인 시스템 토큰 및 공통 UI 컴포넌트 5종 구축 완료
- [`src/theme/tokens.ts`](file:///c:/dev/workspace/groceryShopping/src/theme/tokens.ts)에 Stitch 컬러, `Noto Sans KR`/`Red Hat Mono` 타이포그래피, `tabular-nums`, 4px 배수 `spacing`, `radius` 토큰을 구축했습니다.
- 공통 UI 컴포넌트 [`Button.tsx`](file:///c:/dev/workspace/groceryShopping/src/components/ui/Button.tsx), [`Card.tsx`](file:///c:/dev/workspace/groceryShopping/src/components/ui/Card.tsx), [`InputField.tsx`](file:///c:/dev/workspace/groceryShopping/src/components/ui/InputField.tsx), [`SegmentedTabs.tsx`](file:///c:/dev/workspace/groceryShopping/src/components/ui/SegmentedTabs.tsx), [`AppHeader.tsx`](file:///c:/dev/workspace/groceryShopping/src/components/ui/AppHeader.tsx)를 구현했습니다.

### ✅ [3단계] 도메인 모델, 로컬 저장소, 정산·통계 로직 및 샘플 데이터 구축 완료
- [`src/types/grocery.ts`](file:///c:/dev/workspace/groceryShopping/src/types/grocery.ts)에 `draft` → `ready` → `shopping` → `completed` 상태 모델과 통계 인터페이스를 정의했습니다.
- [`src/store/useGroceryStore.ts`](file:///c:/dev/workspace/groceryShopping/src/store/useGroceryStore.ts)에 목록 CRUD, 품목 추가, 실구매가 확정, 체크 해제, 정산 완료 및 `AsyncStorage` 영속화를 구현했습니다.
- [`src/utils/calculations.ts`](file:///c:/dev/workspace/groceryShopping/src/utils/calculations.ts) 및 [`src/utils/format.ts`](file:///c:/dev/workspace/groceryShopping/src/utils/format.ts)를 구현하고 단위 로직 검증을 통과했습니다.
- [`src/data/seedData.ts`](file:///c:/dev/workspace/groceryShopping/src/data/seedData.ts)에 격리된 초기 샘플 데이터를 적용했습니다.

### ✅ [4단계] 5개 핵심 화면 + 2개 모달 구현 완료
- **홈 / 이력 / 목록 작성·수정 / 장보기 진행 / 장보기 상세** 5개 화면을 구현했습니다.
- 장보기 진행 중 사용하는 [`ItemPriceModal.tsx`](file:///c:/dev/workspace/groceryShopping/src/components/shopping/ItemPriceModal.tsx)(실제 판매가·할인가 입력 시 최종 구매가 자동 계산) 및 [`AddItemModal.tsx`](file:///c:/dev/workspace/groceryShopping/src/components/shopping/AddItemModal.tsx)(즉석 품목 추가)를 구현했습니다.

### ✅ [5단계] 웹 브라우저 실행 지원 및 크로스 플랫폼 알림 보완 완료
- `react-native-web`, `react-dom`을 설치하고 [`app.json`](file:///c:/dev/workspace/groceryShopping/app.json)에 `"bundler": "metro"`를 추가하여 `npm run web` 실행 문제를 해결했습니다.
- [`src/utils/alert.ts`](file:///c:/dev/workspace/groceryShopping/src/utils/alert.ts)를 도입해 웹에서도 확인/안내 다이얼로그가 정상 동작하도록 보완했습니다.

### ✅ [6단계] 메인 흐름·탭 관리 모듈 분리 및 `(tabs)` → `tabs` 구조 개편 완료
- [`src/navigation/routes.ts`](file:///c:/dev/workspace/groceryShopping/src/navigation/routes.ts)와 [`src/navigation/useAppFlow.ts`](file:///c:/dev/workspace/groceryShopping/src/navigation/useAppFlow.ts)를 신설하여 화면 전환과 탭 이동을 중앙에서 관리하도록 리팩토링했습니다.
- `src/app/(tabs)` 폴더를 `src/app/tabs`로 변경하고, 루트 진입점 [`src/app/index.tsx`](file:///c:/dev/workspace/groceryShopping/src/app/index.tsx)(`<Redirect href={ROUTES.HOME} />`)를 추가했습니다.

### ✅ [7단계] 전체 소스 파일(24개) 한국어 상세 주석 작성 및 빌드 검증 완료
- `src/` 하위 전체 24개 파일에 파일 상단 `@file`/`@description`, JSDoc, 핵심 비즈니스 로직 인라인 주석을 한국어로 작성했습니다.
- `npx tsc --noEmit` (타입 에러 0건), `npx expo export --platform web` (933 modules), `npx expo export --platform android` (1,259 modules) 모두 정상 통과를 확인했습니다.

### ✅ [8단계] 모바일 가독성 개선을 위한 전역 글자 크기 상향 완료
- [`src/theme/tokens.ts`](file:///c:/dev/workspace/groceryShopping/src/theme/tokens.ts)의 `typography` 전체 토큰을 상향하여 최소 글자 크기를 `14px` 이상(`labelSm` 14px, `bodyMd`/`labelLg` 16px, `bodyLg` 17px, `titleMd` 18px, `titleLg` 20px, `headlineMd` 22px, `displayLgMobile` 32px)으로 키웠습니다.
- 커진 폰트에 맞춰 하단 탭 바([`tabs/_layout.tsx`](file:///c:/dev/workspace/groceryShopping/src/app/tabs/_layout.tsx), 라벨 13px / 높이 68px), [`Button.tsx`](file:///c:/dev/workspace/groceryShopping/src/components/ui/Button.tsx), [`InputField.tsx`](file:///c:/dev/workspace/groceryShopping/src/components/ui/InputField.tsx), [`SegmentedTabs.tsx`](file:///c:/dev/workspace/groceryShopping/src/components/ui/SegmentedTabs.tsx)의 최소 높이를 함께 보정했습니다.

### ✅ [9단계] 화면·컴포넌트 상세 주석 보강 및 신규 PC 개발 환경 복구 완료 (`0c71024`)
- `src/app/`(8개 파일) 및 `src/components/`(7개 파일) 총 15개 소스 파일에 대해 코드 로직 변경 없이 한국어 상세 주석(Props 규격, 상태·파생 데이터 흐름, 핸들러·예외 분기, UI 섹션 및 스타일 그룹)을 보강했습니다. (`npx tsc --noEmit` 타입 오류 0건 확인)
- 신규 PC 클론 환경에서 `package-lock.json` 기준 `npm ci`로 `expo@58.0.26` 포함 전체 의존성을 일치시켜 정상 동작을 검증했습니다.
- 다중 GitHub 계정 환경에서 발생하던 push 권한 오류(`403`) 원인을 파악해 Windows 자격 증명 관리자(`github.com` → `poby26`)를 정비했습니다.

### ✅ [10단계] 공통 스타일 및 반복 UI 컴포넌트 추출 리팩토링 완료
- [`src/theme/commonStyles.ts`](file:///c:/dev/workspace/groceryShopping/src/theme/commonStyles.ts)에 화면 공통 레이아웃·구분선·텍스트 색상 스타일을 통합했습니다.
- 반복되던 UI 패턴을 [`ScreenLayout.tsx`](file:///c:/dev/workspace/groceryShopping/src/components/ui/ScreenLayout.tsx), [`SectionHeader.tsx`](file:///c:/dev/workspace/groceryShopping/src/components/ui/SectionHeader.tsx), [`StatusBadge.tsx`](file:///c:/dev/workspace/groceryShopping/src/components/ui/StatusBadge.tsx), [`QuantityStepper.tsx`](file:///c:/dev/workspace/groceryShopping/src/components/ui/QuantityStepper.tsx), [`ModalSheet.tsx`](file:///c:/dev/workspace/groceryShopping/src/components/ui/ModalSheet.tsx) 5종 공통 컴포넌트로 분리했습니다.
- 5개 화면 및 2개 모달에서 중복 `StyleSheet`와 보일러플레이트를 제거해 각 파일의 스타일 코드를 절반 이상 축소했습니다.

### ✅ [11단계] 홈 화면 예정된 장보기 삭제 기능 구현 완료
- [`src/app/tabs/index.tsx`](file:///c:/dev/workspace/groceryShopping/src/app/tabs/index.tsx)의 예정된 장보기 카드 상단에 삭제 아이콘 버튼(`delete-outline`)을 추가하고, [`showConfirm`](file:///c:/dev/workspace/groceryShopping/src/utils/alert.ts) 확인 다이얼로그 후 `deleteList`가 실행되도록 연결했습니다.

### ✅ [12단계] 화면 세부 UX 보완 및 샘플 데이터 비활성화 완료
- **홈 ([`src/app/tabs/index.tsx`](file:///c:/dev/workspace/groceryShopping/src/app/tabs/index.tsx))**: 연간 요약 카드 제목을 `YYYY년 장보기 지출`로 통일했습니다.
- **목록 작성/수정 ([`src/app/create/index.tsx`](file:///c:/dev/workspace/groceryShopping/src/app/create/index.tsx))**: 담긴 품목이 없을 때(`items.length === 0`) 하단 `저장하기`·`장보기 시작` 버튼을 비활성화(`disabled`) 처리했습니다.
- **장보기 이력 ([`src/app/tabs/history.tsx`](file:///c:/dev/workspace/groceryShopping/src/app/tabs/history.tsx))**:
  - 이력 카드에 목록 전체 품목 수 대신 실제 구매 완료 수(`{purchasedCount}개 구매`)를 표시하도록 변경했습니다.
  - `'연간'` 탭에서도 월별 집계 카드 대신 전체·주간·월간과 동일한 개별 장보기 카드를 표시하도록 통일했습니다.
- **샘플 데이터 ([`src/data/seedData.ts`](file:///c:/dev/workspace/groceryShopping/src/data/seedData.ts))**: `ENABLE_SEED_DATA`를 `false`로 전환해 초기 샘플 데이터를 비활성화했습니다.

### ✅ [13단계] 공식 앱 아이콘 제작 및 EAS 빌드 환경 설정 완료
- [`assets/groceryShopping_icon.jpg`](file:///c:/dev/workspace/groceryShopping/assets/groceryShopping_icon.jpg)를 기반으로 앱 아이콘 및 에셋 PNG(`icon.png` 1024×1024, `android-icon-foreground.png` 안전 영역 72% + 외곽 24px 경계 블렌딩, `android-icon-background.png` `#A7C7A2`, `splash-icon.png` 둥근 모서리 투명 배경, `favicon.png` 48×48)를 생성하고 [`app.json`](file:///c:/dev/workspace/groceryShopping/app.json)에 반영했습니다.
- [`eas.json`](file:///c:/dev/workspace/groceryShopping/eas.json)을 구성(`preview` 프로필 Android `apk` 빌드 등)하고, Expo 계정(`poby26`, 프로젝트 `@poby26/oneul-jangbogi`) 연결(`eas init`)을 완료했습니다.

### ✅ [14단계] Android 실기 테스트 피드백 반영 (하단 탭 안전 영역 & 입력창 정렬)
- **하단 탭 바 ([`src/app/tabs/_layout.tsx`](file:///c:/dev/workspace/groceryShopping/src/app/tabs/_layout.tsx))**: `useSafeAreaInsets()`를 적용해 `height: 60 + Math.max(insets.bottom, 8)`, `paddingBottom: Math.max(insets.bottom, 8)`으로 동적 계산하여 Android 하단 시스템 홈 버튼 영역과 겹치는 현상을 해결했습니다.
- **공통 입력 필드 ([`src/components/ui/InputField.tsx`](file:///c:/dev/workspace/groceryShopping/src/components/ui/InputField.tsx))**: Android `TextInput`에서 고정 `lineHeight(24)`와 `includeFontPadding`으로 인해 placeholder 및 텍스트 상단이 잘리는 문제를 해결했습니다. (`fontFamily`/`fontSize`만 유지, `includeFontPadding: false`, `textAlignVertical: 'center'`, Android `paddingVertical: 0` 적용)
- `npx tsc --noEmit` 타입 오류 0건을 확인했습니다.

### ✅ [15단계] 숫자 입력 UX 개선 완료
- **숫자 입력 선행 `0` 방지 ([`src/utils/format.ts`](file:///c:/dev/workspace/groceryShopping/src/utils/format.ts), [`src/components/ui/InputField.tsx`](file:///c:/dev/workspace/groceryShopping/src/components/ui/InputField.tsx))**: `sanitizeNumericText` 유틸리티를 추가하고 `InputField`의 `numeric` 입력 시 `0500`·`00` 등의 불필요한 선행 `0`과 비숫자 문자를 자동 제거하도록 수정했습니다.
- **구매 금액 확인 모달 할인금액 초기 표시 개선 ([`src/components/shopping/ItemPriceModal.tsx`](file:///c:/dev/workspace/groceryShopping/src/components/shopping/ItemPriceModal.tsx))**: 할인금액이 `0`일 때 `'0'` 문자열 대신 빈 값(placeholder `'0'`)을 표시하도록 변경해 바로 금액을 입력하기 쉽게 개선했습니다.
- `npx tsc --noEmit` 타입 오류 0건을 확인했습니다.

### ✅ [16단계] 스플래시 화면 대표 이미지 적용 완료
- **스플래시 대표 이미지 보정 ([`assets/splash-icon.png`](file:///c:/dev/workspace/groceryShopping/assets/splash-icon.png))**: Android 12+ 원형 마스크 규격에 맞춰 `1024×1024` 투명 배경 중앙에 지름 `720px` 원형 배지로 클리핑해 재생성했습니다.
- **`expo-splash-screen` 플러그인 설정 ([`app.json`](file:///c:/dev/workspace/groceryShopping/app.json))**: `image: "./assets/splash-icon.png"`, `imageWidth: 200`, `resizeMode: "contain"`, `backgroundColor: "#F4FBF4"`를 등록하고 `npx expo config --type public` 및 `npx tsc --noEmit`으로 설정·타입을 검증했습니다.

### ✅ [17단계] 장보기 상세 화면 '완료 취소' 기능 추가 완료
- **스토어 ([`src/store/useGroceryStore.ts`](file:///c:/dev/workspace/groceryShopping/src/store/useGroceryStore.ts))**: `reopenShopping(listId)` 액션을 추가해 `'completed'` 상태를 `'shopping'`으로 되돌리고 정산 완료 전용 필드(`completedAt`, `actualPaidTotal`, `actualDiscountTotal`)를 초기화하도록 구현했습니다. (품목 체크 상태와 개별 입력 가격은 유지)
- **중앙 흐름 ([`src/navigation/useAppFlow.ts`](file:///c:/dev/workspace/groceryShopping/src/navigation/useAppFlow.ts))**: `reopenShoppingFlow(listId)`를 추가해 상태 복원 후 `router.replace`로 장보기 진행 화면(`ROUTES.SHOPPING`)으로 즉시 전환하도록 연결했습니다.
- **히스토리 상세 ([`src/app/history/[id].tsx`](file:///c:/dev/workspace/groceryShopping/src/app/history/[id].tsx))**: 하단 고정 바에 `'완료 취소'` 버튼을 추가하고, `showConfirm` 확인 다이얼로그 후 장보는 중 상태로 복귀하도록 구현했습니다. (`npx tsc --noEmit` 타입 오류 0건 확인)

### ✅ [18단계] 히스토리 상세 영수증 '실제 판매금액' 합계 계산 및 표시 완료
- **도메인 & 계산 ([`src/types/grocery.ts`](file:///c:/dev/workspace/groceryShopping/src/types/grocery.ts), [`src/utils/calculations.ts`](file:///c:/dev/workspace/groceryShopping/src/utils/calculations.ts))**: `ShoppingList.actualSalePriceTotal` 필드와 `getCheckedItemsSummary().checkedSalePriceTotal`, `getListFinalSalePrice` 계산 함수를 정의했습니다.
- **정산 저장 & 복원 ([`src/store/useGroceryStore.ts`](file:///c:/dev/workspace/groceryShopping/src/store/useGroceryStore.ts), [`src/navigation/useAppFlow.ts`](file:///c:/dev/workspace/groceryShopping/src/navigation/useAppFlow.ts), [`src/app/shopping/[id].tsx`](file:///c:/dev/workspace/groceryShopping/src/app/shopping/[id].tsx))**: 장보기 완료 시 실제 판매금액 합계(`actualSalePriceTotal`)를 계산·저장하고, 완료 취소(`reopenShopping`) 시 함께 초기화하도록 연결했습니다.
- **히스토리 상세 ([`src/app/history/[id].tsx`](file:///c:/dev/workspace/groceryShopping/src/app/history/[id].tsx))**: 영수증 요약 카드 첫 번째 행을 `예상 금액`에서 `실제 판매금액`(`getListFinalSalePrice`)으로 변경했습니다. (`npx tsc --noEmit` 타입 오류 0건 확인)

---

## 🚀 5. 앞으로 남은 작업 로드맵 (Upcoming Roadmap)

사용자와 합의된 다음 우선순위 작업입니다. **에이전트는 작업 착수 전 반드시 사전 계획을 제시하고 승인을 받은 뒤 진행**해야 합니다.

### 🎯 [1순위] 실사용 UI/UX 점검 및 목록·이력 관리 기능 보완
- 웹(`npm run web`) 및 모바일(Android APK / Expo Go) 실화면 테스트 결과에 따른 여백·폰트·인터랙션 디테일 조정
- [x] 예정된 장보기 목록 **삭제 기능** UI 연결 (`src/app/tabs/index.tsx`)
- 완료된 장보기 이력 **삭제** 또는 **"다시 장보기(목록 복제)"** 편의 기능 검토

### 🎯 [2순위] 샘플 데이터(`seedData.ts`) 완전 제거
- [x] `ENABLE_SEED_DATA = false` 전환으로 초기 샘플 데이터 비활성화 ([`src/data/seedData.ts`](file:///c:/dev/workspace/groceryShopping/src/data/seedData.ts))
- 최초 빈 상태(Empty State) UX 점검 후 필요 시 `seedData.ts` 파일 최종 삭제 정리

### 🎯 [3순위] Android / iOS 배포 빌드 준비
- [x] `assets/` 내 공식 앱 아이콘(`icon.png`, `android-icon-*`) 및 스플래시 이미지 커스터마이징
- [x] `eas.json` 구성 및 EAS 프로젝트(`@poby26/oneul-jangbogi`) 연결 완료
- 추후 스토어 배포용 Android AAB·iOS 빌드(`npx eas-cli@latest build`) 진행

### 🎯 [4순위] 서버/클라우드 동기화 기능 검토 (추후 과제)
- 기기 간 장보기 목록·지출 이력 동기화 및 백업이 필요해질 경우 백엔드 API 또는 클라우드 DB 연동 설계

---

## 🛠️ 6. 개발 환경 구동 및 빌드 검증 가이드

### 1) 다른 PC에서 초기 세팅
```bash
git clone https://github.com/poby26/groceryShopping.git
cd groceryShopping
npm ci
```
> **주의**: 최초 세팅이나 `package-lock.json` 동기화 시에는 `npm install` 대신 **`npm ci`** 사용을 권장합니다. `npm install`은 로컬 환경에 따라 `package.json`/`package-lock.json`을 변경하거나 SDK 버전을 어긋나게 만들 수 있습니다.

### 2) 개발 서버 실행
```bash
# Expo 개발 서버 실행 (Expo Go QR 스캔 또는 플랫폼 선택)
npm start

# 웹 브라우저에서 바로 확인 (개발자 도구 F12 → 390px 모바일 뷰 권장)
npm run web

# Android / iOS 실행
npm run android
npm run ios
```

### 3) 타입 체크, 번들 검증 및 수동 APK 빌드
```bash
npx tsc --noEmit
npx expo export --platform web --output-dir .expo-verify-web
npx expo export --platform android --output-dir .expo-verify-and

# 실기 테스트용 Android APK 수동 빌드 (EAS preview 프로필)
npm run build:apk          # 타입 체크 후 APK 빌드 시작 및 완료 대기 (QR/링크 출력)
npm run build:apk:nowait   # 타입 체크 후 업로드만 완료하고 즉시 터미널 복귀
npm run build:status       # 최근 5건 빌드 상태 및 APK 다운로드 링크 조회
```

### 4) 다중 PC(사무실·집·노트북) 양방향 Git 동기화 흐름

#### ① 작업 시작 전 (다른 PC의 최신 작업 이어받기)
```bash
git status
git pull origin master
# package-lock.json이 변경된 경우에만 아래 실행
npm ci
```
- `pull` 직후 반드시 `docs/PROGRESS.md`의 **최근 완료 내역**과 **남은 작업 로드맵**을 확인해 이전 PC에서 어디까지 진행했는지 파악합니다.

#### ② 작업 마무리 후 (다른 PC로 작업 상태 넘기기)
```bash
# 1. 타입 체크 및 필요 시 번들 검증
npx tsc --noEmit

# 2. docs/PROGRESS.md에 이번 세션 작업 내역 및 다음 할 일 업데이트 후 커밋·푸시
git status
git add -A
git commit -m "feat: [작업 요약 내용 기술]"
git push origin master
```
- **GitHub `403 Permission denied` 발생 시**: PC에 다른 GitHub 계정이 캐시된 경우이므로 `cmdkey /delete:git:https://github.com` 실행 후 `git push origin master`로 **`poby26`** 계정에 다시 로그인합니다.

---

## 💡 7. 다른 PC의 안티그래비티 에이전트 작업 시작 프롬프트 예시

새로운 PC에서 작업을 이어갈 때, 아래와 같이 에이전트에게 요청하면 맥락을 즉시 복원해 작업을 이어갈 수 있습니다:

> *"저장소의 `docs/PROGRESS.md`와 `AGENTS.md`를 먼저 읽고 현재 프로젝트 구조와 진행 내역을 파악한 뒤, 다음 작업(예: 예정된 장보기 삭제 기능 추가 / UI 수정 / 샘플 데이터 제거)에 대한 구체적인 작업 계획을 한국어로 제시해줘."*
