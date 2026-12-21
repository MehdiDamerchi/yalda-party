import { useState } from "react";
import { GameComponentProps } from "../types";
import { RIDDLES } from "../content";

export function Riddles({ players, onScore, onFinish }: GameComponentProps) {
  const [qIdx, setQIdx] = useState(0);
  const [turn, setTurn] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const current = RIDDLES[qIdx % RIDDLES.length];
  const player = players[turn % Math.max(players.length, 1)];

  function correct() {
    onScore(player.id, 10);
    next();
  }
  function wrong() {
    next();
  }
  function next() {
    setRevealed(false);
    setTurn((t) => t + 1);
    setQIdx((i) => i + 1);
  }

  return (
    <div className="flex flex-col items-center gap-4 py-6">
      <div className="chip text-base">🎯 {player.nickname}</div>
      <div className="card p-6 max-w-md text-center w-full">
        <div className="text-sm text-yalda-ink/60 dark:text-yalda-darkInk/60 mb-2">
          چیستان {qIdx + 1}
        </div>
        <p className="text-lg font-semibold">{current.q}</p>
        {revealed && (
          <p className="mt-3 text-yalda-green dark:text-yalda-pink font-bold">
            پاسخ: {current.a}
          </p>
        )}
      </div>
      {!revealed ? (
        <button className="btn-primary" onClick={() => setRevealed(true)}>
          نمایش پاسخ
        </button>
      ) : (
        <div className="flex flex-col sm:flex-row gap-3">
          <button className="btn-secondary" onClick={correct}>
            درست ✅ (+۱۰)
          </button>
          <button className="btn-ghost" onClick={wrong}>
            غلط ❌
          </button>
        </div>
      )}
      <button className="btn-ghost mt-6" onClick={onFinish}>
        پایان بازی
      </button>
    </div>
  );
}
