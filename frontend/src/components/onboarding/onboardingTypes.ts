export interface OnboardingAccount {
  name: string;
  balance: string;
}

export interface OnboardingIncome {
  title: string;
  amount: string;
  category: string;
  source: string;
}

export interface OnboardingBudget {
  category: string;
  limit: string;
}

export interface OnboardingExpense {
  title: string;
  amount: string;
  category: string;
}

export interface OnboardingRecurring {
  name: string;
  amount: string;
  category: string;
  billingDay: string;
}

export interface OnboardingGoal {
  title: string;
  targetAmount: string;
  currentAmount: string;
  targetDate: string;
  color: string;
}

export interface OnboardingLoan {
  name: string;
  amount: string;
  total: string;
}

export interface OnboardingInvestment {
  title: string;
  amount: string;
  change: string;
}

export const DEFAULT_BUDGET_CATEGORIES = [
  'Food & Dining',
  'Utilities',
  'Transportation',
  'Shopping',
  'Entertainment',
  'Health',
  'Others',
] as const;

export const GOAL_COLORS = ['#2563eb', '#059669', '#4f46e5', '#d97706'] as const;
