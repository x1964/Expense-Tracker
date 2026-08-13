"use client";

import { useEffect, useRef, useState } from "react";
import { CATEGORIES, CATEGORY_MAP } from "@/lib/constants";
import { formatCurrency, todayISO } from "@/lib/utils";
import { useVoiceExpense } from "@/hooks/use-voice-expense";
import type { ExpenseCategory, ExpenseFormData } from "@/types/expense";

interface AddExpenseModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: ExpenseFormData) => void;
}

export default function AddExpenseModal({
  isOpen,
  onClose,
  onSubmit,
}: AddExpenseModalProps) {
  if (!isOpen) return null;

  // Remounting the form each time the modal opens gives every field a fresh
  // initial state without needing an effect-driven reset.
  return (
    <AddExpenseModalForm
      key="add-expense-form"
      onClose={onClose}
      onSubmit={onSubmit}
    />
  );
}

interface AddExpenseModalFormProps {
  onClose: () => void;
  onSubmit: (data: ExpenseFormData) => void;
}

function AddExpenseModalForm({ onClose, onSubmit }: AddExpenseModalFormProps) {
  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState<ExpenseCategory>("food");
  const [date, setDate] = useState(todayISO());
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const voice = useVoiceExpense();

  const dialogRef = useRef<HTMLDivElement>(null);
  const titleInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    // Focus the first field once the modal mounts
    const id = window.setTimeout(() => titleInputRef.current?.focus(), 0);

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }

    document.addEventListener("keydown", handleKeyDown);
    document.body.style.overflow = "hidden";

    return () => {
      window.clearTimeout(id);
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [onClose]);

  function handleOverlayClick(event: React.MouseEvent<HTMLDivElement>) {
    if (
      dialogRef.current &&
      !dialogRef.current.contains(event.target as Node)
    ) {
      onClose();
    }
  }

  // Number inputs still let the user type e/E/+/- which produces confusing
  // values (scientific notation, negative signs). Block them at the key level.
  function handleAmountKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (["e", "E", "+", "-"].includes(event.key)) {
      event.preventDefault();
    }
  }

  function handleVoiceButtonClick() {
    if (
      voice.status === "unsupported" ||
      voice.status === "listening" ||
      voice.status === "processing"
    ) {
      return;
    }
    setError(null);
    voice.startListening();
  }

  function handleUseVoiceExpense() {
    if (!voice.detected) return;

    setTitle(voice.detected.title);
    setAmount(String(voice.detected.amount));
    setCategory(voice.detected.category);
    setDate(voice.detected.date);
    setError(null);
    voice.reset();
    titleInputRef.current?.focus();
  }

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();

    const trimmedTitle = title.trim();
    const parsedAmount = Number(amount);

    if (!trimmedTitle) {
      setError("Please enter what you spent on.");
      titleInputRef.current?.focus();
      return;
    }
    if (!amount || Number.isNaN(parsedAmount) || parsedAmount <= 0) {
      setError("Please enter a valid amount greater than 0.");
      return;
    }
    if (!date) {
      setError("Please choose a date.");
      return;
    }

    setError(null);
    setIsSubmitting(true);
    try {
      onSubmit({
        title: trimmedTitle,
        amount: Math.round(parsedAmount * 100) / 100,
        category,
        date,
      });
      onClose();
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-foreground/40 p-0 backdrop-blur-sm sm:items-center sm:p-4"
      onMouseDown={handleOverlayClick}
      role="presentation"
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="add-expense-title"
        className="max-h-[90vh] w-full overflow-y-auto rounded-t-3xl border border-border bg-surface p-6 shadow-xl sm:max-w-md sm:rounded-3xl sm:p-8"
      >
        <div className="flex items-start justify-between">
          <h2
            id="add-expense-title"
            className="text-xl font-semibold tracking-tight text-foreground"
          >
            Add expense
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="rounded-full p-1.5 text-muted transition-colors duration-150 hover:bg-background hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 20 20"
              fill="currentColor"
              className="h-5 w-5"
              aria-hidden="true"
            >
              <path d="M6.28 5.22a.75.75 0 0 0-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 1 0 1.06 1.06L10 11.06l3.72 3.72a.75.75 0 1 0 1.06-1.06L11.06 10l3.72-3.72a.75.75 0 0 0-1.06-1.06L10 8.94 6.28 5.22Z" />
            </svg>
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          noValidate
          className="mt-6 flex flex-col gap-5"
        >
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="expense-title"
              className="text-sm font-medium text-foreground"
            >
              What did you spend on?
            </label>
            <input
              id="expense-title"
              ref={titleInputRef}
              type="text"
              value={title}
              maxLength={80}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="Lunch"
              aria-invalid={!!error}
              className="w-full rounded-xl border border-border bg-background px-4 py-2.5 text-foreground placeholder:text-muted/70 transition-colors duration-150 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/40"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="expense-amount"
              className="text-sm font-medium text-foreground"
            >
              Amount
            </label>
            <div className="relative">
              <span className="pointer-events-none absolute inset-y-0 left-4 flex items-center text-muted">
                $
              </span>
              <input
                id="expense-amount"
                type="number"
                inputMode="decimal"
                min="0.01"
                step="0.01"
                value={amount}
                onChange={(event) => setAmount(event.target.value)}
                onKeyDown={handleAmountKeyDown}
                onWheel={(event) => event.currentTarget.blur()}
                placeholder="24.50"
                aria-invalid={!!error}
                className="w-full rounded-xl border border-border bg-background py-2.5 pl-8 pr-4 text-foreground placeholder:text-muted/70 transition-colors duration-150 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/40"
              />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="expense-category"
              className="text-sm font-medium text-foreground"
            >
              Category
            </label>
            <select
              id="expense-category"
              value={category}
              onChange={(event) =>
                setCategory(event.target.value as ExpenseCategory)
              }
              className="w-full rounded-xl border border-border bg-background px-4 py-2.5 text-foreground transition-colors duration-150 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/40"
            >
              {CATEGORIES.map((cat) => (
                <option key={cat.value} value={cat.value}>
                  {cat.emoji} {cat.label}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="expense-date"
              className="text-sm font-medium text-foreground"
            >
              Date
            </label>
            <input
              id="expense-date"
              type="date"
              value={date}
              max={todayISO()}
              onChange={(event) => setDate(event.target.value)}
              className="w-full rounded-xl border border-border bg-background px-4 py-2.5 text-foreground transition-colors duration-150 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/40"
            />
          </div>

          {/* Voice input */}
          <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-border bg-background/60 p-4">
            <button
              type="button"
              onClick={handleVoiceButtonClick}
              disabled={voice.status === "unsupported"}
              aria-label="Add expense by voice"
              title="Add expense by voice"
              className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-4 py-2 text-sm font-medium text-foreground transition-colors duration-150 hover:bg-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent disabled:cursor-not-allowed disabled:opacity-50"
            >
              {voice.status === "listening" ? (
                <>
                  <span
                    aria-hidden="true"
                    className="h-2.5 w-2.5 rounded-full bg-red-500 motion-safe:animate-pulse"
                  />
                  Listening…
                </>
              ) : (
                <>🎙️ Add by voice</>
              )}
            </button>

            {voice.status === "unsupported" && (
              <p className="text-center text-xs text-muted">
                Voice input isn&apos;t supported in this browser. Please enter
                the expense manually.
              </p>
            )}

            {voice.status === "listening" && (
              <p className="text-center text-xs text-muted">
                Speak your expense — e.g. &ldquo;25 dollars on lunch&rdquo;.
              </p>
            )}

            {voice.status === "processing" && (
              <p className="text-center text-xs text-muted">
                Processing your expense…
              </p>
            )}

            {voice.transcript &&
              (voice.status === "processing" ||
                voice.status === "success" ||
                voice.status === "error") && (
                <p className="max-w-full text-center text-xs wrap-break-word text-muted italic">
                  You said: &ldquo;{voice.transcript}&rdquo;
                </p>
              )}

            {voice.status === "error" && voice.error && (
              <div
                role="alert"
                className="w-full rounded-xl bg-red-50 p-3 text-center text-xs text-red-600"
              >
                <p>{voice.error}</p>
                <p className="mt-1 text-red-500/80">
                  Try saying &ldquo;25 dollars on lunch&rdquo;.
                </p>
              </div>
            )}

            {voice.status === "success" && voice.detected && (
              <div className="w-full rounded-xl border border-accent/50 bg-accent/10 p-3">
                <p className="text-xs font-medium text-foreground">
                  ✓ Voice expense detected
                </p>
                <p className="mt-1 text-sm font-semibold text-foreground">
                  {voice.detected.title}
                </p>
                <p className="text-sm text-muted">
                  {formatCurrency(voice.detected.amount)} ·{" "}
                  {CATEGORY_MAP[voice.detected.category].label} · Today
                </p>
                <button
                  type="button"
                  onClick={handleUseVoiceExpense}
                  className="mt-2 w-full rounded-lg bg-accent px-3 py-2 text-sm font-medium text-foreground transition-colors duration-150 hover:bg-accent-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                >
                  Use this expense
                </button>
              </div>
            )}
          </div>

          {error && (
            <p role="alert" className="text-sm text-red-500">
              {error}
            </p>
          )}

          <div className="mt-2 flex gap-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 rounded-xl border border-border bg-surface px-4 py-2.5 font-medium text-foreground transition-colors duration-150 hover:bg-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent active:scale-[0.98]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex-1 rounded-xl bg-accent px-4 py-2.5 font-medium text-foreground transition-colors duration-150 hover:bg-accent-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting ? "Adding…" : "Add expense"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
