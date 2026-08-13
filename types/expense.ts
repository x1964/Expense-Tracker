export type ExpenseCategory =
  | "food"
  | "transport"
  | "shopping"
  | "bills"
  | "entertainment"
  | "health"
  | "other";

export interface Expense {
  id: string;
  title: string;
  amount: number;
  category: ExpenseCategory;
  date: string;
  createdAt: number;
}

export type ExpenseFormData = {
  title: string;
  amount: number;
  category: ExpenseCategory;
  date: string;
};

export type ExpenseFilter = ExpenseCategory | "all";
