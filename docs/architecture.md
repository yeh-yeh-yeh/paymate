# Paymate 시스템 아키텍처

## 1. 시스템 구조도

```
┌─────────────────────────────────────┐
│          클라이언트 (브라우저)          │
│  ┌─────┐  ┌────────┐  ┌────────┐   │
│  │ 홈  │  │AI 코치 │  │ 리포트 │   │
│  └──┬──┘  └───┬────┘  └───┬────┘   │
│     └─────────┼────────────┘        │
│               ▼                     │
│        SPA (HTML/CSS/JS)            │
└───────────────┬─────────────────────┘
                │ REST API
┌───────────────▼─────────────────────┐
│         Express.js 서버              │
│  ┌──────────────────────────────┐   │
│  │      API 라우터 (/api/*)      │   │
│  └──────────────┬───────────────┘   │
│  ┌──────┐ ┌─────┴────┐ ┌────────┐  │
│  │예산  │ │AI 코치   │ │리포트  │  │
│  │서비스│ │서비스    │ │서비스  │  │
│  └──────┘ └──────────┘ └────────┘  │
│  ┌──────────────────────────────┐   │
│  │    데이터 모델 (인메모리)      │   │
│  └──────────────────────────────┘   │
└─────────────────────────────────────┘
```

## 2. 모듈 구성

| 모듈 | 경로 | 역할 |
|------|------|------|
| models | `src/models/types.ts` | 전체 타입/인터페이스 정의 |
| budget-service | `src/services/budget-service.ts` | 예산 계산, 잔여 예산, 카테고리 분석 |
| coach-service | `src/services/coach-service.ts` | AI 소비 분석, 코칭 메시지 생성 |
| report-service | `src/services/report-service.ts` | 월간 리포트, 목표 달성도, 챌린지 |
| api | `src/routes/api.ts` | REST API 엔드포인트 |
| server | `src/server.ts` | Express 서버, 정적 파일 서빙 |
| mock-data | `src/data/mock-data.ts` | 프로토타입용 목업 데이터 |

## 3. 데이터 모델

- **SpendingTodo**: 소비 To-Do 항목 (id, name, amount, category, completed)
- **MonthlyBudget**: 월간 예산 (총수입, 고정지출, 저축목표, 자유예산, 사용액)
- **SavingsGoal**: 저축 목표 (목표명, 목표금액, 현재금액)
- **CoachMessage**: AI 코치 대화 메시지
- **SpendingAnalysis**: 소비 분석 결과 (예산영향, 목표영향, 팁, 대안)
- **SpendingChallenge**: 소비 챌린지

## 4. 기술 스택 상세

- **Runtime**: Node.js
- **Language**: TypeScript (strict mode)
- **Target**: ES2020
- **Framework**: Express.js 4.x
- **Frontend**: Vanilla HTML/CSS/JS (SPA)
- **Design**: Mobile-first 반응형 (480px 기준, 768px/1024px 브레이크포인트)
- **Testing**: Jest + ts-jest

## 5. 디렉토리 구조

```
src/
├── server.ts              # Express 서버 엔트리포인트
├── index.ts               # 모듈 re-export
├── models/
│   └── types.ts           # 타입 정의
├── services/
│   ├── budget-service.ts  # 예산 계산 로직
│   ├── coach-service.ts   # AI 코치 로직
│   └── report-service.ts  # 리포트 생성 로직
├── routes/
│   └── api.ts             # REST API 라우트
└── data/
    └── mock-data.ts       # 목업 데이터

public/
├── index.html             # SPA 메인 페이지
├── css/
│   └── style.css          # 반응형 스타일시트
└── js/
    └── app.js             # 클라이언트 앱 로직

tests/
├── budget-service.test.ts
├── coach-service.test.ts
└── report-service.test.ts
```

## 6. 외부 의존성

| 패키지 | 용도 |
|--------|------|
| express | HTTP 서버 및 API 라우팅 |
| typescript | 타입 안전성 |
| ts-node | 개발 시 직접 실행 |
| jest / ts-jest | 단위 테스트 |
