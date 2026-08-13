"use client";

import { CATEGORIES } from "@/lib/constants";
import { cn } from "@/lib/utils";
import type { ExpenseFilter } from "@/types/expense";

interface CategoryFilterProps {
  filter: ExpenseFilter;
  onChange: (filter: ExpenseFilter) => void;
}

export default function CategoryFilter({
  filter,
  onChange,
}: CategoryFilterProps) {
  return (
    <div
      role="tablist"
      aria-label="Filter expenses by category"
      className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1 pb-1"
    >
      <FilterPill
        label="All"
        active={filter === "all"}
        onClick={() => onChange("all")}
      />
      {CATEGORIES.map((category) => (
        <FilterPill
          key={category.value}
          label={`${category.emoji} ${category.label}`}
          active={filter === category.value}
          onClick={() => onChange(category.value)}
        />
      ))}
    </div>
  );
}

function FilterPill({
  label,
  active,
  onClick,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={active}
      onClick={onClick}
      className={cn(
        "shrink-0 rounded-full border px-4 py-2 text-sm font-medium whitespace-nowrap transition-colors duration-150",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background",
        active
          ? "border-accent bg-accent text-foreground"
          : "border-border bg-surface text-muted hover:border-foreground/20 hover:text-foreground",
      )}
    >
      {label}
    </button>
  );
}
