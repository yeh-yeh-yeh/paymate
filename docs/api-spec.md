# Paymate API 명세

## 1. 개요

- **Base URL**: `http://localhost:3000/api`
- **응답 형식**: JSON
- **인증**: 프로토타입 단계 - 인증 없음

## 2. 예산 API

### GET /api/budget
월간 예산 요약 조회

**응답:**
```json
{
  "success": true,
  "data": {
    "month": "2025년 3월",
    "totalBudget": 3500000,
    "fixedExpenses": 1500000,
    "savingsGoal": 800000,
    "freeBudget": 1200000,
    "spent": 189000,
    "pendingTodos": 2835000
  }
}
```

## 3. 소비 To-Do API

### GET /api/todos
전체 To-Do 목록 조회

### POST /api/todos
새 To-Do 추가

**요청:**
```json
{ "name": "맥북 프로 M4", "amount": 2800000, "category": "전자기기" }
```

### PATCH /api/todos/:id/toggle
To-Do 완료/미완료 토글

### DELETE /api/todos/:id
To-Do 삭제

## 4. AI 코치 API

### POST /api/coach/analyze
소비 항목 분석 요청

**요청:**
```json
{ "itemName": "맥북 프로 M4", "itemPrice": 2800000 }
```

**응답:**
```json
{
  "success": true,
  "data": {
    "itemName": "맥북 프로 M4",
    "itemPrice": 2800000,
    "budgetStatus": "over",
    "budgetImpact": "현재 잔여 1,011,000원 → 1,789,000원 초과 예정!",
    "goalImpact": "유럽여행 자금 목표에서 약 15개월 지연",
    "tip": "회사 커피만 마시면 8개월 만회 가능",
    "alternative": "다음 달 월급 입금 후 구매 추천!"
  }
}
```

## 5. 리포트 API

### GET /api/report
월간 소비 리포트 조회 (카테고리별 지출, 목표 달성도, 챌린지)

### GET /api/goals
저축 목표 목록 조회

## 6. 공통 응답 형식

```json
{
  "success": true,
  "data": {},
  "error": null
}
```

## 7. 에러 코드

| 상태 코드 | 의미 |
|-----------|------|
| 400 | 잘못된 요청 (필수 파라미터 누락) |
| 404 | 리소스를 찾을 수 없음 |
| 500 | 서버 내부 오류 |
