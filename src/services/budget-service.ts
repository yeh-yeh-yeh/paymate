/**
 * 예산 관리 서비스
 * 월간 예산 계산, 잔여 예산 조회, 지출 비율 산출
 */

import { MonthlyBudget, SpendingTodo, CategorySpending, Category } from '../models/types';

/** 카테고리별 색상 매핑 */
const categoryColors: Record<Category, string> = {
  '식비': '#7C3AED',
  '전자기기': '#A78BFA',
  '패션': '#C4B5FD',
  '생활': '#DDD6FE',
  '교통': '#EDE9FE',
  '문화': '#8B5CF6',
  '기타': '#E9E5F5',
};

/**
 * 자유 예산을 계산한다
 * @param totalBudget 총 월수입
 * @param fixedExpenses 고정 지출
 * @param savingsGoal 저축 목표
 * @returns 자유 예산 금액
 */
export function calculateFreeBudget(
  totalBudget: number,
  fixedExpenses: number,
  savingsGoal: number
): number {
  return Math.max(0, totalBudget - fixedExpenses - savingsGoal);
}

/**
 * 예산 잔여액을 계산한다
 * @param freeBudget 자유 예산
 * @param spent 이미 사용한 금액
 * @returns 잔여 예산
 */
export function calculateRemainingBudget(freeBudget: number, spent: number): number {
  return freeBudget - spent;
}

/**
 * 예산 사용률을 계산한다 (퍼센트)
 * @param spent 사용 금액
 * @param freeBudget 자유 예산
 * @returns 사용률 (0~100)
 */
export function calculateUsageRate(spent: number, freeBudget: number): number {
  if (freeBudget <= 0) return 100;
  return Math.min(100, Math.round((spent / freeBudget) * 100));
}

/**
 * 예정 포함 사용률을 계산한다 (완료 + 미완료 To-Do)
 * @param spent 사용 금액
 * @param pendingAmount 미완료 To-Do 합계
 * @param freeBudget 자유 예산
 * @returns 예정 포함 사용률 (0~100)
 */
export function calculateProjectedRate(
  spent: number,
  pendingAmount: number,
  freeBudget: number
): number {
  if (freeBudget <= 0) return 100;
  return Math.min(100, Math.round(((spent + pendingAmount) / freeBudget) * 100));
}

/**
 * To-Do 리스트에서 소비 합계를 계산한다
 * @param todos To-Do 목록
 * @param completedOnly true면 완료된 항목만, false면 미완료만
 * @returns 합계 금액
 */
export function sumTodoAmounts(todos: SpendingTodo[], completedOnly: boolean): number {
  return todos
    .filter(t => t.completed === completedOnly)
    .reduce((sum, t) => sum + t.amount, 0);
}

/**
 * 카테고리별 지출 비율을 계산한다
 * @param todos 완료된 To-Do 목록
 * @returns 카테고리별 지출 요약 배열
 */
export function calculateCategoryBreakdown(todos: SpendingTodo[]): CategorySpending[] {
  const completed = todos.filter(t => t.completed);
  const total = completed.reduce((sum, t) => sum + t.amount, 0);

  if (total === 0) return [];

  const grouped = new Map<Category, number>();
  for (const todo of completed) {
    grouped.set(todo.category, (grouped.get(todo.category) ?? 0) + todo.amount);
  }

  return Array.from(grouped.entries())
    .map(([category, amount]) => ({
      category,
      amount,
      percentage: Math.round((amount / total) * 100),
      color: categoryColors[category],
    }))
    .sort((a, b) => b.amount - a.amount);
}

/**
 * 월간 예산 요약을 생성한다
 */
export function createBudgetSummary(
  month: string,
  totalBudget: number,
  fixedExpenses: number,
  savingsGoal: number,
  todos: SpendingTodo[]
): MonthlyBudget {
  const freeBudget = calculateFreeBudget(totalBudget, fixedExpenses, savingsGoal);
  const spent = sumTodoAmounts(todos, true);
  const pendingTodos = sumTodoAmounts(todos, false);

  return {
    month,
    totalBudget,
    fixedExpenses,
    savingsGoal,
    freeBudget,
    spent,
    pendingTodos,
  };
}
