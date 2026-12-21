import { useState } from "react";
import { GameComponentProps } from "../types";
import {
  NUMBER_GUESS_MIN,
  NUMBER_GUESS_MAX,
  NUMBER_GUESS_MAX_ATTEMPTS,
} from "../content";

export function NumberGuess({
  players,
  onScore,
  onFinish,
}: GameComponentProps) {
  const [secret] = useState(
    () =>
      Math.floor(Math.random() * (NUMBER_GUESS_MAX - NUMBER_GUESS_MIN + 1)) +
      NUMBER_GUESS_MIN,
  );
  const [attempts, setAttempts] = useState(NUMBER_GUESS_MAX_ATTEMPTS);
  const [guess, setGuess] = useState("");
  const [result, setResult] = useState<"higher" | "lower" | "correct" | null>(
    null,
  );
  const [turn, setTurn] = useState(0);
  const player = players[turn % Math.max(players.length, 1)];
  const done = result === "correct" || attempts === 0;

  function submit() {
    const n = Number(guess);
    if (!n || done) return;
    setAttempts((a) => a - 1);
    if (n === secret) {
      setResult("correct");
      onScore(player.id, 10);
    } else if (n < secret) {
      setResult("higher");
      setTurn((t) => t + 1);
    } else {
      setResult("lower");
      setTurn((t) => t + 1);
    }
    setGuess("");
  }

  return (
    <div className="flex flex-col items-center gap-4 py-6">
      <div className="chip text-base">🎯 {player.nickname}</div>
      <div className="card p-6 max-w-md w-full text-center">
        <p className="text-sm text-yalda-ink/60 dark:text-yalda-darkInk/60 mb-1">
          عدد بین ۱ تا ۱۰۰
        </p>
        <p className="text-sm text-yalda-ink/70 dark:text-yalda-darkInk/70 mb-3">
          فرصت: {attempts}
        </p>
        {result === "higher" && (
          <p className="text-yalda-green dark:text-yalda-pink font-bold mb-2">
            ⬆️ عدد بزرگ‌تر است
          </p>
        )}
        {result === "lower" && (
          <p className="text-yalda-red font-bold mb-2">⬇️ عدد کوچک‌تر است</p>
        )}
        {result === "correct" && (
          <p className="text-yalda-gold font-bold mb-2">
            🎉 درست! عدد {secret} بود.
          </p>
        )}
        {!done ? (
          <div className="flex gap-2 justify-center">
            <input
              className="input max-w-[140px]"
              type="number"
              placeholder="حدس…"
              value={guess}
              onChange={(e) => setGuess(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && submit()}
            />
            <button className="btn-primary px-4" onClick={submit}>
              حدس
            </button>
          </div>
        ) : (
          <p className="text-sm text-yalda-ink/70 dark:text-yalda-darkInk/70">
            بازی تمام شد
          </p>
        )}
      </div>
      <div className="flex flex-col sm:flex-row gap-2">
        <button className="btn-ghost" onClick={onFinish}>
          انصراف از بازی
        </button>
      </div>
    </div>
  );
}
