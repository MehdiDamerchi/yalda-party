import { useState } from "react";
import { GameComponentProps } from "../types";
import { QUIZ } from "../content";

export function Quiz({ players, onScore, onFinish }: GameComponentProps) {
  const [idx, setIdx] = useState(0);
  const [turn, setTurn] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const q = QUIZ[idx % QUIZ.length];
  const player = players[turn % Math.max(players.length, 1)];

  function choose(i: number) {
    if (picked !== null) return;
    setPicked(i);
    if (i === q.ans) onScore(player.id, 10);
  }
  function next() {
    setPicked(null);
    setTurn((t) => t + 1);
    setIdx((i) => i + 1);
  }

  return (
    <div className="flex flex-col items-center gap-4 py-6">
      <div className="chip text-base">🎯 {player.nickname}</div>
      <div className="card p-6 max-w-lg w-full">
        <div className="text-sm text-yalda-ink/60 dark:text-yalda-darkInk/60 mb-2">
          سوال {idx + 1}
        </div>
        <p className="text-lg font-semibold mb-4">{q.q}</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {q.opts.map((opt, i) => {
            const isAnswer = i === q.ans;
            const isPicked = picked === i;
            const show = picked !== null;
            return (
              <button
                key={i}
                onClick={() => choose(i)}
                disabled={picked !== null}
                className={
                  "rounded-2xl px-4 py-3 border text-right transition " +
                  (show
                    ? isAnswer
                      ? "bg-yalda-green text-white border-yalda-green"
                      : isPicked
                        ? "bg-yalda-red/80 text-white border-yalda-red"
                        : "bg-white/60 dark:bg-white/5 opacity-60 border-yalda-ink/10 dark:border-white/10"
                    : "bg-white dark:bg-white/10 hover:bg-yalda-pink/30 dark:hover:bg-yalda-pink/20 border-yalda-ink/10 dark:border-white/10")
                }
              >
                {opt}
              </button>
            );
          })}
        </div>
        {picked !== null && (
          <button className="btn-primary mt-4 w-full" onClick={next}>
            سوال بعدی →
          </button>
        )}
      </div>
      <button className="btn-ghost mt-6" onClick={onFinish}>
        پایان بازی
      </button>
    </div>
  );
}
