"use client";

import TransactionItem from "@/components/expense/transaction-item";
import type { Expense } from "@/types/expense";

interface TransactionListProps {
  expenses: Expense[];
  onDelete: (id: string) => void;
  hasAnyExpenses: boolean;
}

export default function TransactionList({
  expenses,
  onDelete,
  hasAnyExpenses,
}: TransactionListProps) {
  if (expenses.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-surface px-6 py-16 text-center">
        <p className="font-medium text-foreground">
          {hasAnyExpenses ? "No matching expenses" : "No expenses yet"}
        </p>
        <p className="mt-1 text-sm text-muted">
          {hasAnyExpenses
            ? "Try a different category filter."
            : "Add your first expense to get started."}
        </p>
      </div>
    );
  }

  return (
    <ul className="flex flex-col gap-3">
      {expenses.map((expense) => (
        <TransactionItem
          key={expense.id}
          expense={expense}
          onDelete={onDelete}
        />
      ))}
    </ul>
  );
}
