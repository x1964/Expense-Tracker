"use client";

import { CATEGORY_MAP } from "@/lib/constants";
import { formatCurrency, formatDate } from "@/lib/utils";
import type { Expense } from "@/types/expense";

interface TransactionItemProps {
  expense: Expense;
  onDelete: (id: string) => void;
}

export default function TransactionItem({
  expense,
  onDelete,
}: TransactionItemProps) {
  const category = CATEGORY_MAP[expense.category];

  function handleDelete() {
    const confirmed = window.confirm(
      `Delete "${expense.title}"? This can't be undone.`,
    );
    if (confirmed) onDelete(expense.id);
  }

  return (
    <li className="flex items-center gap-4 rounded-2xl border border-border bg-surface p-4 transition-colors duration-150 hover:border-foreground/15">
      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-background text-lg">
        <span aria-hidden="true">{category.emoji}</span>
      </div>

      <div className="min-w-0 flex-1">
        <p className="truncate font-medium text-foreground">{expense.title}</p>
        <p className="text-sm text-muted">
          {category.label} · {formatDate(expense.date)}
        </p>
      </div>

      <p className="shrink-0 font-semibold text-foreground">
        -{formatCurrency(expense.amount)}
      </p>

      <button
        type="button"
        onClick={handleDelete}
        aria-label={`Delete ${expense.title}`}
        title="Delete"
        className="shrink-0 rounded-full p-2 text-muted transition-colors duration-150 hover:bg-red-50 hover:text-red-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 20 20"
          fill="currentColor"
          className="h-4 w-4"
          aria-hidden="true"
        >
          <path
            fillRule="evenodd"
            d="M8.75 1A2.75 2.75 0 0 0 6 3.75v.443c-.795.077-1.584.176-2.365.298a.75.75 0 1 0 .23 1.482l.149-.022.841 10.518A2.75 2.75 0 0 0 7.596 19h4.807a2.75 2.75 0 0 0 2.742-2.53l.841-10.52.149.023a.75.75 0 0 0 .23-1.482 41.03 41.03 0 0 0-2.365-.298V3.75A2.75 2.75 0 0 0 11.25 1h-2.5ZM10 4c.84 0 1.673.025 2.5.075V3.75c0-.69-.56-1.25-1.25-1.25h-2.5c-.69 0-1.25.56-1.25 1.25v.325C8.327 4.025 9.16 4 10 4ZM8.58 7.72a.75.75 0 0 0-1.5.06l.3 7.5a.75.75 0 1 0 1.5-.06l-.3-7.5Zm4.34.06a.75.75 0 1 0-1.5-.06l-.3 7.5a.75.75 0 1 0 1.5.06l.3-7.5Z"
            clipRule="evenodd"
          />
        </svg>
      </button>
    </li>
  );
}
