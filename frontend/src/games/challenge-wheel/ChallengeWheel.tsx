import { useState } from "react";
import { motion } from "framer-motion";
import { GameComponentProps } from "../types";
import { CHALLENGES } from "../content";

export function ChallengeWheel({ players, onFinish }: GameComponentProps) {
  const [idx, setIdx] = useState<number | null>(null);
  const [turn, setTurn] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [rotation, setRotation] = useState(0);
  const current = players[turn % Math.max(players.length, 1)];

  function spin() {
    if (spinning) return;
    setSpinning(true);
    const pick = Math.floor(Math.random() * CHALLENGES.length);
    // چرخش تصادفی + چند دور کامل
    const extraSpins = 3 + Math.floor(Math.random() * 3);
    const targetRotation =
      rotation + extraSpins * 360 + pick * (360 / CHALLENGES.length);
    setRotation(targetRotation);
    setTimeout(() => {
      setIdx(pick);
      setTurn((t) => t + 1);
      setSpinning(false);
    }, 2200);
  }

  return (
    <div className="flex flex-col items-center gap-4 py-6">
      <div className="chip text-base">🎯 {current.nickname}</div>

      <div className="relative w-48 h-48 sm:w-56 sm:h-56">
        <motion.div
          animate={{ rotate: rotation }}
          transition={{ duration: 2, ease: "easeOut" }}
          className="w-full h-full rounded-full bg-gradient-to-br from-yalda-gold to-yalda-red shadow-card grid place-items-center text-6xl border-8 border-yalda-cream dark:border-yalda-darkCard"
        >
          🎡
        </motion.div>
        {/* پیکان */}
        <div className="absolute -top-2 left-1/2 -translate-x-1/2 w-0 h-0 border-l-[12px] border-r-[12px] border-t-[20px] border-l-transparent border-r-transparent border-t-yalda-ink dark:border-t-yalda-darkInk" />
      </div>

      <button className="btn-primary" onClick={spin} disabled={spinning}>
        {spinning ? "در حال چرخش…" : "چرخ را بچرخان!"}
      </button>

      {idx !== null && !spinning && (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="card p-6 max-w-md text-center"
        >
          <div className="text-5xl mb-2">{CHALLENGES[idx].emoji}</div>
          <h3 className="text-xl font-bold mb-1">{CHALLENGES[idx].title}</h3>
          <p className="text-yalda-ink/70 dark:text-yalda-darkInk/70">
            {CHALLENGES[idx].desc}
          </p>
        </motion.div>
      )}

      <button className="btn-ghost mt-6" onClick={onFinish}>
        پایان بازی
      </button>
    </div>
  );
}
