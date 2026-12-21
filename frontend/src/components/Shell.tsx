import { ReactNode } from "react";
import { NavBar } from "./NavBar";
import { ScoreToast } from "./ScoreToast";

export function Shell({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-full flex flex-col">
      <NavBar />
      <ScoreToast />
      <main className="flex-1 w-full max-w-5xl mx-auto px-4 pb-16 pt-4">
        {children}
      </main>
      <footer className="text-center text-sm text-yalda-ink/60 dark:text-yalda-darkInk/60 py-6">
        ساخته‌شده با 🍉 برای شب یلدا — مهدی دمرچی
      </footer>
    </div>
  );
}
