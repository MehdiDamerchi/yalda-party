import { useState } from "react";
import { GameComponentProps } from "../types";
import { EMOTIONAL_QUESTIONS } from "../content";

export function EmotionalQuestions({ players, onFinish }: GameComponentProps) {
  const [idx, setIdx] = useState(() =>
    Math.floor(Math.random() * EMOTIONAL_QUESTIONS.length),
  );
  const [turn, setTurn] = useState(0);
  const current = players[turn % Math.max(players.length, 1)];

  function next() {
    setTurn((t) => t + 1);
    setIdx(Math.floor(Math.random() * EMOTIONAL_QUESTIONS.length));
  }

  return (
    <div className="flex flex-col items-center gap-4 py-6">
      <div className="chip text-base">🎯 {current.nickname}</div>
      <div className="card p-6 max-w-lg text-center">
        <div className="text-sm text-yalda-ink/60 dark:text-yalda-darkInk/60 mb-2">
          سوال احساسی و خاطره
        </div>
        <p className="text-xl font-semibold leading-relaxed">
          {EMOTIONAL_QUESTIONS[idx]}
        </p>
      </div>
      <button className="btn-primary" onClick={next}>
        سوال بعدی →
      </button>
      <button className="btn-ghost mt-6" onClick={onFinish}>
        پایان بازی
      </button>
    </div>
  );
}
