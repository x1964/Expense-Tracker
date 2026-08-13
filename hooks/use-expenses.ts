"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { STORAGE_KEY } from "@/lib/constants";
import { generateId } from "@/lib/utils";
import type { Expense, ExpenseFilter, ExpenseFormData } from "@/types/expense";

function readFromStorage(): Expense[] {
  if (typeof window === "undefined") return [];

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];

    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];

    return parsed.filter(
      (item): item is Expense =>
        item &&
        typeof item.id === "string" &&
        typeof item.title === "string" &&
        typeof item.amount === "number" &&
        typeof item.category === "string" &&
        typeof item.date === "string" &&
        typeof item.createdAt === "number"
    );
  } catch {
    return [];
  }
}

export function useExpenses() {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [filter, setFilter] = useState<ExpenseFilter>("all");
  const [isLoaded, setIsLoaded] = useState(false);

  // Load from localStorage on mount (client only, avoids hydration mismatch).
  // This one-time hydration from an external source is an intentional
  // exception to the "avoid setState in effects" guideline.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setExpenses(readFromStorage());
    setIsLoaded(true);
  }, []);

  // Persist whenever expenses change, after initial load
  useEffect(() => {
    if (!isLoaded) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(expenses));
    } catch {
      // Ignore storage write failures (e.g. quota exceeded, private mode)
    }
  }, [expenses, isLoaded]);

  const addExpense = useCallback((data: ExpenseFormData) => {
    const newExpense: Expense = {
      id: generateId(),
      title: data.title.trim(),
      amount: data.amount,
      category: data.category,
      date: data.date,
      createdAt: Date.now(),
    };
    setExpenses((prev) => [newExpense, ...prev]);
  }, []);

  const deleteExpense = useCallback((id: string) => {
    setExpenses((prev) => prev.filter((expense) => expense.id !== id));
  }, []);

  const filteredExpenses = useMemo(() => {
    const sorted = [...expenses].sort((a, b) => b.createdAt - a.createdAt);
    if (filter === "all") return sorted;
    return sorted.filter((expense) => expense.category === filter);
  }, [expenses, filter]);

  const summary = useMemo(() => {
    const total = expenses.reduce((sum, expense) => sum + expense.amount, 0);
    const count = expenses.length;
    const largest = expenses.reduce(
      (max, expense) => (expense.amount > max ? expense.amount : max),
      0
    );
    return { total, count, largest };
  }, [expenses]);

  return {
    expenses: filteredExpenses,
    allExpenses: expenses,
    filter,
    setFilter,
    addExpense,
    deleteExpense,
    summary,
    isLoaded,
  };
}
