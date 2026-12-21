import { FormEvent, useEffect, useRef, useState } from "react";
import { ChatMessage } from "../types";
import { MAX_CHAT_LENGTH } from "../utils/constants";
import { formatTime } from "../utils/format";
import { cn } from "../utils/cn";

export function ChatPanel({
  messages,
  selfId,
  onSend,
  disabled,
}: {
  messages: ChatMessage[];
  selfId?: string;
  onSend: (t: string) => void;
  disabled?: boolean;
}) {
  const [text, setText] = useState("");
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = listRef.current;
    if (!el) return;
    // فقط محتوای div چت اسکرول بشه، نه کل صفحه
    el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  }, [messages.length]);

  function submit(e: FormEvent) {
    e.preventDefault();
    const t = text.trim();
    if (!t || disabled) return;
    onSend(t.slice(0, MAX_CHAT_LENGTH));
    setText("");
  }

  return (
    <div className="card p-4 flex flex-col h-[480px]">
      <h3 className="font-bold mb-2">چت اتاق</h3>
      <div
        ref={listRef}
        className="flex-1 overflow-y-auto flex flex-col gap-2 pl-1"
      >
        {messages.length === 0 && (
          <p className="text-sm text-yalda-ink/50 dark:text-yalda-darkInk/50 text-center mt-8">
            هنوز پیامی نیست.
          </p>
        )}
        {messages.map((m) => {
          if (m.system) {
            const colorClass =
              m.kind === "result"
                ? "bg-yalda-green/15 text-yalda-green dark:bg-yalda-green/25 dark:text-yalda-pink"
                : m.kind === "answer"
                  ? "bg-yalda-pink/40 text-yalda-ink dark:bg-yalda-pink/25 dark:text-yalda-darkInk"
                  : m.kind === "hafez"
                    ? "bg-yalda-gold/20 text-yalda-ink dark:bg-yalda-gold/25 dark:text-yalda-darkInk"
                    : m.kind === "game"
                      ? "bg-yalda-ink/5 text-yalda-ink/70 dark:bg-white/10 dark:text-yalda-darkInk/80"
                      : "bg-yalda-ink/5 text-yalda-ink/70 dark:bg-white/10 dark:text-yalda-darkInk/80";
            return (
              <div
                key={m.id}
                className={cn(
                  "text-xs px-3 py-1.5 rounded-2xl text-center whitespace-pre-wrap",
                  colorClass,
                )}
              >
                {m.text}
              </div>
            );
          }
          const mine = m.playerId === selfId;
          return (
            <div
              key={m.id}
              className={cn("flex flex-col", mine && "items-end")}
            >
              <div
                className={cn(
                  "rounded-2xl px-3 py-2 max-w-[85%] text-sm",
                  mine
                    ? "bg-yalda-red text-white"
                    : "bg-white border border-yalda-ink/10 dark:bg-white/10 dark:border-white/10 dark:text-yalda-darkInk",
                )}
              >
                {!mine && (
                  <div className="text-xs font-bold mb-0.5 text-yalda-ink dark:text-yalda-pink">
                    {m.nickname}
                  </div>
                )}
                <div className="whitespace-pre-wrap break-words">{m.text}</div>
              </div>
              <span className="text-[10px] text-yalda-ink/40 dark:text-yalda-darkInk/40 mt-0.5">
                {formatTime(m.ts)}
              </span>
            </div>
          );
        })}
      </div>
      <form onSubmit={submit} className="mt-3 flex gap-2">
        <input
          className="input flex-1"
          placeholder={disabled ? "اتصال برقرار نیست…" : "پیام…"}
          value={text}
          onChange={(e) => setText(e.target.value)}
          maxLength={MAX_CHAT_LENGTH}
          disabled={disabled}
        />
        <button
          className="btn-primary px-4"
          disabled={disabled || !text.trim()}
        >
          ارسال
        </button>
      </form>
    </div>
  );
}
