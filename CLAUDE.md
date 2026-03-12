# Paymate - Claude Code 운영 프로토콜

## 프로젝트 개요
급여/비용 관리 서비스. 비개발자 사용자가 `docs/requirements.md`에 기획을 작성하면, Claude Code skills가 자율적으로 분석→설계→구현→테스트→문서화 사이클을 수행한다.

## 기술 스택
- Runtime: Node.js
- Language: TypeScript (strict mode)
- Target: ES2020

## 컨벤션

### 코드 스타일
- TypeScript strict 모드 필수
- 함수/변수: camelCase
- 타입/인터페이스: PascalCase
- 파일: kebab-case.ts
- 모든 공개 함수에 JSDoc 주석

### 커밋 메시지
- 한글 사용 가능
- 형식: `[카테고리] 설명` (예: `[기능] 급여 계산 모듈 추가`)

## 운영 프로토콜

### 1. Context Memory (맥락 기억)
- 매 작업 시작 전 `plan/todo.md`와 `plan/changelog.md`를 읽어 현재 상태 파악
- 작업 완료 후 반드시 두 파일 업데이트

### 2. Impact Analysis (영향 분석)
- 코드 변경 전 관련 파일과 의존성을 먼저 파악
- 변경 영향 범위를 `plan/changelog.md`에 기록

### 3. Self-Healing (자가 복구)
- 테스트 실패 시 자동으로 원인 분석 및 수정 시도
- 3회 실패 시 사용자에게 보고하고 판단 요청

### 4. Non-Technical Feedback (비기술적 피드백)
- 사용자 보고는 항상 비개발자 언어로 작성
- 기술 용어 사용 시 괄호 안에 쉬운 설명 병기
- `docs/report.md`에 변경사항 요약 유지

## Skills
- `/watch` - requirements.md 변경 감시 → 자동 오케스트레이션
- `/orchestrate` - 전체 개발 사이클 자동 실행
- `/status` - 진행 현황 시각 보고
- `/fix` - 이슈 수정 + 재발방지 테스트
- `/report` - 비개발자용 변경사항 보고서 생성
