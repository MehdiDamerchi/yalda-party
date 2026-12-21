import { useEffect, useState } from "react";
import { PageHeader } from "../components/PageHeader";
import {
  getVisits,
  getStories,
  statsLogin,
  getStatsToken,
} from "../services/api";
import { toFaDigits, formatTime } from "../utils/format";

interface VisitRecord {
  id: string;
  nickname: string;
  roomId: string | null;
  ts: number;
  visitorHash: string;
}
interface StoryRecord {
  id: string;
  roomId: string | null;
  parts: string[];
  participants: string[];
  ts: number;
}

export function StatsPage() {
  const [authed, setAuthed] = useState(false);
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [visits, setVisits] = useState<{
    count: number;
    uniqueCount: number;
    records: VisitRecord[];
  }>({ count: 0, uniqueCount: 0, records: [] });
  const [stories, setStories] = useState<StoryRecord[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (getStatsToken()) {
      setAuthed(true);
    }
  }, []);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoginError("");
    const ok = await statsLogin(password);
    if (ok) {
      setAuthed(true);
      setPassword("");
    } else {
      setLoginError("رمز اشتباه است");
    }
  }

  useEffect(() => {
    if (!authed) return;
    setLoading(true);
    (async () => {
      const [v, s] = await Promise.all([getVisits(), getStories()]);
      setVisits(v);
      setStories(s);
      setLoading(false);
    })();
  }, [authed]);

  if (!authed) {
    return (
      <div className="max-w-md mx-auto">
        <PageHeader title="ورود به آمار" emoji="🔒" />
        <form onSubmit={handleLogin} className="card p-6 flex flex-col gap-4">
          <label className="flex flex-col gap-1">
            <span className="font-semibold text-sm">رمز آمار</span>
            <input
              type="password"
              className="input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoFocus
            />
          </label>
          {loginError && (
            <p className="text-yalda-red dark:text-yalda-pink text-sm">
              {loginError}
            </p>
          )}
          <button type="submit" className="btn-primary">
            ورود
          </button>
        </form>
      </div>
    );
  }

  if (loading) {
    return (
      <p className="text-center py-20 text-yalda-ink/70 dark:text-yalda-darkInk/70">
        در حال بارگذاری…
      </p>
    );
  }

  const uniqueVisitors = new Set(
    visits.records.map((r) => r.visitorHash).filter(Boolean),
  );

  return (
    <div className="max-w-3xl mx-auto">
      <PageHeader title="آمار و داستان‌ها" emoji="📊" />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
        <div className="card p-5">
          <h2 className="font-bold mb-2">👁️ بازدید کل</h2>
          <p className="text-4xl font-extrabold text-yalda-red">
            {toFaDigits(visits.count)}
          </p>
          <p className="text-xs text-yalda-ink/60 dark:text-yalda-darkInk/60 mt-1">
            هر بار ورود به صفحه
          </p>
        </div>
        <div className="card p-5">
          <h2 className="font-bold mb-2">👤 بازدیدکنندگان یکتا</h2>
          <p className="text-4xl font-extrabold text-yalda-green dark:text-yalda-pink">
            {toFaDigits(visits.uniqueCount)}
          </p>
          <p className="text-xs text-yalda-ink/60 dark:text-yalda-darkInk/60 mt-1">
            هر نفر فقط یک بار شمرده می‌شود
          </p>
        </div>
      </div>

      <div className="card p-5 mb-6">
        <h2 className="font-bold mb-3">
          📋 لیست بازدیدکنندگان ({toFaDigits(visits.records.length)})
        </h2>
        {visits.records.length === 0 ? (
          <p className="text-sm text-yalda-ink/60 dark:text-yalda-darkInk/60">
            هنوز کسی بازدید نکرده.
          </p>
        ) : (
          <ul className="flex flex-col gap-1 max-h-96 overflow-y-auto">
            {visits.records.map((r) => (
              <li
                key={r.id}
                className="flex justify-between text-sm bg-white/60 dark:bg-white/10 rounded-2xl px-3 py-1.5"
              >
                <span>
                  <span className="font-bold">{r.nickname || "ناشناس"}</span>
                  {r.roomId && (
                    <span className="text-xs text-yalda-ink/50 dark:text-yalda-darkInk/50 mr-2">
                      (اتاق {r.roomId})
                    </span>
                  )}
                  {r.visitorHash && (
                    <span className="text-[10px] text-yalda-ink/40 dark:text-yalda-darkInk/40 mr-2 font-mono">
                      #{r.visitorHash.slice(0, 6)}
                    </span>
                  )}
                </span>
                <span className="text-xs text-yalda-ink/50 dark:text-yalda-darkInk/50">
                  {new Date(r.ts).toLocaleDateString("fa-IR")}{" "}
                  {formatTime(r.ts)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="card p-5">
        <h2 className="font-bold mb-3">
          📖 داستان‌های جمعی ({toFaDigits(stories.length)})
        </h2>
        {stories.length === 0 ? (
          <p className="text-sm text-yalda-ink/60 dark:text-yalda-darkInk/60">
            هنوز داستانی ذخیره نشده.
          </p>
        ) : (
          <ul className="flex flex-col gap-3">
            {stories.map((s) => (
              <li
                key={s.id}
                className="bg-white/60 dark:bg-white/10 rounded-2xl p-4"
              >
                <div className="flex justify-between mb-2">
                  <span className="text-xs text-yalda-ink/50 dark:text-yalda-darkInk/50">
                    {s.participants.join("، ") || "ناشناس"}
                  </span>
                  <span className="text-xs text-yalda-ink/50 dark:text-yalda-darkInk/50">
                    {new Date(s.ts).toLocaleDateString("fa-IR")}
                  </span>
                </div>
                {s.parts.map((p, i) => (
                  <p key={i} className="mb-1 leading-relaxed text-sm">
                    {p}
                  </p>
                ))}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
