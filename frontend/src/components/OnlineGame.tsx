import { useState } from "react";
import { RoomState, GameAction } from "../types";
import { toFaDigits } from "../utils/format";
import {
  RIDDLES,
  QUIZ,
  FUNNY_QUESTIONS,
  EMOTIONAL_QUESTIONS,
  NUMBER_GUESS_MIN,
  NUMBER_GUESS_MAX,
} from "../games/content";
import { getGhazalById } from "../features/hafez/loader";
import { downloadGhazalAsImage } from "../features/hafez/downloadGhazal";
import { useNotifications } from "../hooks/useNotifications";

interface Props {
  room: RoomState;
  playerId: string;
  isHost: boolean;
  send: (msg: { type: "gameAction"; action: GameAction }) => void;
}

export function OnlineGame({ room, playerId, isHost, send }: Props) {
  const gs = room.gameState;
  const [myAnswer, setMyAnswer] = useState("");
  const [fullGuess, setFullGuess] = useState("");
  const [numGuess, setNumGuess] = useState("");
  const [storyInput, setStoryInput] = useState("");
  const [qaAnswer, setQaAnswer] = useState("");

  const current = room.players.find((p) => p.id === gs?.currentTurnPlayerId);
  const myTurn = gs?.currentTurnPlayerId === playerId;

  useNotifications(myTurn, room.id);

  if (!gs || !room.currentGame) {
    return (
      <p className="text-sm text-yalda-ink/60 dark:text-yalda-darkInk/60 text-center py-4">
        در حال آماده‌سازی…
      </p>
    );
  }

  function action(a: GameAction) {
    send({ type: "gameAction", action: a });
  }

  // ============================================================
  // TRUTH OR DARE
  // ============================================================
  if (room.currentGame === "truth-or-dare") {
    return (
      <div className="text-center py-4">
        <div className="flex flex-wrap items-center justify-center gap-2 mb-4">
          <span className="text-sm text-yalda-ink/60 dark:text-yalda-darkInk/60">
            نوبت:
          </span>
          <span className="chip text-base">
            🎯 {current?.nickname ?? "..."}
          </span>
        </div>
        {!gs.currentPrompt ? (
          myTurn ? (
            <div className="flex gap-3 justify-center flex-wrap">
              <button
                className="btn-secondary"
                onClick={() => action({ kind: "pickTruth" })}
              >
                حقیقت 💬
              </button>
              <button
                className="btn-primary"
                onClick={() => action({ kind: "pickDare" })}
              >
                جرأت 🔥
              </button>
            </div>
          ) : (
            <p className="text-sm text-yalda-ink/70 dark:text-yalda-darkInk/70">
              منتظر {current?.nickname}…
            </p>
          )
        ) : (
          <div className="max-w-md mx-auto">
            <p className="text-sm text-yalda-ink/60 dark:text-yalda-darkInk/60 mb-2">
              {gs.promptMode === "truth" ? "حقیقت" : "جرأت"}
            </p>
            <p className="text-lg font-semibold mb-4">{gs.currentPrompt}</p>
            {myTurn && (
              <button
                className="btn-primary"
                onClick={() => action({ kind: "nextTurn" })}
              >
                نفر بعدی →
              </button>
            )}
            {!myTurn && isHost && (
              <button
                className="btn-ghost text-sm mt-2"
                onClick={() => action({ kind: "forceNextTurn" })}
              >
                رد نوبت (میزبان)
              </button>
            )}
          </div>
        )}
      </div>
    );
  }

  // ============================================================
  // RIDDLES
  // ============================================================
  if (room.currentGame === "riddles") {
    const idx = (gs.questionIndex ?? 0) % RIDDLES.length;
    const q = RIDDLES[idx];
    const answers = gs.riddleAnswers ?? [];
    const alreadyAnswered = answers.some((a) => a.playerId === playerId);
    const activeCount = room.players.filter((p) => p.connected).length;
    const revealed = gs.riddleRevealed;

    return (
      <div className="text-center py-4">
        <div className="card p-4 max-w-md mx-auto mb-3">
          <div className="text-sm text-yalda-ink/60 dark:text-yalda-darkInk/60 mb-2">
            چیستان {toFaDigits(idx + 1)}
          </div>
          <p className="text-lg font-semibold">{q.q}</p>
        </div>
        {!revealed ? (
          <>
            {alreadyAnswered ? (
              <p className="text-sm text-yalda-green dark:text-yalda-pink font-bold mb-2">
                ✅ جوابت ثبت شد. منتظر بقیه…
              </p>
            ) : (
              <div className="flex gap-2 max-w-md mx-auto mb-2">
                <input
                  className="input flex-1"
                  placeholder="جواب تو…"
                  value={myAnswer}
                  onChange={(e) => setMyAnswer(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && myAnswer.trim()) {
                      action({
                        kind: "submitRiddleAnswer",
                        answer: myAnswer.trim(),
                      });
                      setMyAnswer("");
                    }
                  }}
                />
                <button
                  className="btn-primary px-4"
                  disabled={!myAnswer.trim()}
                  onClick={() => {
                    action({
                      kind: "submitRiddleAnswer",
                      answer: myAnswer.trim(),
                    });
                    setMyAnswer("");
                  }}
                >
                  ثبت
                </button>
              </div>
            )}
            <p className="text-xs text-yalda-ink/60 dark:text-yalda-darkInk/60">
              {toFaDigits(answers.length)} از {toFaDigits(activeCount)} جواب
              داده‌اند
            </p>
            <div className="mt-3 flex flex-col gap-1 max-w-md mx-auto">
              {answers.map((a, i) => (
                <div
                  key={i}
                  className="bg-white/70 dark:bg-white/10 rounded-2xl px-3 py-1 text-sm text-right"
                >
                  <span className="font-bold">{a.nickname}:</span> {a.answer}
                </div>
              ))}
            </div>
            {isHost && (
              <button
                className="btn-ghost text-sm mt-3"
                onClick={() => action({ kind: "revealRiddleAnswer" })}
              >
                نمایش پاسخ (میزبان)
              </button>
            )}
          </>
        ) : (
          <>
            <div className="card p-4 max-w-md mx-auto bg-yalda-gold/20 dark:bg-yalda-gold/25 mb-3">
              <p className="text-sm text-yalda-ink/60 dark:text-yalda-darkInk/60 mb-1">
                پاسخ درست:
              </p>
              <p className="text-xl font-bold text-yalda-green dark:text-yalda-pink">
                {q.a}
              </p>
            </div>
            <div className="flex flex-col gap-1 max-w-md mx-auto">
              {answers.map((a, i) => {
                const correct =
                  a.answer.trim().replace(/\s+/g, "") ===
                  q.a.trim().replace(/\s+/g, "");
                return (
                  <div
                    key={i}
                    className={
                      "rounded-2xl px-3 py-2 text-sm text-right " +
                      (correct
                        ? "bg-yalda-green/20 dark:bg-yalda-green/30"
                        : "bg-white/70 dark:bg-white/10")
                    }
                  >
                    <span className="font-bold">{a.nickname}:</span> {a.answer}
                    {correct && (
                      <span className="ml-2 text-yalda-green dark:text-yalda-pink">
                        ✅ +۱۰
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
            <p className="text-xs text-yalda-ink/60 dark:text-yalda-darkInk/60 mt-3">
              چیستان بعدی به‌زودی…
            </p>
          </>
        )}
      </div>
    );
  }

  // ============================================================
  // QUIZ
  // ============================================================
  if (room.currentGame === "quiz") {
    const idx = (gs.questionIndex ?? 0) % QUIZ.length;
    const q = QUIZ[idx];
    const picked = gs.pickedOption;
    return (
      <div className="text-center py-4">
        <div className="flex flex-wrap items-center justify-center gap-2 mb-4">
          <span className="text-sm text-yalda-ink/60 dark:text-yalda-darkInk/60">
            نوبت:
          </span>
          <span className="chip text-base">
            🎯 {current?.nickname ?? "..."}
          </span>
        </div>
        <div className="card p-4 max-w-md mx-auto">
          <div className="text-sm text-yalda-ink/60 dark:text-yalda-darkInk/60 mb-2">
            سوال {toFaDigits(idx + 1)}
          </div>
          <p className="text-lg font-semibold mb-3">{q.q}</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {q.opts.map((opt, i) => {
              const show = picked != null;
              const isAnswer = i === q.ans;
              const isPicked = picked === i;
              return (
                <button
                  key={i}
                  onClick={() => action({ kind: "pickOption", index: i })}
                  disabled={!myTurn || picked != null}
                  className={
                    "rounded-2xl px-4 py-2 border text-right text-sm " +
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
          {picked != null && myTurn && (
            <button
              className="btn-primary mt-3 w-full"
              onClick={() => action({ kind: "nextQuestion" })}
            >
              سوال بعدی →
            </button>
          )}
        </div>
        {!myTurn && picked == null && (
          <p className="text-sm text-yalda-ink/70 dark:text-yalda-darkInk/70 mt-4">
            منتظر {current?.nickname}…
          </p>
        )}
      </div>
    );
  }

  // ============================================================
  // FUNNY / EMOTIONAL QUESTIONS
  // ============================================================
  if (
    room.currentGame === "funny-questions" ||
    room.currentGame === "emotional-questions"
  ) {
    const prompt = gs.currentPrompt;
    return (
      <div className="text-center py-4">
        <div className="flex flex-wrap items-center justify-center gap-2 mb-4">
          <span className="text-sm text-yalda-ink/60 dark:text-yalda-darkInk/60">
            نوبت:
          </span>
          <span className="chip text-base">
            🎯 {current?.nickname ?? "..."}
          </span>
        </div>
        <div className="card p-4 max-w-md mx-auto mb-4">
          <p className="text-lg font-semibold">{prompt}</p>
        </div>
        {myTurn ? (
          <div className="max-w-md mx-auto">
            <textarea
              className="input min-h-[80px] mb-2"
              placeholder="پاسخت را بنویس (همه می‌بینن)…"
              value={qaAnswer}
              onChange={(e) => setQaAnswer(e.target.value)}
            />
            <button
              className="btn-primary w-full"
              disabled={!qaAnswer.trim()}
              onClick={() => {
                action({ kind: "nextTurn", answer: qaAnswer.trim() });
                setQaAnswer("");
              }}
            >
              ثبت و نفر بعدی →
            </button>
          </div>
        ) : (
          <p className="text-sm text-yalda-ink/70 dark:text-yalda-darkInk/70">
            منتظر {current?.nickname}…
          </p>
        )}
        {isHost && !myTurn && (
          <button
            className="btn-ghost text-sm mt-3"
            onClick={() => action({ kind: "forceNextTurn" })}
          >
            رد نوبت (میزبان)
          </button>
        )}
      </div>
    );
  }

  // ============================================================
  // WORD GUESS
  // ============================================================
  if (room.currentGame === "word-guess") {
    const word = gs.word ?? "";
    const guessed = gs.guessedLetters ?? [];
    const masked = word
      .split("")
      .map((c) => (guessed.includes(c) ? c : "•"))
      .join(" ");
    const alphabet = "اآبپتثجچحخدذرزژسشصضطظعغفقکگلمنوهی";
    const allFound =
      word.length > 0 && word.split("").every((c) => guessed.includes(c));

    return (
      <div className="text-center py-4">
        <div className="flex flex-wrap items-center justify-center gap-2 mb-4">
          <span className="text-sm text-yalda-ink/60 dark:text-yalda-darkInk/60">
            نوبت:
          </span>
          <span className="chip text-base">
            🎯 {current?.nickname ?? "..."}
          </span>
        </div>
        <div className="text-3xl font-extrabold tracking-widest mb-4">
          {masked}
        </div>
        {myTurn && !allFound && (
          <>
            <div className="flex gap-2 justify-center mb-3 max-w-md mx-auto">
              <input
                className="input"
                placeholder="کلمه کامل…"
                value={fullGuess}
                onChange={(e) => setFullGuess(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && fullGuess.trim()) {
                    action({ kind: "guessWord", word: fullGuess.trim() });
                    setFullGuess("");
                  }
                }}
              />
              <button
                className="btn-primary px-4"
                onClick={() => {
                  if (fullGuess.trim()) {
                    action({ kind: "guessWord", word: fullGuess.trim() });
                    setFullGuess("");
                  }
                }}
              >
                حدس
              </button>
            </div>
            <div className="grid grid-cols-8 gap-1 text-sm max-w-md mx-auto">
              {alphabet.split("").map((ch) => (
                <button
                  key={ch}
                  onClick={() => action({ kind: "guessLetter", letter: ch })}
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
        {allFound && (
          <>
            <p className="text-yalda-green dark:text-yalda-pink font-bold mb-3">
              آفرین! کلمه «{word}» بود.
            </p>
            {isHost && (
              <button
                className="btn-primary"
                onClick={() => action({ kind: "newWord" })}
              >
                کلمه بعدی
              </button>
            )}
          </>
        )}
        {!myTurn && !allFound && (
          <p className="text-sm text-yalda-ink/70 dark:text-yalda-darkInk/70">
            منتظر {current?.nickname}…
          </p>
        )}
      </div>
    );
  }

  // ============================================================
  // NUMBER GUESS
  // ============================================================
  if (room.currentGame === "number-guess") {
    const attempts = gs.numberAttempts ?? 0;
    const result = gs.numberGuessResult;
    const done = result === "correct" || attempts === 0;
    const allGuesses = gs.numberGuesses ?? [];

    return (
      <div className="text-center py-4">
        <div className="flex flex-wrap items-center justify-center gap-2 mb-4">
          <span className="text-sm text-yalda-ink/60 dark:text-yalda-darkInk/60">
            نوبت:
          </span>
          <span className="chip text-base">
            🎯 {current?.nickname ?? "..."}
          </span>
        </div>
        <div className="card p-4 max-w-md mx-auto mb-4">
          <p className="text-sm text-yalda-ink/60 dark:text-yalda-darkInk/60 mb-1">
            عدد بین {toFaDigits(NUMBER_GUESS_MIN)} تا{" "}
            {toFaDigits(NUMBER_GUESS_MAX)}
          </p>
          <p className="text-sm text-yalda-ink/70 dark:text-yalda-darkInk/70">
            فرصت: <span className="font-bold">{toFaDigits(attempts)}</span>
          </p>
          {result === "higher" && (
            <p className="text-yalda-green dark:text-yalda-pink font-bold mt-2">
              ⬆️ عدد بزرگ‌تر است
            </p>
          )}
          {result === "lower" && (
            <p className="text-yalda-red font-bold mt-2">⬇️ عدد کوچک‌تر است</p>
          )}
          {result === "correct" && (
            <p className="text-yalda-gold font-bold mt-2">🎉 درست حدس زدی!</p>
          )}
        </div>
        {!done && myTurn ? (
          <div className="flex gap-2 justify-center max-w-md mx-auto mb-4">
            <input
              className="input"
              type="number"
              placeholder="عدد حدس…"
              value={numGuess}
              onChange={(e) => setNumGuess(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && numGuess) {
                  action({ kind: "guessNumber", number: Number(numGuess) });
                  setNumGuess("");
                }
              }}
            />
            <button
              className="btn-primary px-4"
              onClick={() => {
                if (numGuess) {
                  action({ kind: "guessNumber", number: Number(numGuess) });
                  setNumGuess("");
                }
              }}
            >
              حدس
            </button>
          </div>
        ) : !done ? (
          <p className="text-sm text-yalda-ink/70 dark:text-yalda-darkInk/70 mb-4">
            منتظر {current?.nickname}…
          </p>
        ) : null}
        {allGuesses.length > 0 && (
          <div className="max-w-md mx-auto">
            <p className="text-xs text-yalda-ink/60 dark:text-yalda-darkInk/60 mb-2">
              همه‌ی حدس‌ها:
            </p>
            <div className="flex flex-col gap-1">
              {allGuesses.map((g, i) => (
                <div
                  key={i}
                  className="bg-white/70 dark:bg-white/10 rounded-2xl px-3 py-1 text-sm text-right flex justify-between"
                >
                  <span>
                    <span className="font-bold">{g.nickname}:</span>{" "}
                    {toFaDigits(g.guess)}
                  </span>
                  <span>
                    {g.result === "correct"
                      ? "🎯"
                      : g.result === "higher"
                        ? "⬆️"
                        : "⬇️"}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  // ============================================================
  // STORY
  // ============================================================
  if (room.currentGame === "story") {
    return (
      <div className="py-4">
        <div className="flex flex-wrap items-center justify-center gap-2 mb-4">
          <span className="text-sm text-yalda-ink/60 dark:text-yalda-darkInk/60">
            نوبت:
          </span>
          <span className="chip text-base">
            🎯 {current?.nickname ?? "..."}
          </span>
        </div>
        <div className="card p-4 mb-3">
          <div className="text-sm text-yalda-ink/60 dark:text-yalda-darkInk/60 mb-1">
            داستان جمعی
          </div>
          <p className="font-bold">{gs.storyPrompt}</p>
        </div>
        <div className="bg-yalda-cream/60 dark:bg-white/5 rounded-2xl p-4 mb-3 max-h-52 overflow-y-auto">
          {(gs.storyParts ?? []).length === 0 ? (
            <p className="text-sm text-yalda-ink/50 dark:text-yalda-darkInk/50 text-center">
              هنوز جمله‌ای اضافه نشده…
            </p>
          ) : (
            (gs.storyParts ?? []).map((p, i) => (
              <p key={i} className="mb-2 leading-relaxed">
                {p}
              </p>
            ))
          )}
        </div>
        {myTurn ? (
          <div className="flex gap-2">
            <input
              className="input flex-1"
              placeholder="ادامه داستان…"
              value={storyInput}
              onChange={(e) => setStoryInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && storyInput.trim()) {
                  action({ kind: "addStoryPart", text: storyInput.trim() });
                  setStoryInput("");
                }
              }}
            />
            <button
              className="btn-primary px-4"
              disabled={!storyInput.trim()}
              onClick={() => {
                action({ kind: "addStoryPart", text: storyInput.trim() });
                setStoryInput("");
              }}
            >
              اضافه کن
            </button>
          </div>
        ) : (
          <p className="text-sm text-yalda-ink/70 dark:text-yalda-darkInk/70 text-center">
            منتظر {current?.nickname}…
          </p>
        )}
        {isHost && (
          <button
            className="btn-ghost mt-3 w-full text-sm"
            onClick={() => action({ kind: "newStory" })}
          >
            داستان جدید
          </button>
        )}
      </div>
    );
  }

  // ============================================================
  // HAFEZ PERSONAL
  // ============================================================
  if (room.currentGame === "hafez-personal") {
    const picks = gs.hafezPicks ?? [];
    return (
      <div className="py-4">
        <div className="card p-4 mb-4 text-center">
          <h3 className="font-bold mb-2">🔮 فال شخصی حافظ</h3>
          <p className="text-sm text-yalda-ink/70 dark:text-yalda-darkInk/70 mb-3">
            هر کس یه فال می‌گیره و همه می‌تونن ببینن
          </p>
          <button
            className="btn-primary"
            onClick={() => action({ kind: "pickHafez" })}
          >
            فال بگیر
          </button>
        </div>
        {picks.length === 0 ? (
          <p className="text-sm text-yalda-ink/60 dark:text-yalda-darkInk/60 text-center">
            هنوز کسی فال نگرفته.
          </p>
        ) : (
          <div className="flex flex-col gap-4">
            {picks.map((p, idx) => {
              const ghazal = getGhazalById(p.ghazalId);
              if (!ghazal) return null;
              return (
                <div key={idx} className="card p-4">
                  <div className="flex items-center justify-between mb-3">
                    <span className="chip">🔮 {p.nickname}</span>
                    <span className="text-xs text-yalda-ink/50 dark:text-yalda-darkInk/50">
                      غزل #{toFaDigits(ghazal.id)}
                    </span>
                  </div>
                  <h3 className="text-lg font-extrabold text-center mb-2">
                    {ghazal.title}
                  </h3>
                  <div className="text-base leading-loose text-center mb-3">
                    {ghazal.verses.slice(0, 4).map((v, i) => (
                      <p key={i} className="mb-1">
                        {v}
                      </p>
                    ))}
                    {ghazal.verses.length > 4 && (
                      <p className="text-xs text-yalda-ink/50 dark:text-yalda-darkInk/50">
                        ... و {toFaDigits(ghazal.verses.length - 4)} بیت دیگر
                      </p>
                    )}
                  </div>
                  <details className="text-sm">
                    <summary className="cursor-pointer text-yalda-red dark:text-yalda-pink font-bold">
                      مشاهده کامل و تفسیر
                    </summary>
                    <div className="mt-2 text-base leading-loose text-center">
                      {ghazal.verses.map((v, i) => (
                        <p key={i} className="mb-1">
                          {v}
                        </p>
                      ))}
                    </div>
                    <div className="mt-3 pt-3 border-t border-yalda-ink/10 dark:border-white/10">
                      <p className="font-bold text-sm mb-1">تفسیر:</p>
                      <p className="leading-relaxed whitespace-pre-line">
                        {ghazal.interpretation}
                      </p>
                    </div>
                    <div className="mt-3 text-center">
                      <button
                        className="btn-gold text-sm"
                        onClick={() =>
                          downloadGhazalAsImage(ghazal, p.nickname)
                        }
                      >
                        📥 ذخیره تصویر
                      </button>
                    </div>
                  </details>
                </div>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  // ============================================================
  // 21
  // ============================================================
  if (room.currentGame === "twenty-one") {
    const count = gs.twentyOneCount ?? 0;
    const log = gs.twentyOneLog ?? [];
    return (
      <div className="text-center py-4">
        <div className="flex flex-wrap items-center justify-center gap-2 mb-4">
          <span className="text-sm text-yalda-ink/60 dark:text-yalda-darkInk/60">
            نوبت:
          </span>
          <span className="chip text-base">
            🎯 {current?.nickname ?? "..."}
          </span>
        </div>
        <div className="card p-4 max-w-md mx-auto mb-3">
          <p className="text-sm text-yalda-ink/60 dark:text-yalda-darkInk/60 mb-1">
            عدد فعلی:
          </p>
          <div className="text-5xl font-extrabold text-yalda-red">
            {toFaDigits(count)}
          </div>
        </div>
        <div className="bg-yalda-cream/60 dark:bg-white/5 rounded-2xl p-3 mb-4 max-h-40 overflow-y-auto text-sm max-w-md mx-auto text-right">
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
        {myTurn ? (
          <div className="flex gap-2 justify-center">
            {[1, 2, 3].map((n) => (
              <button
                key={n}
                className="btn-primary px-6"
                disabled={count + n > 21}
                onClick={() => action({ kind: "twentyOneAdd", count: n })}
              >
                {toFaDigits(n)} عدد
              </button>
            ))}
          </div>
        ) : (
          <p className="text-sm text-yalda-ink/70 dark:text-yalda-darkInk/70">
            منتظر {current?.nickname}…
          </p>
        )}
      </div>
    );
  }

  // ============================================================
  // Fallback
  // ============================================================
  return (
    <p className="text-sm text-yalda-ink/60 dark:text-yalda-darkInk/60 text-center py-4">
      این بازی آنلاین پشتیبانی نمی‌شود.
    </p>
  );
}
