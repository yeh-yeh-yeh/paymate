import { generateMonthlyReport, calculateGoalProgress } from '../src/services/report-service';
import { SpendingTodo, SavingsGoal, SpendingChallenge } from '../src/models/types';

describe('report-service', () => {
  const todos: SpendingTodo[] = [
    { id: '1', name: '에어맥스', amount: 189000, category: '패션', completed: true, createdAt: '2025-03-03' },
    { id: '2', name: '점심', amount: 12000, category: '식비', completed: true, createdAt: '2025-03-06' },
    { id: '3', name: '맥북', amount: 2800000, category: '전자기기', completed: false, createdAt: '2025-03-01' },
  ];

  const goals: SavingsGoal[] = [
    { id: 'g1', name: '유럽여행 자금', targetAmount: 1500000, currentAmount: 930000, icon: '✈️' },
  ];

  const challenges: SpendingChallenge[] = [
    { id: 'c1', title: '외식비 절약', description: '', progress: 18000, target: 30000, unit: '원', active: true },
  ];

  test('generateMonthlyReport: 리포트 생성', () => {
    const report = generateMonthlyReport('2025년 3월', todos, goals, challenges);
    expect(report.month).toBe('2025년 3월');
    expect(report.totalSpent).toBe(201000);
    expect(report.categoryBreakdown.length).toBeGreaterThan(0);
    expect(report.goals.length).toBe(1);
    expect(report.challenges.length).toBe(1);
  });

  test('calculateGoalProgress: 목표 달성도', () => {
    const progress = calculateGoalProgress(goals[0]);
    expect(progress.progressPercent).toBe(62);
    expect(progress.remainingAmount).toBe(570000);
    expect(progress.estimatedMonths).toBeGreaterThan(0);
  });
});
