import type { ExpenseCategory } from "@/types/expense";

export const STORAGE_KEY = "expense-tracker-data";

export interface CategoryMeta {
  value: ExpenseCategory;
  label: string;
  emoji: string;
}

export const CATEGORIES: CategoryMeta[] = [
  { value: "food", label: "Food", emoji: "🍔" },
  { value: "transport", label: "Transport", emoji: "🚕" },
  { value: "shopping", label: "Shopping", emoji: "🛍️" },
  { value: "bills", label: "Bills", emoji: "📄" },
  { value: "entertainment", label: "Entertainment", emoji: "🎬" },
  { value: "health", label: "Health", emoji: "💊" },
  { value: "other", label: "Other", emoji: "•••" },
];

export const CATEGORY_MAP: Record<ExpenseCategory, CategoryMeta> =
  CATEGORIES.reduce((acc, cat) => {
    acc[cat.value] = cat;
    return acc;
  }, {} as Record<ExpenseCategory, CategoryMeta>);
