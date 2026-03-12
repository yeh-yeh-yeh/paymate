import { analyzeSpending, formatWon } from '../src/services/coach-service';
import { MonthlyBudget, SavingsGoal } from '../src/models/types';

describe('coach-service', () => {
  const budget: MonthlyBudget = {
    month: '2025년 3월',
    totalBudget: 3500000,
    fixedExpenses: 1500000,
    savingsGoal: 800000,
    freeBudget: 1200000,
    spent: 189000,
    pendingTodos: 2835000,
  };

  const goals: SavingsGoal[] = [
    { id: 'g1', name: '유럽여행 자금', targetAmount: 1500000, currentAmount: 930000, icon: '✈️' },
  ];

  test('formatWon: 원화 포맷', () => {
    expect(formatWon(2800000)).toBe('2,800,000원');
    expect(formatWon(0)).toBe('0원');
  });

  test('analyzeSpending: 예산 초과 분석', () => {
    const result = analyzeSpending('맥북 프로 M4', 2800000, budget, goals);
    expect(result.budgetStatus).toBe('over');
    expect(result.itemName).toBe('맥북 프로 M4');
    expect(result.itemPrice).toBe(2800000);
    expect(result.budgetImpact).toContain('초과');
  });

  test('analyzeSpending: 예산 이내 분석', () => {
    const result = analyzeSpending('텀블러', 35000, budget, goals);
    expect(result.budgetStatus).toBe('within');
    expect(result.budgetImpact).toContain('남음');
  });

  test('analyzeSpending: 목표 없을 때', () => {
    const result = analyzeSpending('텀블러', 35000, budget, []);
    expect(result.goalImpact).toContain('설정된 목표가 없습니다');
  });
});
