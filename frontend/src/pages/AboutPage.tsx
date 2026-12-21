import { PageHeader } from "../components/PageHeader";
import { APP_NAME, CREATOR } from "../utils/constants";

export function AboutPage() {
  return (
    <div className="max-w-2xl mx-auto">
      <PageHeader title="درباره یلدا پارتی" emoji="💡" />
      <div className="card p-6 mb-4">
        <h2 className="font-bold mb-2">این پروژه چیست؟</h2>
        <p className="leading-relaxed text-yalda-ink/80 dark:text-yalda-darkInk/80">
          {APP_NAME} یک اپلیکیشن سرگرمی فارسی برای شب یلدا است. بازی‌های گروهی،
          فال حافظ، سنت‌ها و اتاق‌های آنلاین.
        </p>
      </div>
      <div className="card p-6 mb-4">
        <h2 className="font-bold mb-2">سازنده</h2>
        <p>{CREATOR.name}</p>
        <a
          href={CREATOR.github}
          target="_blank"
          rel="noreferrer"
          className="text-yalda-red dark:text-yalda-pink font-bold hover:underline"
        >
          {CREATOR.github}
        </a>
      </div>
      <div className="card p-6 mb-4">
        <h2 className="font-bold mb-2">اعتبار محتوا</h2>
        <p className="text-yalda-ink/80 dark:text-yalda-darkInk/80">
          اشعار حافظ از{" "}
          <a
            href="https://github.com/sandoogh/hafez-fal.ir"
            target="_blank"
            rel="noreferrer"
            className="text-yalda-red dark:text-yalda-pink hover:underline"
          >
            sandoogh/hafez-fal.ir
          </a>{" "}
          اقتباس شده‌اند.
        </p>
      </div>
      <div className="card p-6">
        <h2 className="font-bold mb-2">لایسنس</h2>
        <p className="text-yalda-ink/80 dark:text-yalda-darkInk/80">MIT</p>
      </div>
    </div>
  );
}
