"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";

const WEDDING = new Date("2026-06-20T11:00:00");

function getTimeLeft() {
  const diff = WEDDING.getTime() - Date.now();
  if (diff <= 0) return null;
  return {
    days: Math.floor(diff / 86400000),
    hours: Math.floor((diff % 86400000) / 3600000),
    minutes: Math.floor((diff % 3600000) / 60000),
    seconds: Math.floor((diff % 60000) / 1000),
  };
}

function Bloc({
  value,
  label,
  color,
}: {
  value: number;
  label: string;
  color: string;
}) {
  return (
    <div
      className="flex flex-col items-center justify-center rounded-2xl p-4 md:p-6"
      style={{ background: `${color}18`, border: `2px solid ${color}30` }}
    >
      <AnimatePresence mode="wait">
        <motion.span
          key={value}
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 20, opacity: 0 }}
          transition={{ duration: 0.3 }}
          className="font-display text-5xl font-bold tabular-nums md:text-6xl"
          style={{ color }}
        >
          {String(value).padStart(2, "0")}
        </motion.span>
      </AnimatePresence>
      <span className="mt-2 font-body text-xs uppercase tracking-widest text-muted">
        {label}
      </span>
    </div>
  );
}

export default function Countdown() {
  const [time, setTime] = useState<ReturnType<typeof getTimeLeft> | undefined>(
    undefined
  );

  useEffect(() => {
    setTime(getTimeLeft());
    const id = setInterval(() => setTime(getTimeLeft()), 1000);
    return () => clearInterval(id);
  }, []);

  const isWeddingDay =
    time === null && new Date().toDateString() === WEDDING.toDateString();

  return (
    <div
      className="rounded-3xl border-2 border-border bg-card p-6 md:p-8"
      aria-label="Compte à rebours jusqu'au mariage"
    >
      <div className="mb-6 flex items-center gap-2">
        <span className="text-2xl" aria-hidden>
          ⏳
        </span>
        <span className="font-hand text-xl text-rose">Plus que...</span>
      </div>

      {isWeddingDay ? (
        <div className="py-6 text-center">
          <p className="font-display text-4xl text-rose">
            C&apos;est aujourd&apos;hui ! 🎊
          </p>
          <p className="mt-2 font-hand text-2xl text-muted">Vive les mariés !</p>
        </div>
      ) : time ? (
        <div className="grid grid-cols-4 gap-3 md:gap-4">
          <Bloc value={time.days} label="jours" color="#F4436C" />
          <Bloc value={time.hours} label="heures" color="#FF8C69" />
          <Bloc value={time.minutes} label="minutes" color="#A78BFA" />
          <Bloc value={time.seconds} label="secondes" color="#3ECFB2" />
        </div>
      ) : time === null ? (
        <p className="text-center font-hand text-2xl text-muted">
          C&apos;était le plus beau jour 💛
        </p>
      ) : (
        <div className="grid grid-cols-4 gap-3 md:gap-4">
          {[0, 0, 0, 0].map((_, i) => (
            <div
              key={i}
              className="h-24 animate-pulse rounded-2xl bg-border md:h-28"
            />
          ))}
        </div>
      )}
    </div>
  );
}
