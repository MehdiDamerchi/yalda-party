import { Player } from "../types";
import { cn } from "../utils/cn";
import { toFaDigits } from "../utils/format";

export function PlayerList({
  players,
  hostId,
  selfId,
  scores,
}: {
  players: Player[];
  hostId: string;
  selfId?: string;
  scores?: Record<string, number>;
}) {
  return (
    <ul className="flex flex-col gap-2">
      {players.map((p) => {
        const score = scores?.[p.id] ?? p.score ?? 0;
        return (
          <li
            key={p.id}
            className={cn(
              "flex items-center justify-between rounded-2xl px-3 py-2 border",
              p.connected
                ? "bg-white/80 border-yalda-ink/10 dark:bg-white/10 dark:border-white/10"
                : "bg-yalda-ink/5 border-yalda-ink/10 opacity-60 dark:bg-white/5 dark:border-white/10",
            )}
          >
            <div className="flex items-center gap-2">
              <span
                className={cn(
                  "w-8 h-8 rounded-full grid place-items-center text-white text-sm",
                  p.id === hostId
                    ? "bg-yalda-gold text-yalda-ink"
                    : "bg-yalda-green",
                )}
              >
                {p.nickname.slice(0, 1)}
              </span>
              <span className="font-semibold">{p.nickname}</span>
              {p.id === selfId && <span className="chip">شما</span>}
              {p.id === hostId && <span className="chip">میزبان</span>}
            </div>
            <span className="font-bold tabular-nums">{toFaDigits(score)}</span>
          </li>
        );
      })}
    </ul>
  );
}
