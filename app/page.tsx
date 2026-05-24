"use client";

import Countdown from "@/components/Countdown";
import DailyQuote from "@/components/DailyQuote";
import MemoryGame from "@/components/MemoryGame";
import ScratchCard from "@/components/ScratchCard";
import { motion } from "framer-motion";

const stagger = {
  hidden: {},
  show: { transition: { staggerChildren: 0.15 } },
};

const fadeUp = {
  hidden: { opacity: 0, y: 32 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] as const },
  },
};

export default function Home() {
  return (
    <main className="mx-auto min-h-screen max-w-4xl px-4 py-10">
      <motion.header
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7 }}
        className="mb-12 text-center"
      >
        <span className="mb-3 inline-block rounded-full bg-rose px-4 py-1 font-hand text-sm text-white">
          une surprise pour vous deux 💌
        </span>

        <h1 className="font-display text-6xl font-bold leading-none text-dark md:text-8xl">
          Charlène
          <span className="text-rose"> & </span>
          Sébastien
        </h1>

        <p className="mt-3 font-hand text-2xl text-muted">
          20 juin 2026 — le grand saut 💍
        </p>
      </motion.header>

      <motion.div
        variants={stagger}
        initial="hidden"
        animate="show"
        className="space-y-6"
      >
        <motion.div variants={fadeUp}>
          <Countdown />
        </motion.div>

        <motion.div
          variants={fadeUp}
          className="grid grid-cols-1 gap-6 md:grid-cols-2"
        >
          <ScratchCard />
          <DailyQuote />
        </motion.div>

        <motion.div variants={fadeUp}>
          <MemoryGame />
        </motion.div>
      </motion.div>

      <motion.footer
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.2 }}
        className="mt-16 text-center font-hand text-xl text-muted"
      >
        fait avec 💛 par leurs amis — vive les mariés !
      </motion.footer>
    </main>
  );
}
