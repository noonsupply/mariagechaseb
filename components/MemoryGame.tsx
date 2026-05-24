"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useCallback, useEffect, useState } from "react";

const PAIRS = [
  { emoji: "💍", label: "Alliances" },
  { emoji: "💐", label: "Bouquet" },
  { emoji: "🎂", label: "Gâteau" },
  { emoji: "💌", label: "Faire-part" },
  { emoji: "🥂", label: "Champagne" },
  { emoji: "💃", label: "La danse" },
  { emoji: "📸", label: "Photos" },
  { emoji: "🚗", label: "Déco voiture" },
];

type Card = {
  id: number;
  emoji: string;
  label: string;
  flipped: boolean;
  matched: boolean;
};

function shuffle<T>(arr: T[]): T[] {
  return [...arr].sort(() => Math.random() - 0.5);
}

function initCards(): Card[] {
  return shuffle([...PAIRS, ...PAIRS]).map((p, i) => ({
    id: i,
    emoji: p.emoji,
    label: p.label,
    flipped: false,
    matched: false,
  }));
}

const FUN_MESSAGES = [
  (moves: number, time: number) =>
    `${moves} coups en ${time}s — t'es un génie ou tu as triché ?`,
  (moves: number, time: number) =>
    `${time}s chrono ! Charlène et Seb sont impressionnés.`,
  (_moves: number, _time: number) =>
    `Seulement ${_moves} coups ? Même Seb n'aurait pas fait mieux.`,
];

export default function MemoryGame() {
  const [cards, setCards] = useState<Card[]>([]);
  const [selected, setSelected] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [time, setTime] = useState(0);
  const [running, setRunning] = useState(false);
  const [won, setWon] = useState(false);
  const [lock, setLock] = useState(false);

  const restart = useCallback(() => {
    setCards(initCards());
    setSelected([]);
    setMoves(0);
    setTime(0);
    setRunning(false);
    setWon(false);
    setLock(false);
  }, []);

  useEffect(() => {
    restart();
  }, [restart]);

  useEffect(() => {
    if (!running || won) return;
    const id = setInterval(() => setTime((t) => t + 1), 1000);
    return () => clearInterval(id);
  }, [running, won]);

  useEffect(() => {
    if (cards.length > 0 && cards.every((c) => c.matched)) {
      setWon(true);
      setRunning(false);
      void import("canvas-confetti").then((m) => {
        m.default({
          particleCount: 120,
          spread: 80,
          origin: { y: 0.5 },
          colors: ["#F4436C", "#F5C518", "#3ECFB2", "#A78BFA", "#FF8C69"],
        });
      });
    }
  }, [cards]);

  const flip = useCallback(
    (id: number) => {
      if (lock || selected.length >= 2) return;
      const card = cards.find((c) => c.id === id);
      if (!card || card.flipped || card.matched) return;

      if (!running) setRunning(true);

      const next = cards.map((c) =>
        c.id === id ? { ...c, flipped: true } : c
      );
      const newSelected = [...selected, id];
      setCards(next);
      setSelected(newSelected);

      if (newSelected.length === 2) {
        setLock(true);
        setMoves((m) => m + 1);
        const [a, b] = newSelected.map(
          (sid) => next.find((c) => c.id === sid)!
        );
        if (a.emoji === b.emoji) {
          setTimeout(() => {
            setCards((prev) =>
              prev.map((c) =>
                c.id === a.id || c.id === b.id
                  ? { ...c, matched: true, flipped: false }
                  : c
              )
            );
            setSelected([]);
            setLock(false);
          }, 500);
        } else {
          setTimeout(() => {
            setCards((prev) =>
              prev.map((c) =>
                c.id === a.id || c.id === b.id ? { ...c, flipped: false } : c
              )
            );
            setSelected([]);
            setLock(false);
          }, 900);
        }
      }
    },
    [cards, selected, running, lock]
  );

  return (
    <div
      className="rounded-3xl border-2 border-border bg-card p-6 md:p-8"
      aria-label="Jeu de mémoire du mariage"
    >
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="text-2xl" aria-hidden>
            🃏
          </span>
          <span className="font-hand text-xl text-mint">Memory du couple</span>
        </div>
        <div className="flex gap-4 font-body text-sm text-muted">
          <span>⏱ {time}s</span>
          <span>🖱 {moves} coups</span>
        </div>
      </div>

      <div className="mx-auto grid max-w-sm grid-cols-4 gap-2 md:gap-3">
        {cards.map((card) => (
          <motion.button
            key={card.id}
            type="button"
            onClick={() => flip(card.id)}
            disabled={lock || card.flipped || card.matched}
            aria-label={
              card.matched
                ? `${card.label}, paire trouvée`
                : card.flipped
                  ? card.label
                  : "Carte face cachée, cliquer pour retourner"
            }
            className="relative aspect-square cursor-pointer rounded-xl border-0 bg-transparent p-0"
            style={{ perspective: 600 }}
            whileHover={
              !card.flipped && !card.matched ? { scale: 1.05 } : undefined
            }
            whileTap={
              !card.flipped && !card.matched ? { scale: 0.95 } : undefined
            }
          >
            <motion.div
              animate={{ rotateY: card.flipped || card.matched ? 180 : 0 }}
              transition={{ duration: 0.4, type: "spring", stiffness: 200 }}
              className="h-full w-full"
              style={{ transformStyle: "preserve-3d" }}
            >
              <div
                className="absolute inset-0 flex items-center justify-center rounded-xl"
                style={{
                  backfaceVisibility: "hidden",
                  background: "#FBEAF0",
                  border: "2px solid #F4C0D1",
                }}
              >
                <span className="text-[22px] text-rose" aria-hidden>
                  ♡
                </span>
              </div>
              <div
                className="absolute inset-0 flex flex-col items-center justify-center gap-1 rounded-xl"
                style={{
                  backfaceVisibility: "hidden",
                  transform: "rotateY(180deg)",
                  background: card.matched ? "#E8FBF6" : "#FFFBF5",
                  border: `2px solid ${card.matched ? "#3ECFB2" : "#F0E6EA"}`,
                }}
              >
                <span className="text-2xl" aria-hidden>
                  {card.emoji}
                </span>
                <span className="font-hand text-xs text-muted">{card.label}</span>
              </div>
            </motion.div>
          </motion.button>
        ))}
      </div>

      <AnimatePresence>
        {won && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            className="mt-6 rounded-2xl p-5 text-center"
            style={{ background: "#FFF0F4", border: "2px solid #F4C0D1" }}
          >
            <p className="mb-1 font-display text-2xl font-bold text-rose">
              Bravo champion·ne ! 🎉
            </p>
            <p className="mb-4 font-hand text-lg text-muted">
              {FUN_MESSAGES[moves % 3](moves, time)}
            </p>
            <button
              type="button"
              onClick={restart}
              className="rounded-full bg-rose px-6 py-2 font-body font-medium text-white transition-all hover:scale-105"
            >
              Rejouer
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {!won && cards.length > 0 && (
        <div className="mt-4 text-center">
          <button
            type="button"
            onClick={restart}
            className="cursor-pointer border-none bg-transparent font-hand text-sm text-muted underline"
          >
            recommencer
          </button>
        </div>
      )}
    </div>
  );
}
