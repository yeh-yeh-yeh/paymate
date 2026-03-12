---
name: orchestrate
description: 기획서 분석부터 구현, 테스트, 문서화까지 전체 개발 사이클을 자율적으로 수행
user_invocable: true
---

# /orchestrate - 전체 개발 사이클 오케스트레이션

## 역할
`docs/requirements.md`를 분석하여 설계→구현→테스트→문서화→보고 전체 사이클을 자율적으로 수행한다.

## 실행 절차

### Phase 1: 기획 분석
1. `docs/requirements.md`를 읽고 요구사항을 파싱한다
2. 각 요구사항을 기능 단위로 분해한다
3. 우선순위와 의존 관계를 파악한다
4. `plan/todo.md`에 작업 목록을 생성한다

### Phase 2: 설계
1. 시스템 아키텍처를 결정한다 (모듈 구조, 데이터 모델)
2. API 엔드포인트를 설계한다
3. `docs/architecture.md`를 업데이트한다
4. `docs/api-spec.md`를 업데이트한다

### Phase 3: 구현
1. `plan/todo.md`의 작업 목록을 순서대로 구현한다
2. 각 기능을 `src/` 아래 적절한 모듈에 구현한다
3. TypeScript strict 모드 준수를 확인한다
4. 각 작업 완료 시 `plan/todo.md` 체크 표시

### Phase 4: 테스트
1. 각 모듈에 대한 단위 테스트를 `tests/`에 작성한다
2. `npm test`로 전체 테스트를 실행한다
3. 실패 시 Self-Healing 프로토콜에 따라 자동 수정 (최대 3회)
4. 3회 초과 실패 시 사용자에게 보고

### Phase 5: 문서화 & 보고
1. `docs/architecture.md`, `docs/api-spec.md` 최종 업데이트
2. `plan/changelog.md`에 변경 이력 기록
3. `/report`를 실행하여 비개발자용 보고서 생성

## 사용자 출력 형식
각 Phase 시작/완료 시 진행 상황을 보고한다:
```
━━━ Paymate 개발 사이클 ━━━
[1/5] 📋 기획 분석... ✅ 완료 (기능 N개 식별)
[2/5] 🏗️  설계... ✅ 완료
[3/5] 💻 구현... ✅ 완료 (파일 N개 생성/수정)
[4/5] 🧪 테스트... ✅ 완료 (N개 통과)
[5/5] 📝 문서화... ✅ 완료
━━━━━━━━━━━━━━━━━━━━━━━━━━
```
