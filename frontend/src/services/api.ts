const API_URL = (
  import.meta.env.VITE_BACKEND_WS_URL as string | undefined
)?.replace(/\/ws$/, "");

function buildUrl(path: string): string | null {
  if (!API_URL) return null;
  if (API_URL.startsWith("ws://")) return `http://${API_URL.slice(5)}${path}`;
  if (API_URL.startsWith("wss://")) return `https://${API_URL.slice(6)}${path}`;
  return `${API_URL}${path}`;
}

const STATS_TOKEN_KEY = "yalda.stats.token";

export function getStatsToken(): string | null {
  try {
    return localStorage.getItem(STATS_TOKEN_KEY);
  } catch {
    return null;
  }
}
export function setStatsToken(token: string): void {
  try {
    localStorage.setItem(STATS_TOKEN_KEY, token);
  } catch {}
}
export function clearStatsToken(): void {
  try {
    localStorage.removeItem(STATS_TOKEN_KEY);
  } catch {}
}

export async function recordVisit(
  nickname?: string,
  roomId?: string,
): Promise<void> {
  const url = buildUrl("/api/visit");
  if (!url) {
    try {
      const count = parseInt(
        localStorage.getItem("yalda.visits.local") ?? "0",
        10,
      );
      localStorage.setItem("yalda.visits.local", String(count + 1));
      const visits = JSON.parse(
        localStorage.getItem("yalda.visits.local.records") ?? "[]",
      );
      visits.push({
        nickname: nickname ?? "",
        roomId: roomId ?? null,
        ts: Date.now(),
      });
      localStorage.setItem(
        "yalda.visits.local.records",
        JSON.stringify(visits.slice(-100)),
      );
    } catch {}
    return;
  }
  try {
    await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        nickname: nickname ?? "",
        roomId: roomId ?? undefined,
      }),
    });
  } catch (e) {
    console.warn("recordVisit failed:", e);
  }
}

export async function recordStory(
  storyPrompt: string,
  parts: string[],
  participants: string[],
  roomId?: string,
): Promise<void> {
  const url = buildUrl("/api/story");
  if (!url) {
    try {
      const stories = JSON.parse(
        localStorage.getItem("yalda.stories.local") ?? "[]",
      );
      stories.push({
        id: Math.random().toString(36).slice(2),
        roomId: roomId ?? null,
        storyPrompt,
        parts,
        participants,
        ts: Date.now(),
      });
      localStorage.setItem(
        "yalda.stories.local",
        JSON.stringify(stories.slice(-50)),
      );
    } catch {}
    return;
  }
  try {
    await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ storyPrompt, parts, participants, roomId }),
    });
  } catch (e) {
    console.warn("recordStory failed:", e);
  }
}

export async function statsLogin(password: string): Promise<boolean> {
  const url = buildUrl("/api/stats/login");
  if (!url) {
    if (password === "local") {
      setStatsToken("valid");
      return true;
    }
    return false;
  }
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    });
    if (!res.ok) return false;
    const data = await res.json();
    if (data.ok && data.token) {
      setStatsToken(data.token);
      return true;
    }
    return false;
  } catch {
    return false;
  }
}

export async function getVisits(): Promise<{
  count: number;
  uniqueCount: number;
  records: Array<{
    id: string;
    nickname: string;
    roomId: string | null;
    ts: number;
    visitorHash: string;
  }>;
}> {
  const url = buildUrl("/api/visits");
  if (!url) {
    try {
      const count = parseInt(
        localStorage.getItem("yalda.visits.local") ?? "0",
        10,
      );
      const records = JSON.parse(
        localStorage.getItem("yalda.visits.local.records") ?? "[]",
      );
      return {
        count,
        uniqueCount: count,
        records: records.map(
          (
            r: { nickname: string; roomId: string | null; ts: number },
            i: number,
          ) => ({
            id: String(i),
            nickname: r.nickname,
            roomId: r.roomId,
            ts: r.ts,
            visitorHash: "",
          }),
        ),
      };
    } catch {
      return { count: 0, uniqueCount: 0, records: [] };
    }
  }
  try {
    const token = getStatsToken();
    const res = await fetch(url, {
      headers: token ? { "X-Stats-Token": token } : {},
    });
    if (!res.ok) return { count: 0, uniqueCount: 0, records: [] };
    return await res.json();
  } catch {
    return { count: 0, uniqueCount: 0, records: [] };
  }
}

export async function getStories(): Promise<
  Array<{
    id: string;
    roomId: string | null;
    storyPrompt: string;
    parts: string[];
    participants: string[];
    ts: number;
  }>
> {
  const url = buildUrl("/api/stories");
  if (!url) {
    try {
      return JSON.parse(localStorage.getItem("yalda.stories.local") ?? "[]");
    } catch {
      return [];
    }
  }
  try {
    const res = await fetch(url);
    if (!res.ok) return [];
    const data = await res.json();
    return data.stories ?? [];
  } catch {
    return [];
  }
}
