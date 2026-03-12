/**
 * API 라우트 정의
 */

import { Router, Request, Response } from 'express';
import { mockTodos, mockBudget, mockGoals, mockChallenges } from '../data/mock-data';
import { createBudgetSummary, calculateCategoryBreakdown } from '../services/budget-service';
import { analyzeSpending, generateCoachingMessage } from '../services/coach-service';
import { generateMonthlyReport } from '../services/report-service';
import { SpendingTodo, Category } from '../models/types';

const router = Router();

/** 현재 데이터 (인메모리) */
let todos = [...mockTodos];
let nextId = 4;

/** GET /api/budget - 월간 예산 요약 */
router.get('/budget', (_req: Request, res: Response) => {
  const summary = createBudgetSummary(
    mockBudget.month,
    mockBudget.totalBudget,
    mockBudget.fixedExpenses,
    mockBudget.savingsGoal,
    todos
  );
  res.json({ success: true, data: summary });
});

/** GET /api/todos - 소비 To-Do 목록 */
router.get('/todos', (_req: Request, res: Response) => {
  res.json({ success: true, data: todos });
});

/** POST /api/todos - 소비 To-Do 추가 */
router.post('/todos', (req: Request, res: Response) => {
  const { name, amount, category } = req.body as {
    name: string;
    amount: number;
    category: Category;
  };

  if (!name || !amount) {
    res.status(400).json({ success: false, error: '이름과 금액은 필수입니다.' });
    return;
  }

  const todo: SpendingTodo = {
    id: String(nextId++),
    name,
    amount,
    category: category || '기타',
    completed: false,
    createdAt: new Date().toISOString().slice(0, 10),
  };

  todos.push(todo);
  res.status(201).json({ success: true, data: todo });
});

/** PATCH /api/todos/:id/toggle - To-Do 완료 토글 */
router.patch('/todos/:id/toggle', (req: Request, res: Response) => {
  const todo = todos.find(t => t.id === req.params.id);
  if (!todo) {
    res.status(404).json({ success: false, error: '항목을 찾을 수 없습니다.' });
    return;
  }
  todo.completed = !todo.completed;
  res.json({ success: true, data: todo });
});

/** DELETE /api/todos/:id - To-Do 삭제 */
router.delete('/todos/:id', (req: Request, res: Response) => {
  const index = todos.findIndex(t => t.id === req.params.id);
  if (index === -1) {
    res.status(404).json({ success: false, error: '항목을 찾을 수 없습니다.' });
    return;
  }
  todos.splice(index, 1);
  res.json({ success: true });
});

/** POST /api/coach/analyze - AI 코치 소비 분석 */
router.post('/coach/analyze', (req: Request, res: Response) => {
  const { itemName, itemPrice } = req.body as { itemName: string; itemPrice: number };

  if (!itemName || !itemPrice) {
    res.status(400).json({ success: false, error: '상품명과 가격은 필수입니다.' });
    return;
  }

  const budget = createBudgetSummary(
    mockBudget.month,
    mockBudget.totalBudget,
    mockBudget.fixedExpenses,
    mockBudget.savingsGoal,
    todos
  );

  const analysis = analyzeSpending(itemName, itemPrice, budget, mockGoals);
  res.json({ success: true, data: analysis });
});

/** GET /api/report - 월간 리포트 */
router.get('/report', (_req: Request, res: Response) => {
  const report = generateMonthlyReport(
    mockBudget.month,
    todos,
    mockGoals,
    mockChallenges
  );
  res.json({ success: true, data: report });
});

/** GET /api/goals - 저축 목표 목록 */
router.get('/goals', (_req: Request, res: Response) => {
  res.json({ success: true, data: mockGoals });
});

export default router;
