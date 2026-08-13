import { EXPENSE_CATEGORIES, type ExpenseCategory } from "@/types/expense";
import { CATEGORY_MAP } from "@/lib/constants";


/**
 * Pure, framework-free parsing of a spoken expense transcript.
 * No React, no browser APIs — safe to unit test directly.
 */

export interface ParsedVoiceExpense {
  title: string;
  amount: number;
  category: ExpenseCategory;
}

export interface VoiceParseOutcome {
  data: ParsedVoiceExpense | null;
  error: string | null;
}

type NonOtherCategory = Exclude<ExpenseCategory, "other">;

const CATEGORY_KEYWORDS: Record<NonOtherCategory, string[]> = {
  food: ["food", "lunch", "dinner", "breakfast", "restaurant", "meal"],
  transport: ["uber", "taxi", "bus", "metro", "transport", "fuel", "gas"],
  shopping: ["shopping", "clothes", "shoes", "purchase"],
  bills: ["bill", "bills", "electricity", "internet", "rent", "water"],
  entertainment: ["movie", "cinema", "game", "gaming", "concert"],
  health: ["doctor", "medicine", "pharmacy", "hospital"],
};

// Words that carry no useful meaning for a short expense title.
const FILLER_WORDS = new Set([
  "i",
  "spent",
  "paid",
  "pay",
  "on",
  "for",
  "a",
  "an",
  "the",
  "dollars",
  "dollar",
  "bucks",
  "usd",
  "of",
  "to",
  "today",
  "was",
  "is",
  "it",
  "just",
]);

const AMOUNT_PATTERN = /\$?(\d+(?:\.\d{1,2})?)/;

function detectCategory(words: string[]): ExpenseCategory {
  for (const category of EXPENSE_CATEGORIES) {
    if (category === "other") continue;
    const keywords = CATEGORY_KEYWORDS[category as NonOtherCategory];
    if (keywords.some((keyword) => words.includes(keyword))) {
      return category;
    }
  }
  return "other";
}

function toTitleCase(value: string): string {
  if (!value) return value;
  return value.charAt(0).toUpperCase() + value.slice(1);
}

function detectTitle(words: string[], category: ExpenseCategory): string {
  const meaningful = words.filter(
    (word) =>
      word.length > 0 && !FILLER_WORDS.has(word) && !AMOUNT_PATTERN.test(word),
  );

  if (meaningful.length === 0) {
    // Fall back to the category label rather than saving the raw transcript.
    return CATEGORY_MAP[category].label;
  }

  return toTitleCase(meaningful.slice(0, 4).join(" "));
}

export function parseVoiceExpense(rawTranscript: string): VoiceParseOutcome {
  const transcript = rawTranscript.trim();

  if (!transcript) {
    return {
      data: null,
      error: "Couldn't understand what you said. Please try again.",
    };
  }

  const amountMatch = transcript.match(AMOUNT_PATTERN);
  const amount = amountMatch ? Number(amountMatch[1]) : NaN;

  if (!amountMatch || Number.isNaN(amount) || amount <= 0) {
    return {
      data: null,
      error: 'Couldn\'t detect an amount. Try saying "25 dollars on lunch".',
    };
  }

  const words = transcript
    .toLowerCase()
    .replace(/[^a-z0-9.\s]/g, "")
    .split(/\s+/)
    .filter(Boolean);

  const category = detectCategory(words);
  const title = detectTitle(words, category);

  return {
    data: {
      title,
      amount: Math.round(amount * 100) / 100,
      category,
    },
    error: null,
  };
}
