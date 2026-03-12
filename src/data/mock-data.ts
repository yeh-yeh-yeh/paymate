/**
 * 프로토타입용 목업 데이터
 */

import {
  SpendingTodo,
  MonthlyBudget,
  SavingsGoal,
  SpendingChallenge,
} from '../models/types';

export const mockTodos: SpendingTodo[] = [
  {
    id: '1',
    name: '맥북 프로 M4',
    amount: 2800000,
    category: '전자기기',
    completed: false,
    createdAt: '2025-03-01',
  },
  {
    id: '2',
    name: '나이키 에어맥스',
    amount: 189000,
    category: '패션',
    completed: true,
    createdAt: '2025-03-03',
  },
  {
    id: '3',
    name: '스타벅스 텀블러',
    amount: 35000,
    category: '생활',
    completed: false,
    createdAt: '2025-03-05',
  },
];

export const mockBudget: MonthlyBudget = {
  month: '2025년 3월',
  totalBudget: 3500000,
  fixedExpenses: 1500000,
  savingsGoal: 800000,
  freeBudget: 1200000,
  spent: 189000,
  pendingTodos: 2835000,
};

export const mockGoals: SavingsGoal[] = [
  {
    id: 'g1',
    name: '유럽여행 자금',
    targetAmount: 1500000,
    currentAmount: 930000,
    icon: '✈️',
  },
  {
    id: 'g2',
    name: '맥북 구매 저축',
    targetAmount: 2800000,
    currentAmount: 800000,
    icon: '💻',
  },
];

export const mockChallenges: SpendingChallenge[] = [
  {
    id: 'c1',
    title: '이번 주 외식비 3만원 이하 도전!',
    description: '월~일 외식비를 3만원 이하로 유지하세요',
    progress: 18000,
    target: 30000,
    unit: '원',
    active: true,
  },
  {
    id: 'c2',
    title: '무지출 챌린지 3일 연속!',
    description: '3일 연속 지출 없이 버티기',
    progress: 2,
    target: 3,
    unit: '일',
    active: true,
  },
];
