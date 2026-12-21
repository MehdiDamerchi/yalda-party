import { useEffect } from "react";
import { Link } from "react-router-dom";
import { APP_NAME, APP_TAGLINE } from "../utils/constants";
import { recordVisit } from "../services/api";

const tiles = [
  {
    to: "/create",
    emoji: "🎉",
    title: "ساخت میهمانی آنلاین",
    desc: "اتاق بساز، کد بده.",
  },
  {
    to: "/join",
    emoji: "🔗",
    title: "عضویت در میهمانی",
    desc: "با کد به اتاق بپیوند.",
  },
  {
    to: "/local",
    emoji: "🛋️",
    title: "بازی روی یک دستگاه",
    desc: "همه دور یک گوشی.",
  },
  { to: "/hafez", emoji: "📖", title: "فال حافظ", desc: "غزل کامل و تفسیر." },
  {
    to: "/traditions",
    emoji: "🍉",
    title: "سنت‌های یلدا",
    desc: "آرزو، پیش‌بینی.",
  },
  {
    to: "/about",
    emoji: "💡",
    title: "درباره یلدا پارتی",
    desc: "داستان پروژه.",
  },
];

export function HomePage() {
  useEffect(() => {
    const key = "yalda.visit.recorded";
    if (!sessionStorage.getItem(key)) {
      sessionStorage.setItem(key, "1");
      recordVisit();
    }
  }, []);

  return (
    <div className="flex flex-col gap-8">
      <section className="text-center mt-6">
        <div className="text-6xl mb-3">🍉</div>
        <h1 className="text-4xl font-extrabold mb-2">{APP_NAME}</h1>
        <p className="text-yalda-ink/70 dark:text-yalda-darkInk/70">
          {APP_TAGLINE}
        </p>
      </section>
      <section className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {tiles.map((t) => (
          <Link key={t.to} to={t.to}>
            <div className="card p-5 h-full hover:shadow-card transition">
              <div className="text-3xl mb-2">{t.emoji}</div>
              <h2 className="font-bold text-lg mb-1">{t.title}</h2>
              <p className="text-sm text-yalda-ink/70 dark:text-yalda-darkInk/70">
                {t.desc}
              </p>
            </div>
          </Link>
        ))}
      </section>
    </div>
  );
}
