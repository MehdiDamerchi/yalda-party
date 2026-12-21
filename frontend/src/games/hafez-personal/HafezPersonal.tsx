import { useState } from "react";
import { GameComponentProps } from "../types";
import { allGhazals } from "../../features/hafez/loader";
import { downloadGhazalAsImage } from "../../features/hafez/downloadGhazal";

export function HafezPersonal({ onFinish }: GameComponentProps) {
  const [ghazal, setGhazal] = useState(
    () => allGhazals[Math.floor(Math.random() * allGhazals.length)],
  );
  const [downloading, setDownloading] = useState(false);

  async function handleDownload() {
    setDownloading(true);
    try {
      await downloadGhazalAsImage(ghazal);
    } finally {
      setDownloading(false);
    }
  }

  return (
    <div className="flex flex-col items-center gap-4 py-6">
      <div className="card p-6 max-w-2xl w-full">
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
      <div className="card p-6 max-w-2xl w-full">
        <h3 className="font-bold mb-2">تفسیر</h3>
        <p className="leading-relaxed whitespace-pre-line">
          {ghazal.interpretation}
        </p>
      </div>
      <div className="flex gap-2 flex-wrap justify-center">
        <button
          className="btn-primary"
          onClick={() =>
            setGhazal(allGhazals[Math.floor(Math.random() * allGhazals.length)])
          }
        >
          فال دیگر
        </button>
        <button
          className="btn-gold"
          onClick={handleDownload}
          disabled={downloading}
        >
          {downloading ? "در حال ذخیره…" : "📥 ذخیره تصویر"}
        </button>
        <button className="btn-ghost" onClick={onFinish}>
          پایان
        </button>
      </div>
    </div>
  );
}
