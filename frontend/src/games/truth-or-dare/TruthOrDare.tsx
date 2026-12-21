import { useState } from "react";
import { GameComponentProps } from "../types";
import { TRUTHS, DARES } from "../content";

export function TruthOrDare({ players, onFinish }: GameComponentProps) {
  const [idx, setIdx] = useState(0);
  const [mode, setMode] = useState<"idle" | "truth" | "dare">("idle");
  const [prompt, setPrompt] = useState("");
  const current = players[idx % Math.max(players.length, 1)];

  function pick(kind: "truth" | "dare") {
    const pool = kind === "truth" ? TRUTHS : DARES;
    setPrompt(pool[Math.floor(Math.random() * pool.length)]);
    setMode(kind);
  }
  function next() {
    setMode("idle");
    setPrompt("");
    setIdx((i) => i + 1);
  }

  return (
    <div className="flex flex-col items-center gap-4 py-6">
      <p className="text-sm text-yalda-ink/60 dark:text-yalda-darkInk/60">
        نوبت:
      </p>
      <div className="chip text-base">🎯 {current.nickname}</div>
      {mode === "idle" ? (
        <div className="flex flex-col sm:flex-row gap-3 mt-4">
          <button className="btn-secondary" onClick={() => pick("truth")}>
            حقیقت 💬
          </button>
          <button className="btn-primary" onClick={() => pick("dare")}>
            جرأت 🔥
          </button>
        </div>
      ) : (
        <div className="card p-6 max-w-md text-center">
          <div className="text-sm text-yalda-ink/60 dark:text-yalda-darkInk/60 mb-2">
            {mode === "truth" ? "حقیقت" : "جرأت"}
          </div>
          <p className="text-lg font-semibold mb-4">{prompt}</p>
          <button className="btn-primary" onClick={next}>
            نفر بعدی →
          </button>
        </div>
      )}
      <button className="btn-ghost mt-6" onClick={onFinish}>
        پایان بازی
      </button>
    </div>
  );
}
