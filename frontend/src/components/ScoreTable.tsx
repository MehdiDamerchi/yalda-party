import { useMemo } from "react";
import { rankPlayers, toFaDigits } from "../utils/format";

export function ScoreTable({
  scores,
  names,
}: {
  scores: Record<string, number>;
  names: Record<string, string>;
}) {
  const rows = useMemo(() => rankPlayers(scores, names), [scores, names]);
  if (rows.length === 0) {
    return (
      <p className="text-sm text-yalda-ink/60 dark:text-yalda-darkInk/60">
        هنوز امتیازی ثبت نشده.
      </p>
    );
  }
  return (
    <table className="w-full text-sm">
      <thead>
        <tr className="text-yalda-ink/60 dark:text-yalda-darkInk/60">
          <th className="text-right pb-2">رتبه</th>
          <th className="text-right pb-2">بازیکن</th>
          <th className="text-left pb-2">امتیاز</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((r) => (
          <tr
            key={r.playerId}
            className="border-t border-yalda-ink/10 dark:border-white/10"
          >
            <td className="py-2 font-bold">{toFaDigits(r.rank)}</td>
            <td className="py-2">{r.nickname}</td>
            <td className="py-2 text-left font-bold tabular-nums">
              {toFaDigits(r.score)}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
