/**
 * Paymate 핵심 데이터 타입 정의
 */

/** 소비 성향 유형 */
export type SpendingType = 'impulse' | 'analytical' | 'frugal';

/** 소비 카테고리 */
export type Category = '식비' | '전자기기' | '패션' | '생활' | '교통' | '문화' | '기타';

/** 소비 To-Do 항목 */
export interface SpendingTodo {
  id: string;
  name: string;
  amount: number;
  category: Category;
  completed: boolean;
  createdAt: string;
}

/** 월간 예산 정보 */
export interface MonthlyBudget {
  month: string;
  totalBudget: number;
  fixedExpenses: number;
  savingsGoal: number;
  freeBudget: number;
  spent: number;
  pendingTodos: number;
}

/** 저축 목표 */
export interface SavingsGoal {
  id: string;
  name: string;
  targetAmount: number;
  currentAmount: number;
  icon: string;
  deadline?: string;
}

/** 카테고리별 지출 요약 */
export interface CategorySpending {
  category: Category;
  amount: number;
  percentage: number;
  color: string;
}

/** AI 코치 메시지 */
export interface CoachMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  analysis?: SpendingAnalysis;
}

/** AI 소비 분석 결과 */
export interface SpendingAnalysis {
  itemName: string;
  itemPrice: number;
  budgetStatus: 'within' | 'over';
  budgetImpact: string;
  goalImpact: string;
  tip: string;
  alternative: string;
}

/** 소비 챌린지 */
export interface SpendingChallenge {
  id: string;
  title: string;
  description: string;
  progress: number;
  target: number;
  unit: string;
  active: boolean;
}

/** API 응답 래퍼 */
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}
