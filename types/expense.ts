export const EXPENSE_CATEGORIES = [
  "food",
  "transport",
  "shopping",
  "bills",
  "entertainment",
  "health",
  "other",
] as const;

export type ExpenseCategory = (typeof EXPENSE_CATEGORIES)[number];

export interface Expense {
  readonly id: string;
  readonly title: string;
  readonly amount: number;
  readonly category: ExpenseCategory;
  readonly date: string;
  readonly createdAt: number;
}

export interface ExpenseFormData {
  title: string;
  amount: number;
  category: ExpenseCategory;
  date: string;
}

export type ExpenseFilter = ExpenseCategory | "all";
