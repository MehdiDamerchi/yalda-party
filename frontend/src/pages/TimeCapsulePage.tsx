import { FormEvent, useState } from "react";
import { PageHeader } from "../components/PageHeader";
import { useLocalStorage } from "../hooks/useLocalStorage";
import { CAPSULES_KEY } from "../utils/constants";
import { TimeCapsule } from "../types";
import { uid } from "../utils/format";

export function TimeCapsulePage() {
  const [capsules, setCapsules] = useLocalStorage<TimeCapsule[]>(
    CAPSULES_KEY,
    [],
  );
  const [title, setTitle] = useState("");
  const [author, setAuthor] = useState("");
  const [message, setMessage] = useState("");
  const [openDate, setOpenDate] = useState(() => {
    const d = new Date();
    d.setFullYear(d.getFullYear() + 1);
    return d.toISOString().slice(0, 10);
  });

  function add(e: FormEvent) {
    e.preventDefault();
    if (!message.trim() || !title.trim()) return;
    setCapsules((prev) => [
      {
        id: uid(),
        title: title.trim(),
        message: message.trim(),
        author: author.trim() || "ناشناس",
        openAt: new Date(openDate).getTime(),
        createdAt: Date.now(),
      },
      ...prev,
    ]);
    setTitle("");
    setMessage("");
  }

  return (
    <div className="max-w-2xl mx-auto">
      <PageHeader
        title="کپسول زمان"
        emoji="⏳"
        subtitle="پیامی برای آینده. این کپسول روی همین دستگاه ذخیره می‌شود."
      />

      <form onSubmit={add} className="card p-5 flex flex-col gap-3 mb-6">
        <label className="flex flex-col gap-1">
          <span className="font-semibold text-sm">عنوان</span>
          <input
            className="input"
            placeholder="مثلاً: برای یلدا بعدی"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
        </label>
        <label className="flex flex-col gap-1">
          <span className="font-semibold text-sm">اسم (اختیاری)</span>
          <input
            className="input"
            value={author}
            onChange={(e) => setAuthor(e.target.value)}
          />
        </label>
        <label className="flex flex-col gap-1">
          <span className="font-semibold text-sm">تاریخ باز کردن</span>
          <input
            className="input"
            type="date"
            value={openDate}
            onChange={(e) => setOpenDate(e.target.value)}
          />
        </label>
        <label className="flex flex-col gap-1">
          <span className="font-semibold text-sm">پیام</span>
          <textarea
            className="input min-h-[100px]"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
          />
        </label>
        <button className="btn-primary self-end">ذخیره</button>
      </form>

      {capsules.length === 0 ? (
        <p className="text-sm text-yalda-ink/60 dark:text-yalda-darkInk/60 text-center">
          هنوز کپسولی نداری.
        </p>
      ) : (
        <ul className="flex flex-col gap-3">
          {capsules.map((c) => {
            const open = Date.now() >= c.openAt;
            return (
              <li key={c.id} className="card p-5">
                <div className="flex justify-between mb-2">
                  <h3 className="font-bold">{c.title}</h3>
                  <span className="chip">{open ? "🔓 باز" : "🔒 قفل"}</span>
                </div>
                {open ? (
                  <>
                    <p className="whitespace-pre-wrap leading-relaxed mb-2">
                      {c.message}
                    </p>
                    <p className="text-xs text-yalda-ink/60 dark:text-yalda-darkInk/60">
                      — {c.author}
                    </p>
                  </>
                ) : (
                  <p className="text-sm text-yalda-ink/60 dark:text-yalda-darkInk/60">
                    این کپسول تا{" "}
                    {new Date(c.openAt).toLocaleDateString("fa-IR")} باز
                    نمی‌شود.
                  </p>
                )}
                <p className="text-[11px] text-yalda-ink/40 dark:text-yalda-darkInk/40 mt-2">
                  ساخته‌شده در{" "}
                  {new Date(c.createdAt).toLocaleDateString("fa-IR")}
                </p>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
