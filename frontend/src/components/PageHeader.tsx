import { ReactNode } from "react";

export function PageHeader({
  title,
  subtitle,
  emoji,
  children,
}: {
  title: string;
  subtitle?: string;
  emoji?: string;
  children?: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-2 mb-6">
      <div className="flex items-center gap-3">
        {emoji && <span className="text-4xl">{emoji}</span>}
        <h1 className="text-3xl font-extrabold">{title}</h1>
      </div>
      {subtitle && (
        <p className="text-yalda-ink/70 dark:text-yalda-darkInk/70">
          {subtitle}
        </p>
      )}
      {children}
    </div>
  );
}
