import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

interface Toast {
  id: string;
  nickname: string;
  delta: number;
}

export function ScoreToast() {
  const [toasts, setToasts] = useState<Toast[]>([]);

  useEffect(() => {
    function handler(e: Event) {
      const detail = (e as CustomEvent).detail as {
        nickname: string;
        delta: number;
      };
      const id = Math.random().toString(36).slice(2);
      setToasts((prev) => [...prev, { id, ...detail }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 2000);
    }
    window.addEventListener("score-toast", handler);
    return () => window.removeEventListener("score-toast", handler);
  }, []);

  return (
    <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 pointer-events-none">
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.div
            key={t.id}
            initial={{ opacity: 0, y: -20, scale: 0.8 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.8 }}
            className="bg-yalda-green text-white font-bold rounded-full px-4 py-2 shadow-card mb-2 text-center"
          >
            {t.delta > 0 ? `+${t.delta}` : t.delta} — {t.nickname} 🎉
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
