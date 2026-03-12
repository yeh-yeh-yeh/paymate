import {
  calculateFreeBudget,
  calculateRemainingBudget,
  calculateUsageRate,
  calculateProjectedRate,
  sumTodoAmounts,
  calculateCategoryBreakdown,
  createBudgetSummary,
} from '../src/services/budget-service';
import { SpendingTodo } from '../src/models/types';

describe('budget-service', () => {
  const sampleTodos: SpendingTodo[] = [
    { id: '1', name: '맥북', amount: 2800000, category: '전자기기', completed: false, createdAt: '2025-03-01' },
    { id: '2', name: '에어맥스', amount: 189000, category: '패션', completed: true, createdAt: '2025-03-03' },
    { id: '3', name: '텀블러', amount: 35000, category: '생활', completed: false, createdAt: '2025-03-05' },
    { id: '4', name: '점심', amount: 12000, category: '식비', completed: true, createdAt: '2025-03-06' },
  ];

  test('calculateFreeBudget: 자유 예산 = 총수입 - 고정지출 - 저축', () => {
    expect(calculateFreeBudget(3500000, 1500000, 800000)).toBe(1200000);
  });

  test('calculateFreeBudget: 음수면 0 반환', () => {
    expect(calculateFreeBudget(1000000, 800000, 500000)).toBe(0);
  });

  test('calculateRemainingBudget: 잔여 예산 계산', () => {
    expect(calculateRemainingBudget(1200000, 189000)).toBe(1011000);
  });

  test('calculateUsageRate: 사용률 퍼센트', () => {
    expect(calculateUsageRate(189000, 1200000)).toBe(16);
  });

  test('calculateUsageRate: 예산이 0이면 100%', () => {
    expect(calculateUsageRate(100, 0)).toBe(100);
  });

  test('calculateProjectedRate: 예정 포함 사용률', () => {
    const rate = calculateProjectedRate(189000, 2835000, 1200000);
    expect(rate).toBe(100); // 초과 시 100으로 cap
  });

  test('sumTodoAmounts: 완료 항목 합계', () => {
    expect(sumTodoAmounts(sampleTodos, true)).toBe(201000);
  });

  test('sumTodoAmounts: 미완료 항목 합계', () => {
    expect(sumTodoAmounts(sampleTodos, false)).toBe(2835000);
  });

  test('calculateCategoryBreakdown: 카테고리별 비율', () => {
    const breakdown = calculateCategoryBreakdown(sampleTodos);
    expect(breakdown.length).toBe(2); // 패션, 식비 (완료 항목만)
    expect(breakdown[0].category).toBe('패션'); // 189000 > 12000
    expect(breakdown[0].percentage + breakdown[1].percentage).toBeLessThanOrEqual(100);
  });

  test('createBudgetSummary: 예산 요약 생성', () => {
    const summary = createBudgetSummary('2025년 3월', 3500000, 1500000, 800000, sampleTodos);
    expect(summary.freeBudget).toBe(1200000);
    expect(summary.spent).toBe(201000);
    expect(summary.pendingTodos).toBe(2835000);
  });
});
