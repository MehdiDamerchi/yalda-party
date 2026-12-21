import { useState } from "react";
import { GameComponentProps } from "../types";
import { STORY_PROMPTS } from "../content";
import { recordStory } from "../../services/api";

export function Story({ players, onFinish }: GameComponentProps) {
  const [startIdx, setStartIdx] = useState(() =>
    Math.floor(Math.random() * STORY_PROMPTS.length),
  );
  const [turn, setTurn] = useState(0);
  const [parts, setParts] = useState<string[]>([]);
  const [input, setInput] = useState("");
  const current = players[turn % Math.max(players.length, 1)];

  function addPart() {
    const t = input.trim();
    if (!t) return;
    setParts((p) => [...p, t]);
    setInput("");
    setTurn((x) => x + 1);
  }

  function saveAndReset() {
    if (parts.length >= 2) {
      void recordStory(
        STORY_PROMPTS[startIdx],
        parts,
        players.map((p) => p.nickname),
      );
    }
    setParts([]);
    setTurn(0);
    setStartIdx(Math.floor(Math.random() * STORY_PROMPTS.length));
  }

  function handleFinish() {
    if (parts.length >= 2) {
      void recordStory(
        STORY_PROMPTS[startIdx],
        parts,
        players.map((p) => p.nickname),
      );
    }
    onFinish();
  }

  return (
    <div className="flex flex-col items-center gap-4 py-6">
      <div className="chip text-base">🎯 {current.nickname}</div>
      <div className="card p-6 max-w-2xl w-full">
        <div className="text-sm text-yalda-ink/60 dark:text-yalda-darkInk/60 mb-2">
          داستان جمعی
        </div>
        <p className="text-lg font-bold mb-4">{STORY_PROMPTS[startIdx]}</p>
        {parts.length > 0 && (
          <div className="bg-yalda-cream/60 dark:bg-white/5 rounded-2xl p-4 mb-4 max-h-64 overflow-y-auto">
            {parts.map((p, i) => (
              <p key={i} className="mb-2 leading-relaxed">
                {p}
              </p>
            ))}
          </div>
        )}
        <textarea
          className="input min-h-[80px]"
          placeholder="ادامه داستان…"
          value={input}
          onChange={(e) => setInput(e.target.value)}
        />
        <div className="flex flex-col sm:flex-row gap-2 mt-3">
          <button
            className="btn-primary flex-1"
            onClick={addPart}
            disabled={!input.trim()}
          >
            اضافه کن
          </button>
          <button className="btn-ghost" onClick={saveAndReset}>
            داستان جدید
          </button>
        </div>
      </div>
      <button className="btn-ghost mt-6" onClick={handleFinish}>
        پایان بازی
      </button>
    </div>
  );
}
