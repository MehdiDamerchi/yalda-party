import { useState } from "react";
import { GameComponentProps } from "../types";

export function TwentyOne({ players, onFinish }: GameComponentProps) {
  const [count, setCount] = useState(0);
  const [turn, setTurn] = useState(0);
  const [log, setLog] = useState<string[]>([]);
  const current = players[turn % Math.max(players.length, 1)];

  function addNumbers(n: number) {
    const newCount = count + n;
    if (newCount > 21) return;
    const nums = Array.from({ length: n }, (_, i) => count + i + 1).join(", ");
    const newLog = [...log, `${current.nickname}: ${nums}`];
    if (newCount === 21) {
      newLog.push(`💥 ${current.nickname} گفت ۲۱ — باخته!`);
      setLog(newLog);
      setTimeout(() => {
        setCount(0);
        setLog([]);
        setTurn((t) => t + 1);
      }, 2500);
    } else {
      setLog(newLog);
      setCount(newCount);
      setTurn((t) => t + 1);
    }
  }

  return (
    <div className="flex flex-col items-center gap-4 py-6">
      <div className="chip text-base">🎯 نوبت: {current.nickname}</div>
      <div className="card p-6 max-w-lg w-full">
        <div className="text-center mb-4">
          <p className="text-sm text-yalda-ink/60 dark:text-yalda-darkInk/60 mb-1">
            عدد فعلی:
          </p>
          <div className="text-5xl font-extrabold text-yalda-red">{count}</div>
        </div>
        <div className="bg-yalda-cream/60 dark:bg-white/5 rounded-2xl p-3 mb-4 max-h-40 overflow-y-auto text-sm">
          {log.length === 0 ? (
            <p className="text-yalda-ink/50 dark:text-yalda-darkInk/50 text-center">
              هنوز کسی عددی نگفته…
            </p>
          ) : (
            log.map((line, i) => (
              <p key={i} className="mb-1">
                {line}
              </p>
            ))
          )}
        </div>
        <p className="text-sm text-yalda-ink/70 dark:text-yalda-darkInk/70 mb-2 text-center">
          چند عدد بگو؟ (۱ تا ۳)
        </p>
        <div className="flex flex-wrap gap-2 justify-center">
          {[1, 2, 3].map((n) => (
            <button
              key={n}
              className="btn-primary px-6"
              disabled={count + n > 21}
              onClick={() => addNumbers(n)}
            >
              {n} عدد
            </button>
          ))}
        </div>
      </div>
      <button className="btn-ghost mt-6" onClick={onFinish}>
        پایان بازی
      </button>
    </div>
  );
}
