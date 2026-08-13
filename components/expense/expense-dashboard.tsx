"use client";

import { useState } from "react";
import AddExpenseModal from "@/components/expense/add-expense-modal";
import CategoryFilter from "@/components/expense/category-filter";
import SummaryCard from "@/components/expense/summary-card";
import TransactionList from "@/components/expense/transaction-list";
import { useExpenses } from "@/hooks/use-expenses";
import { formatCurrency } from "@/lib/utils";

export default function ExpenseDashboard() {
  const {
    expenses,
    allExpenses,
    filter,
    setFilter,
    addExpense,
    deleteExpense,
    summary,
    isLoaded,
  } = useExpenses();

  const [isModalOpen, setIsModalOpen] = useState(false);

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-10 px-4 py-8 sm:px-6 sm:py-12">
      <header className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">
            Finance
          </h1>
          <p className="text-sm text-muted">Personal expense tracker</p>
        </div>
        <button
          type="button"
          onClick={() => setIsModalOpen(true)}
          className="shrink-0 rounded-full bg-accent px-4 py-2.5 text-sm font-medium text-foreground shadow-sm transition-colors duration-150 hover:bg-accent-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background active:scale-[0.98]"
        >
          + Add expense
        </button>
      </header>

      <section>
        <p className="text-xs font-semibold tracking-widest text-muted uppercase">
          Your money
        </p>
        <h2 className="mt-2 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
          Spending overview.
        </h2>
        <p className="mt-2 max-w-md text-sm text-muted">
          Keep your spending organized and understand where your money goes.
        </p>

        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <SummaryCard
            label="Total spent"
            value={formatCurrency(summary.total)}
          />
          <SummaryCard label="Transactions" value={String(summary.count)} />
          <SummaryCard
            label="Largest expense"
            value={formatCurrency(summary.largest)}
          />
        </div>
      </section>

      <section className="flex flex-col gap-4">
        <div>
          <h2 className="text-xl font-semibold tracking-tight text-foreground">
            Transactions
          </h2>
          <p className="text-sm text-muted">Browse and filter your expenses.</p>
        </div>

        <CategoryFilter filter={filter} onChange={setFilter} />

        {isLoaded ? (
          <TransactionList
            expenses={expenses}
            onDelete={deleteExpense}
            hasAnyExpenses={allExpenses.length > 0}
          />
        ) : (
          <TransactionListSkeleton />
        )}
      </section>

      <AddExpenseModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={addExpense}
      />
    </div>
  );
}

function TransactionListSkeleton() {
  return (
    <ul className="flex flex-col gap-3" aria-hidden="true">
      {Array.from({ length: 3 }).map((_, index) => (
        <li
          key={index}
          className="h-[76px] animate-pulse rounded-2xl border border-border bg-surface"
        />
      ))}
    </ul>
  );
}
