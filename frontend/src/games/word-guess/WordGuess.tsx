import { useState } from "react";
import { GameComponentProps } from "../types";
import { WORD_GUESS_WORDS } from "../content";

function pickWord(used: Set<string>): string {
  const pool = WORD_GUESS_WORDS.filter((w) => !used.has(w));
  const arr = pool.length > 0 ? pool : WORD_GUESS_WORDS;
  return arr[Math.floor(Math.random() * arr.length)];
}

export function WordGuess({ players, onScore, onFinish }: GameComponentProps) {
  const [word, setWord] = useState(() => pickWord(new Set()));
  const [used, setUsed] = useState<Set<string>>(new Set([word]));
  const [guessed, setGuessed] = useState<string[]>([]);
  const [status, setStatus] = useState<"playing" | "won">("playing");
  const [turn, setTurn] = useState(0);
  const [input, setInput] = useState("");
  const player = players[turn % Math.max(players.length, 1)];

  function guessLetter(letter: string) {
    if (status !== "playing" || guessed.includes(letter)) return;
    const next = [...guessed, letter];
    setGuessed(next);
    if (!word.includes(letter)) setTurn((t) => t + 1);
    const allFound = word.split("").every((c) => next.includes(c));
    if (allFound) {
      setStatus("won");
      onScore(player.id, 10);
    }
  }

  function submitWord() {
    const w = input.trim();
    if (!w) return;
    if (w === word) {
      setStatus("won");
      onScore(player.id, 10);
    } else setTurn((t) => t + 1);
    setInput("");
  }

  function nextWord() {
    const w = pickWord(used);
    setWord(w);
    setUsed(new Set([...used, w]));
    setGuessed([]);
    setStatus("playing");
    setInput("");
  }

  const masked = word
    .split("")
    .map((c) => (guessed.includes(c) ? c : "•"))
    .join(" ");
  const alphabet = "اآبپتثجچحخدذرزژسشصضطظعغفقکگلمنوهی";

  return (
    <div className="flex flex-col items-center gap-4 py-6">
      <div className="chip text-base">🎯 {player.nickname}</div>
      <div className="card p-6 max-w-lg w-full text-center">
        <div className="text-sm text-yalda-ink/60 dark:text-yalda-darkInk/60 mb-2">
          حدس کلمه
        </div>
        <div className="text-3xl font-extrabold tracking-widest mb-4">
          {masked}
        </div>
        {status === "won" && (
          <p className="text-yalda-green dark:text-yalda-pink font-bold mb-2">
            آفرین! کلمه «{word}» بود.
          </p>
        )}
        {status === "playing" && (
          <>
            <div className="flex gap-2 justify-center mb-4">
              <input
                className="input max-w-[200px]"
                placeholder="کلمه کامل…"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && submitWord()}
              />
              <button className="btn-primary px-4" onClick={submitWord}>
                حدس
              </button>
            </div>
            <div className="grid grid-cols-6 sm:grid-cols-8 gap-1 text-sm">
              {alphabet.split("").map((ch) => (
                <button
                  key={ch}
                  onClick={() => guessLetter(ch)}
                  disabled={guessed.includes(ch)}
                  className={
                    "rounded-lg py-1 border " +
                    (guessed.includes(ch)
                      ? word.includes(ch)
                        ? "bg-yalda-green text-white border-yalda-green"
                        : "bg-yalda-ink/10 dark:bg-white/10 text-yalda-ink/40 dark:text-yalda-darkInk/40 border-yalda-ink/10 dark:border-white/10"
                      : "bg-white dark:bg-white/10 hover:bg-yalda-pink/40 dark:hover:bg-yalda-pink/20 border-yalda-ink/10 dark:border-white/10")
                  }
                >
                  {ch}
                </button>
              ))}
            </div>
          </>
        )}
        {status === "won" && (
          <button className="btn-primary mt-4" onClick={nextWord}>
            کلمه بعدی →
          </button>
        )}
      </div>
      <button className="btn-ghost mt-6" onClick={onFinish}>
        پایان بازی
      </button>
    </div>
  );
}
