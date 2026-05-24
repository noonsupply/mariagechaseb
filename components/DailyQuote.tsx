"use client";

import { motion } from "framer-motion";
import { useEffect, useState } from "react";

type Quote = { text: string; author: string };

const FALLBACK: Quote = {
  text: "Aimer, c'est trouver sa richesse en autrui.",
  author: "Bossuet",
};

export default function DailyQuote() {
  const [quote, setQuote] = useState<Quote | null>(null);

  useEffect(() => {
    fetch("/api/quote")
      .then((r) => r.json())
      .then((d: Quote) => setQuote(d))
      .catch(() => setQuote(FALLBACK));
  }, []);

  return (
    <div
      className="flex h-full flex-col justify-between rounded-3xl border-2 border-border bg-card p-6 md:p-8"
      aria-label="Pensée du jour"
    >
      <div className="mb-4 flex items-center gap-2">
        <span className="text-2xl" aria-hidden>
          💬
        </span>
        <span className="font-hand text-xl text-lavender">Pensée du jour</span>
      </div>

      {quote ? (
        <motion.div
          initial={{ opacity: 0, rotate: -1 }}
          animate={{ opacity: 1, rotate: 0 }}
          transition={{ duration: 0.6 }}
          className="flex flex-1 flex-col justify-center"
        >
          <span
            className="mb-2 block font-display text-7xl leading-none text-lavender/40"
            aria-hidden
          >
            &ldquo;
          </span>
          <p className="font-display text-xl italic leading-snug text-dark md:text-2xl">
            {quote.text}
          </p>
          <p className="mt-4 font-hand text-lg text-muted">— {quote.author}</p>
        </motion.div>
      ) : (
        <div className="flex flex-1 items-center justify-center">
          <div
            className="h-8 w-8 animate-spin rounded-full border-2 border-lavender border-t-transparent"
            role="status"
            aria-label="Chargement"
          />
        </div>
      )}
    </div>
  );
}
