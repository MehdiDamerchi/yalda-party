import { useCallback, useEffect, useRef, useState } from "react";
import { ClientMessage, RoomState, ServerMessage } from "../types";
import { uid } from "../utils/format";
import { PLAYER_ID_KEY } from "../utils/constants";

const WS_URL = import.meta.env.VITE_BACKEND_WS_URL as string | undefined;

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
  const wsRef = useRef<WebSocket | null>(null);
  const pingRef = useRef<number | null>(null);
  const playerIdRef = useRef<string>(
    localStorage.getItem(PLAYER_ID_KEY) || uid(),
  );
  const attempts = useRef(0);
  const joinedRef = useRef(false);
  const prevScoresRef = useRef<Record<string, number>>({});

  useEffect(() => {
    localStorage.setItem(PLAYER_ID_KEY, playerIdRef.current);
  }, []);

  const send = useCallback((msg: ClientMessage) => {
    const ws = wsRef.current;
    if (!ws || ws.readyState !== WebSocket.OPEN) {
      console.warn("[useRoom] cannot send, ws not open:", msg.type);
      return;
    }
    ws.send(JSON.stringify(msg));
  }, []);

  useEffect(() => {
    if (!roomId || !nickname) return;
    if (!WS_URL) {
      setState("error");
      setError("VITE_BACKEND_WS_URL تنظیم نشده");
      return;
    }
    let cancelled = false;
    joinedRef.current = false;

    function connect() {
      if (cancelled) return;
      setState("connecting");
      setError(null);
      const ws = new WebSocket(
        `${WS_URL}?roomId=${encodeURIComponent(roomId!)}`,
      );
      wsRef.current = ws;

      ws.onopen = () => {
        if (cancelled) return;
        console.log("[useRoom] ws open");
        setState("connected");
        attempts.current = 0;
        if (!joinedRef.current) {
          joinedRef.current = true;
          ws.send(
            JSON.stringify({
              type: "join",
              roomId: roomId!,
              nickname: nickname!,
              playerId: playerIdRef.current,
            }),
          );
        }
        // ping هر ۲۵ ثانیه برای جلوگیری از قطع اتصال
        if (pingRef.current) clearInterval(pingRef.current);
        pingRef.current = window.setInterval(() => {
          if (ws.readyState === WebSocket.OPEN) {
            ws.send(JSON.stringify({ type: "ping" }));
          }
        }, 10000);
      };

      ws.onmessage = (ev) => {
        if (cancelled) return;
        try {
          const msg = JSON.parse(ev.data) as ServerMessage;
          if (msg.type === "roomUpdate" || msg.type === "welcome") {
            setRoom(msg.room);
          } else if (msg.type === "chat") {
            setRoom((prev) => {
              if (!prev) return prev;
              return {
                ...prev,
                messages: [...prev.messages, msg.message].slice(-100),
              };
            });
          } else if (msg.type === "error") {
            setError(msg.message);
          }
        } catch (e) {
          console.warn("[useRoom] parse error:", e);
        }
      };

      ws.onclose = () => {
        if (cancelled) return;
        console.log("[useRoom] ws closed");
        if (pingRef.current) {
          clearInterval(pingRef.current);
          pingRef.current = null;
        }
        setState("disconnected");
        joinedRef.current = false;
        if (attempts.current < 5) {
          attempts.current += 1;
          const delay = 1000 * attempts.current;
          console.log(`[useRoom] reconnecting in ${delay}ms`);
          setTimeout(connect, delay);
        }
      };

      ws.onerror = (e) => {
        if (cancelled) return;
        console.error("[useRoom] ws error:", e);
        setState("error");
        setError("خطا در اتصال");
      };
    }

    connect();

    return () => {
      cancelled = true;
      if (pingRef.current) {
        clearInterval(pingRef.current);
        pingRef.current = null;
      }
      wsRef.current?.close();
      wsRef.current = null;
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
