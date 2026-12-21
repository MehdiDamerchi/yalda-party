import { FormEvent, useMemo, useState } from "react";
import { PageHeader } from "../components/PageHeader";
import { GAMES } from "../games/registry";
import { GameModule } from "../games/types";
import { LocalPlayer } from "../types";
import { MAX_NICKNAME_LENGTH } from "../utils/constants";
import { uid } from "../utils/format";
import { ScoreTable } from "../components/ScoreTable";

type Phase = "setup" | "menu" | "playing" | "results";

export function LocalGatheringPage() {
  const [phase, setPhase] = useState<Phase>("setup");
  const [nicknames, setNicknames] = useState<string[]>([]);
  const [input, setInput] = useState("");
  const [players, setPlayers] = useState<LocalPlayer[]>([]);
  const [scores, setScores] = useState<Record<string, number>>({});
  const [activeGame, setActiveGame] = useState<GameModule | null>(null);
  const [lastGameWasCompetitive, setLastGameWasCompetitive] =
    useState<boolean>(true);
  const [error, setError] = useState("");

  function addName(e: FormEvent) {
    e.preventDefault();
    const n = input.trim();
    if (!n) return;
    if (nicknames.length >= 15) {
      setError("حداکثر ۱۵ بازیکن");
      return;
    }
    if (nicknames.includes(n)) {
      setError("این اسم قبلاً اضافه شده");
      return;
    }
    setNicknames((prev) => [...prev, n]);
    setInput("");
    setError("");
  }

  function removeName(i: number) {
    setNicknames((prev) => prev.filter((_, idx) => idx !== i));
  }

  function start() {
    if (nicknames.length < 2) {
      setError("حداقل ۲ بازیکن لازم است");
      return;
    }
    const ps = nicknames.map((n) => ({ id: uid(), nickname: n }));
    setPlayers(ps);
    const init: Record<string, number> = {};
    ps.forEach((p) => (init[p.id] = 0));
    setScores(init);
    setPhase("menu");
  }

  function playGame(game: GameModule) {
    setActiveGame(game);
    setPhase("playing");
  }

  function onScore(playerId: string, delta: number) {
    setScores((prev) => ({
      ...prev,
      [playerId]: (prev[playerId] ?? 0) + delta,
    }));
  }

  function finishGame() {
    // قبل از پاک کردن activeGame، مقدار competitive رو ذخیره کن
    if (activeGame) {
      setLastGameWasCompetitive(activeGame.meta.competitive);
    }
    setActiveGame(null);
    setPhase("results");
  }

  function backToMenu() {
    setActiveGame(null);
    setPhase("menu");
  }

  function resetScores() {
    const init: Record<string, number> = {};
    players.forEach((p) => (init[p.id] = 0));
    setScores(init);
  }

  const namesMap = useMemo(() => {
    const m: Record<string, string> = {};
    players.forEach((p) => (m[p.id] = p.nickname));
    return m;
  }, [players]);

  if (phase === "setup") {
    return (
      <div className="max-w-lg mx-auto px-1">
        <PageHeader
          title="بازی روی یک دستگاه"
          subtitle="حداقل ۲ اسم وارد کن."
          emoji="🛋️"
        />
        <form
          onSubmit={addName}
          className="card p-4 sm:p-5 flex flex-col sm:flex-row gap-2 mb-4"
        >
          <input
            className="input flex-1"
            placeholder="اسم بازیکن…"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            maxLength={MAX_NICKNAME_LENGTH}
          />
          <button type="submit" className="btn-primary px-4 w-full sm:w-auto">
            افزودن
          </button>
        </form>

        {error && (
          <div className="bg-yalda-red/10 dark:bg-yalda-red/20 text-yalda-red dark:text-yalda-pink text-sm rounded-2xl px-4 py-2 mb-3">
            {error}
          </div>
        )}

        {nicknames.length > 0 && (
          <div className="card p-4 sm:p-5 mb-4">
            <p className="text-sm text-yalda-ink/60 dark:text-yalda-darkInk/60 mb-2">
              بازیکنان ({nicknames.length}):
            </p>
            <ul className="flex flex-col gap-2">
              {nicknames.map((n, i) => (
                <li
                  key={i}
                  className="flex justify-between items-center bg-white/80 dark:bg-white/10 rounded-2xl px-3 py-2"
                >
                  <span className="font-semibold">{n}</span>
                  <button
                    onClick={() => removeName(i)}
                    className="text-yalda-red dark:text-yalda-pink text-sm px-2"
                  >
                    حذف
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}

        {nicknames.length > 0 && nicknames.length < 2 && (
          <p className="text-sm text-yalda-ink/60 dark:text-yalda-darkInk/60 mb-3 text-center">
            یک نفر دیگه هم اضافه کن تا بتونی شروع کنی 👆
          </p>
        )}

        <button type="button" className="btn-primary w-full" onClick={start}>
          شروع ({nicknames.length} بازیکن)
        </button>
      </div>
    );
  }

  if (phase === "menu") {
    return (
      <div>
        <PageHeader title="انتخاب بازی" subtitle="کدام بازی؟" emoji="🎮" />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 mb-6">
          {GAMES.map((g) => (
            <button
              key={g.meta.id}
              onClick={() => playGame(g)}
              className="text-right"
            >
              <div className="card p-4 sm:p-5 h-full hover:shadow-card transition">
                <div className="text-3xl mb-2">{g.meta.emoji}</div>
                <h2 className="font-bold text-base sm:text-lg mb-1">
                  {g.meta.title}
                </h2>
                <p className="text-xs sm:text-sm text-yalda-ink/70 dark:text-yalda-darkInk/70">
                  {g.meta.description}
                </p>
                {g.meta.competitive && (
                  <span className="chip mt-2">امتیازی</span>
                )}
              </div>
            </button>
          ))}
        </div>
        <div className="card p-4 sm:p-5">
          <h2 className="font-bold mb-3">جدول امتیازات</h2>
          <ScoreTable scores={scores} names={namesMap} />
          <button className="btn-ghost text-xs mt-3" onClick={resetScores}>
            صفر کردن امتیازها
          </button>
        </div>
      </div>
    );
  }

  if (phase === "playing" && activeGame) {
    const Comp = activeGame.Component;
    return (
      <div>
        <PageHeader
          title={activeGame.meta.title}
          emoji={activeGame.meta.emoji}
        />
        <Comp
          players={players.map((p) => ({ id: p.id, nickname: p.nickname }))}
          onScore={onScore}
          onFinish={finishGame}
        />
      </div>
    );
  }

  // phase === 'results'
  return (
    <div>
      <PageHeader title="نتیجه بازی" emoji="🏆" />
      {lastGameWasCompetitive ? (
        <div className="card p-4 sm:p-5 mb-4">
          <ScoreTable scores={scores} names={namesMap} />
        </div>
      ) : (
        <div className="card p-4 sm:p-5 mb-4 text-center text-sm text-yalda-ink/70 dark:text-yalda-darkInk/70">
          این بازی امتیازی نبود — بازی تمام شد! 🎉
        </div>
      )}
      <button className="btn-primary w-full" onClick={backToMenu}>
        انتخاب بازی دیگر
      </button>
    </div>
  );
}
