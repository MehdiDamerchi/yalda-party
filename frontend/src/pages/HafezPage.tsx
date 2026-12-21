import { useState } from "react";
import { PageHeader } from "../components/PageHeader";
import {
  allGhazals,
  isPlaceholder,
  randomGhazal,
} from "../features/hafez/loader";
import { HafezGhazal } from "../types";
import { downloadGhazalAsImage } from "../features/hafez/downloadGhazal";

export function HafezPage() {
  const [ghazal, setGhazal] = useState<HafezGhazal | null>(null);
  const [downloading, setDownloading] = useState(false);

  async function handleDownload() {
    if (!ghazal) return;
    setDownloading(true);
    try {
      await downloadGhazalAsImage(ghazal);
    } finally {
      setDownloading(false);
    }
  }

  return (
    <div className="max-w-2xl mx-auto">
      <PageHeader title="فال حافظ" subtitle="نیت کن و فال بگیر." emoji="📖" />

      {isPlaceholder && (
        <div className="card p-4 mb-4 bg-yalda-gold/20 text-sm">
          ⚠️ دیتاست حافظ هنوز وارد نشده.
        </div>
      )}

      {!ghazal ? (
        <div className="card p-8 text-center">
          <div className="text-5xl mb-4">🕯️</div>
          <p className="text-yalda-ink/70 dark:text-yalda-darkInk/70 mb-6">
            آماده‌ای؟
          </p>
          <button
            className="btn-primary"
            onClick={() => setGhazal(randomGhazal())}
          >
            فال بگیر
          </button>
        </div>
      ) : (
        <>
          <div className="card p-6 mb-4">
            <h2 className="text-xl font-extrabold mb-4 text-center">
              {ghazal.title}
            </h2>
            <div className="text-lg leading-loose text-center">
              {ghazal.verses.map((v, i) => (
                <p key={i} className="mb-2">
                  {v}
                </p>
              ))}
            </div>
          </div>
          <div className="card p-6 mb-4">
            <h3 className="font-bold mb-2">تفسیر</h3>
            <p className="leading-relaxed whitespace-pre-line">
              {ghazal.interpretation}
            </p>
          </div>
          <div className="flex gap-2 flex-wrap">
            <button
              className="btn-primary flex-1"
              onClick={() => setGhazal(randomGhazal())}
            >
              فال دیگر
            </button>
            <button
              className="btn-gold"
              onClick={handleDownload}
              disabled={downloading}
            >
              {downloading ? "…" : "📥 ذخیره"}
            </button>
            <button className="btn-ghost" onClick={() => setGhazal(null)}>
              بازگشت
            </button>
          </div>
        </>
      )}

      <p className="text-center text-sm text-yalda-ink/60 dark:text-yalda-darkInk/60 mt-6">
        تعداد غزل‌های موجود: {allGhazals.length}
      </p>
    </div>
  );
}
