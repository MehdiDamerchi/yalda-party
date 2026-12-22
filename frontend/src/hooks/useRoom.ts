import { useCallback, useEffect, useRef, useState } from "react";
import { ClientMessage, RoomState } from "../types";
import { uid } from "../utils/format";
import { PLAYER_ID_KEY } from "../utils/constants";

const WS_URL = import.meta.env.VITE_BACKEND_WS_URL as string | undefined;

function getApiUrl(path: string): string | null {
  if (!WS_URL) return null;
  const base = WS_URL.replace(/\/ws$/, "");
  if (base.startsWith("ws://")) return `http://${base.slice(5)}${path}`;
  if (base.startsWith("wss://")) return `https://${base.slice(6)}${path}`;
  return `${base}${path}`;
}

export type RoomConnectionState =
  | "idle"
  | "connecting"
  | "connected"
  | "disconnected"
  | "error";

export function useRoom(roomId: string | undefined, nickname: string) {
  const [state, setState] = useState<RoomConnectionState>("idle");
  const [room, setRoom] = useState<RoomState | null>(null);
  const [error, setError] = useState<string | null>(null);
  const playerIdRef = useRef<string>(
    localStorage.getItem(PLAYER_ID_KEY) || uid(),
  );
  const pollRef = useRef<number | null>(null);
  const joinedRef = useRef(false);
  const prevScoresRef = useRef<Record<string, number>>({});

  useEffect(() => {
    localStorage.setItem(PLAYER_ID_KEY, playerIdRef.current);
  }, []);

  const send = useCallback(
    (msg: ClientMessage) => {
      const url = getApiUrl(
        `/api/room/action?roomId=${encodeURIComponent(roomId ?? "")}`,
      );
      if (!url) return;
      fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...msg, playerId: playerIdRef.current }),
      })
        .then((res) => res.json())
        .then((data: { ok?: boolean; room?: RoomState; error?: string }) => {
          if (data.ok && data.room) {
            setRoom(data.room);
          } else if (data.error) {
            setError(data.error);
          }
        })
        .catch((e) => {
          console.warn("[useRoom] send failed:", e);
        });
    },
    [roomId],
  );

  useEffect(() => {
    if (!roomId || !nickname) return;
    if (!WS_URL) {
      setState("error");
      setError("VITE_BACKEND_WS_URL تنظیم نشده");
      return;
    }
    let cancelled = false;
    joinedRef.current = false;
    setState("connecting");

    // Join اولیه
    const joinUrl = getApiUrl(
      `/api/room/action?roomId=${encodeURIComponent(roomId)}`,
    );
    if (!joinUrl) return;

    fetch(joinUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        type: "join",
        roomId,
        nickname,
        playerId: playerIdRef.current,
      }),
    })
      .then((res) => res.json())
      .then((data: { ok?: boolean; room?: RoomState; error?: string }) => {
        if (cancelled) return;
        if (data.ok && data.room) {
          setRoom(data.room);
          setState("connected");
          joinedRef.current = true;
          startPolling();
        } else {
          setState("error");
          setError(data.error || "خطا در اتصال");
        }
      })
      .catch((e) => {
        if (cancelled) return;
        setState("error");
        setError("خطا در اتصال: " + String(e));
      });

    function startPolling() {
      if (pollRef.current) clearInterval(pollRef.current);
      pollRef.current = window.setInterval(() => {
        if (cancelled || !joinedRef.current) return;
        const url = getApiUrl(
          `/api/room/state?roomId=${encodeURIComponent(roomId!)}&playerId=${encodeURIComponent(playerIdRef.current)}`,
        );
        if (!url) return;
        fetch(url)
          .then((res) => res.json())
          .then((data: { ok?: boolean; room?: RoomState }) => {
            if (cancelled) return;
            if (data.ok && data.room) {
              setRoom(data.room);
            }
          })
          .catch((e) => {
            console.warn("[useRoom] poll failed:", e);
          });
      }, 1000);
    }

    return () => {
      cancelled = true;
      if (pollRef.current) {
        clearInterval(pollRef.current);
        pollRef.current = null;
      }
    };
  }, [roomId, nickname]);

  // افکت امتیاز
  useEffect(() => {
    if (!room) return;
    const names: Record<string, string> = {};
    room.players.forEach((p) => (names[p.id] = p.nickname));
    for (const [pid, score] of Object.entries(room.scores)) {
      const prev = prevScoresRef.current[pid] ?? 0;
      if (score > prev) {
        window.dispatchEvent(
          new CustomEvent("score-toast", {
            detail: { nickname: names[pid] ?? "بازیکن", delta: score - prev },
          }),
        );
      }
    }
    prevScoresRef.current = { ...room.scores };
  }, [room]);

  return { state, room, error, playerId: playerIdRef.current, send };
}
