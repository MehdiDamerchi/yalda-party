const FA = ['۰','۱','۲','۳','۴','۵','۶','۷','۸','۹'];
export function toFaDigits(v: string | number): string {
  return String(v).replace(/\d/g, (d) => FA[Number(d)]);
}

export function rankPlayers(
  scores: Record<string, number>,
  names: Record<string, string>,
) {
  const entries = Object.entries(scores).map(([playerId, score]) => ({
    playerId, nickname: names[playerId] ?? 'بازیکن', score,
  }));
  entries.sort((a, b) => b.score - a.score);
  let lastScore: number | null = null;
  let lastRank = 0;
  return entries.map((e, idx) => {
    const rank = lastScore === e.score ? lastRank : idx + 1;
    lastScore = e.score; lastRank = rank;
    return { ...e, rank };
  });
}

export function formatTime(ts: number): string {
  const d = new Date(ts);
  return toFaDigits(
    `${d.getHours().toString().padStart(2,'0')}:${d.getMinutes().toString().padStart(2,'0')}`,
  );
}

export function shortId(len = 6): string {
  const chars = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  let out = '';
  for (let i = 0; i < len; i++) out += chars[Math.floor(Math.random() * chars.length)];
  return out;
}

export function uid(): string {
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}
