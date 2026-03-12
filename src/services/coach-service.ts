/**
 * AI 코치 서비스
 * 소비 의사결정에 대한 분석 및 코칭 메시지 생성
 */

import { SpendingAnalysis, MonthlyBudget, SavingsGoal, SpendingType } from '../models/types';

/** 소비 성향별 코칭 톤 */
const coachingTones: Record<SpendingType, { style: string; prefix: string }> = {
  impulse: { style: 'firm', prefix: '잠깐!' },
  analytical: { style: 'data', prefix: '분석 결과,' },
  frugal: { style: 'encouraging', prefix: '좋은 고민이에요!' },
};

/**
 * 소비 항목에 대한 예산 영향을 분석한다
 * @param itemName 상품명
 * @param itemPrice 상품 가격
 * @param budget 현재 월간 예산
 * @param goals 저축 목표 목록
 * @returns 소비 분석 결과
 */
export function analyzeSpending(
  itemName: string,
  itemPrice: number,
  budget: MonthlyBudget,
  goals: SavingsGoal[]
): SpendingAnalysis {
  const remaining = budget.freeBudget - budget.spent;
  const isOver = itemPrice > remaining;

  const budgetImpact = isOver
    ? `현재 잔여 ${formatWon(remaining)} → ${formatWon(itemPrice - remaining)} 초과 예정!`
    : `현재 잔여 ${formatWon(remaining)} → 구매 후 ${formatWon(remaining - itemPrice)} 남음`;

  const goalImpact = generateGoalImpact(itemPrice, goals);
  const tip = generateTip(itemPrice, budget);
  const alternative = generateAlternative(itemPrice, budget);

  return {
    itemName,
    itemPrice,
    budgetStatus: isOver ? 'over' : 'within',
    budgetImpact,
    goalImpact,
    tip,
    alternative,
  };
}

/**
 * 목표 영향도를 생성한다
 */
function generateGoalImpact(itemPrice: number, goals: SavingsGoal[]): string {
  if (goals.length === 0) return '설정된 목표가 없습니다.';

  const primaryGoal = goals[0];
  const remaining = primaryGoal.targetAmount - primaryGoal.currentAmount;
  const monthlyContribution = remaining / 6;
  const delayMonths = Math.ceil(itemPrice / monthlyContribution);

  return `${primaryGoal.name} 목표에서 약 ${delayMonths}개월 지연`;
}

/**
 * 절약 팁을 생성한다
 */
function generateTip(itemPrice: number, budget: MonthlyBudget): string {
  const monthsToSave = Math.ceil(itemPrice / (budget.freeBudget * 0.3));
  if (monthsToSave <= 1) {
    return '이번 달 예산 내에서 충분히 가능해요!';
  }
  return `회사 커피만 마시면 ${monthsToSave}개월 만회 가능`;
}

/**
 * 대안을 제안한다
 */
function generateAlternative(itemPrice: number, budget: MonthlyBudget): string {
  const remaining = budget.freeBudget - budget.spent;
  if (itemPrice > remaining) {
    return '다음 달 월급 입금 후 구매 추천!';
  }
  return '지금 구매해도 예산 범위 내입니다.';
}

/**
 * 코칭 메시지를 생성한다 (소비 성향별 톤 적용)
 * @param analysis 소비 분석 결과
 * @param spendingType 사용자 소비 성향
 * @returns 코칭 메시지 HTML
 */
export function generateCoachingMessage(
  analysis: SpendingAnalysis,
  spendingType: SpendingType = 'analytical'
): string {
  const tone = coachingTones[spendingType];

  const parts = [
    `**${analysis.itemName}**`,
    `${formatWon(analysis.itemPrice)}`,
    '',
    analysis.budgetStatus === 'over' ? '🔴 예산 초과' : '🟢 예산 이내',
    '',
    `💰 ${analysis.budgetImpact}`,
    `🎯 ${analysis.goalImpact}`,
    `💡 ${analysis.tip}`,
    `🏦 ${analysis.alternative}`,
  ];

  return parts.join('\n');
}

/**
 * 금액을 원화 형식으로 포맷한다
 */
export function formatWon(amount: number): string {
  return `${amount.toLocaleString('ko-KR')}원`;
}
