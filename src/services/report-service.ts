/**
 * 리포트 서비스
 * 월간 소비 리포트, 목표 달성도, 챌린지 관리
 */

import {
  SpendingTodo,
  SavingsGoal,
  CategorySpending,
  SpendingChallenge,
} from '../models/types';
import { calculateCategoryBreakdown } from './budget-service';
import { formatWon } from './coach-service';

/** 월간 리포트 데이터 */
export interface MonthlyReport {
  month: string;
  totalSpent: number;
  categoryBreakdown: CategorySpending[];
  goals: GoalProgress[];
  challenges: SpendingChallenge[];
}

/** 목표 진행 상황 */
export interface GoalProgress {
  goal: SavingsGoal;
  progressPercent: number;
  remainingAmount: number;
  estimatedMonths: number;
}

/**
 * 월간 리포트를 생성한다
 * @param month 대상 월 (예: "2025년 3월")
 * @param todos 소비 To-Do 목록
 * @param goals 저축 목표 목록
 * @param challenges 소비 챌린지 목록
 * @returns 월간 리포트
 */
export function generateMonthlyReport(
  month: string,
  todos: SpendingTodo[],
  goals: SavingsGoal[],
  challenges: SpendingChallenge[]
): MonthlyReport {
  const completedTodos = todos.filter(t => t.completed);
  const totalSpent = completedTodos.reduce((sum, t) => sum + t.amount, 0);
  const categoryBreakdown = calculateCategoryBreakdown(todos);
  const goalProgressList = goals.map(g => calculateGoalProgress(g));

  return {
    month,
    totalSpent,
    categoryBreakdown,
    goals: goalProgressList,
    challenges,
  };
}

/**
 * 목표 달성도를 계산한다
 * @param goal 저축 목표
 * @returns 목표 진행 상황
 */
export function calculateGoalProgress(goal: SavingsGoal): GoalProgress {
  const progressPercent = Math.round((goal.currentAmount / goal.targetAmount) * 100);
  const remainingAmount = goal.targetAmount - goal.currentAmount;
  const monthlyAvg = goal.currentAmount > 0 ? goal.currentAmount / 3 : 100000;
  const estimatedMonths = Math.ceil(remainingAmount / monthlyAvg);

  return {
    goal,
    progressPercent,
    remainingAmount,
    estimatedMonths,
  };
}

/**
 * 리포트 요약 텍스트를 생성한다 (비개발자용)
 */
export function generateReportSummary(report: MonthlyReport): string {
  const lines: string[] = [
    `📊 ${report.month} 소비 리포트`,
    `총 지출: ${formatWon(report.totalSpent)}`,
    '',
    '📂 카테고리별 지출:',
  ];

  for (const cat of report.categoryBreakdown) {
    lines.push(`  • ${cat.category}: ${cat.percentage}% (${formatWon(cat.amount)})`);
  }

  lines.push('', '🎯 목표 달성 현황:');
  for (const gp of report.goals) {
    lines.push(
      `  • ${gp.goal.name}: ${gp.progressPercent}% (${formatWon(gp.goal.currentAmount)} / ${formatWon(gp.goal.targetAmount)})`
    );
  }

  return lines.join('\n');
}
