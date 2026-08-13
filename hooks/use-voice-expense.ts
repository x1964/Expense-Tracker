"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { todayISO } from "@/lib/utils";
import type { ExpenseCategory, ExpenseFormData } from "@/types/expense";
import type {
  SpeechRecognitionConstructorLike,
  SpeechRecognitionLike,
} from "@/types/speech-recognition";

type VoiceExpenseParseResult = {
  data: ExpenseFormData | null;
  error?: string | null;
};

function parseVoiceExpense(rawText: string): VoiceExpenseParseResult {
  const text = rawText.trim();
  if (!text) {
    return { data: null, error: "No speech detected." };
  }

  const amountMatch = text.match(/(?:\$)?(\d+(?:\.\d{1,2})?)/);
  if (!amountMatch) {
    return {
      data: null,
      error: "Couldn't understand what you said. Please try again.",
    };
  }

  const amount = Number(amountMatch[1]);
  const lower = text.toLowerCase();

  const category: ExpenseCategory =
    lower.includes("food") ||
    lower.includes("lunch") ||
    lower.includes("dinner") ||
    lower.includes("breakfast")
      ? "food"
      : lower.includes("travel") ||
          lower.includes("uber") ||
          lower.includes("taxi") ||
          lower.includes("bus") ||
          lower.includes("train") ||
          lower.includes("flight")
        ? "transport"
        : lower.includes("rent") ||
            lower.includes("housing") ||
            lower.includes("mortgage") ||
            lower.includes("bill") ||
            lower.includes("electricity") ||
            lower.includes("internet") ||
            lower.includes("water")
          ? "bills"
          : lower.includes("shopping") ||
              lower.includes("shop") ||
              lower.includes("clothes") ||
              lower.includes("purchase")
            ? "shopping"
            : lower.includes("movie") ||
                lower.includes("cinema") ||
                lower.includes("game") ||
                lower.includes("concert")
              ? "entertainment"
              : lower.includes("doctor") ||
                  lower.includes("medicine") ||
                  lower.includes("pharmacy") ||
                  lower.includes("hospital")
                ? "health"
                : "other";

  const title =
    text
      .replace(new RegExp(`\\b${amountMatch[1]}\\b`, "i"), "")
      .replace(/\b(?:spent|paid|bought|buy|for|on|at)\b/gi, "")
      .replace(/\s+/g, " ")
      .trim() || "Expense";

  return {
    data: {
      title,
      amount,
      category,
      date: todayISO(),
    },
  };
}

export type VoiceExpenseStatus =
  | "idle"
  | "listening"
  | "processing"
  | "success"
  | "error"
  | "unsupported";

interface UseVoiceExpenseResult {
  status: VoiceExpenseStatus;
  transcript: string;
  error: string | null;
  detected: ExpenseFormData | null;
  isSupported: boolean;
  startListening: () => void;
  stopListening: () => void;
  reset: () => void;
}

function getSpeechRecognitionCtor(): SpeechRecognitionConstructorLike | null {
  if (typeof window === "undefined") return null;
  return window.SpeechRecognition ?? window.webkitSpeechRecognition ?? null;
}

/**
 * Encapsulates SpeechRecognition setup/teardown, the recognized transcript,
 * a small status state machine, and keyword parsing into an ExpenseFormData
 * preview. Nothing here touches localStorage or creates an expense —
 * the caller decides what to do with `detected`.
 */
export function useVoiceExpense(): UseVoiceExpenseResult {
  const [status, setStatus] = useState<VoiceExpenseStatus>(() =>
    getSpeechRecognitionCtor() ? "idle" : "unsupported",
  );
  const [transcript, setTranscript] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [detected, setDetected] = useState<ExpenseFormData | null>(null);
  const [isSupported, setIsSupported] = useState(
    () => getSpeechRecognitionCtor() !== null,
  );

  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);

  useEffect(() => {
    return () => {
      recognitionRef.current?.abort();
      recognitionRef.current = null;
    };
  }, []);

  const startListening = useCallback(() => {
    const Ctor = getSpeechRecognitionCtor();
    if (!Ctor) {
      setIsSupported(false);
      setStatus("unsupported");
      setError("Voice input isn't supported in this browser.");
      return;
    }

    setError(null);
    setDetected(null);
    setTranscript("");
    setStatus("listening");

    const recognition = new Ctor();
    recognition.lang = "en-US";
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onresult = (event) => {
      const said = event.results[0]?.[0]?.transcript ?? "";
      setTranscript(said);
      setStatus("processing");

      const outcome = parseVoiceExpense(said);
      if (!outcome.data) {
        setStatus("error");
        setError(
          outcome.error ??
            "Couldn't understand what you said. Please try again.",
        );
        return;
      }

      setDetected({
        title: outcome.data.title,
        amount: outcome.data.amount,
        category: outcome.data.category,
        date: todayISO(),
      });
      setStatus("success");
    };

    recognition.onerror = (event) => {
      if (
        event.error === "not-allowed" ||
        event.error === "service-not-allowed"
      ) {
        setError("Microphone permission was denied.");
      } else if (event.error === "no-speech") {
        setError("Didn't catch that. Please try again.");
      } else {
        setError("Couldn't understand what you said. Please try again.");
      }
      setStatus("error");
    };

    recognition.onend = () => {
      // Only fall back to idle if nothing else (result/error) already
      // moved the status forward.
      setStatus((prev) => (prev === "listening" ? "idle" : prev));
      recognitionRef.current = null;
    };

    recognitionRef.current = recognition;

    try {
      recognition.start();
    } catch {
      setStatus("error");
      setError("Couldn't start voice input. Please try again.");
    }
  }, []);

  const stopListening = useCallback(() => {
    recognitionRef.current?.stop();
  }, []);

  const reset = useCallback(() => {
    setStatus((prev) => (prev === "unsupported" ? "unsupported" : "idle"));
    setTranscript("");
    setError(null);
    setDetected(null);
  }, []);

  return {
    status,
    transcript,
    error,
    detected,
    isSupported,
    startListening,
    stopListening,
    reset,
  };
}
