import { FormEvent, useState } from "react";
import { Link } from "react-router-dom";
import { PageHeader } from "../components/PageHeader";
import { useLocalStorage } from "../hooks/useLocalStorage";
import { PREDICTIONS_KEY, WISHES_KEY } from "../utils/constants";
import { Prediction, Wish } from "../types";
import { uid } from "../utils/format";

export function TraditionsPage() {
  const [wishes, setWishes] = useLocalStorage<Wish[]>(WISHES_KEY, []);
  const [predictions, setPredictions] = useLocalStorage<Prediction[]>(
    PREDICTIONS_KEY,
    [],
  );
  const [wishText, setWishText] = useState("");
  const [wishAuthor, setWishAuthor] = useState("");
  const [predText, setPredText] = useState("");
  const [predAuthor, setPredAuthor] = useState("");

  function addWish(e: FormEvent) {
    e.preventDefault();
    if (!wishText.trim()) return;
    setWishes((prev) => [
      {
        id: uid(),
        author: wishAuthor.trim() || "ناشناس",
        text: wishText.trim(),
        createdAt: Date.now(),
      },
      ...prev,
    ]);
    setWishText("");
  }

  function addPred(e: FormEvent) {
    e.preventDefault();
    if (!predText.trim()) return;
    setPredictions((prev) => [
      {
        id: uid(),
        author: predAuthor.trim() || "ناشناس",
        text: predText.trim(),
        createdAt: Date.now(),
      },
      ...prev,
    ]);
    setPredText("");
  }

  return (
    <div className="max-w-2xl mx-auto">
      <PageHeader
        title="سنت‌های یلدا"
        subtitle="آرزو، پیش‌بینی، کپسول زمان."
        emoji="🍉"
      />

      <section className="mb-8">
        <h2 className="text-xl font-bold mb-3">🌠 آرزوها</h2>
        <form onSubmit={addWish} className="card p-5 flex flex-col gap-2 mb-3">
          <input
            className="input"
            placeholder="اسمت (اختیاری)"
            value={wishAuthor}
            onChange={(e) => setWishAuthor(e.target.value)}
          />
          <textarea
            className="input min-h-[80px]"
            placeholder="آرزویت…"
            value={wishText}
            onChange={(e) => setWishText(e.target.value)}
          />
          <button className="btn-primary self-end">ثبت</button>
        </form>
        {wishes.length === 0 ? (
          <p className="text-sm text-yalda-ink/60 dark:text-yalda-darkInk/60">
            هنوز آرزویی ثبت نشده.
          </p>
        ) : (
          <ul className="flex flex-col gap-2">
            {wishes.map((w) => (
              <li key={w.id} className="card p-4">
                <p>{w.text}</p>
                <p className="text-xs text-yalda-ink/60 dark:text-yalda-darkInk/60">
                  — {w.author}
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="mb-8">
        <h2 className="text-xl font-bold mb-3">🔮 پیش‌بینی‌ها</h2>
        <form onSubmit={addPred} className="card p-5 flex flex-col gap-2 mb-3">
          <input
            className="input"
            placeholder="اسمت (اختیاری)"
            value={predAuthor}
            onChange={(e) => setPredAuthor(e.target.value)}
          />
          <textarea
            className="input min-h-[80px]"
            placeholder="پیش‌بینی‌ات…"
            value={predText}
            onChange={(e) => setPredText(e.target.value)}
          />
          <button className="btn-primary self-end">ثبت</button>
        </form>
        {predictions.length === 0 ? (
          <p className="text-sm text-yalda-ink/60 dark:text-yalda-darkInk/60">
            هنوز پیش‌بینی ثبت نشده.
          </p>
        ) : (
          <ul className="flex flex-col gap-2">
            {predictions.map((p) => (
              <li key={p.id} className="card p-4">
                <p>{p.text}</p>
                <p className="text-xs text-yalda-ink/60 dark:text-yalda-darkInk/60">
                  — {p.author}
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Link to="/capsule" className="card p-5 hover:shadow-card transition">
          <div className="text-3xl mb-2">⏳</div>
          <h3 className="font-bold mb-1">کپسول زمان</h3>
          <p className="text-sm text-yalda-ink/70 dark:text-yalda-darkInk/70">
            پیامی برای آینده.
          </p>
        </Link>
        <Link to="/hafez" className="card p-5 hover:shadow-card transition">
          <div className="text-3xl mb-2">📖</div>
          <h3 className="font-bold mb-1">فال حافظ</h3>
          <p className="text-sm text-yalda-ink/70 dark:text-yalda-darkInk/70">
            فال فردی یا گروهی.
          </p>
        </Link>
      </div>
    </div>
  );
}
