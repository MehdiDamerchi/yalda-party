import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { PageHeader } from "../components/PageHeader";
import { PlayerList } from "../components/PlayerList";
import { ChatPanel } from "../components/ChatPanel";
import { ScoreTable } from "../components/ScoreTable";
import { useRoom } from "../hooks/useRoom";
import { GAMES } from "../games/registry";
import { OnlineGame } from "../components/OnlineGame";
import { recordVisit } from "../services/api";

export function RoomPage() {
  const { roomId } = useParams<{ roomId: string }>();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const nickFromQuery = params.get("nick") || "";
  const [nickname, setNickname] = useState(nickFromQuery);

  useEffect(() => {
    if (nickFromQuery) setNickname(nickFromQuery);
  }, [nickFromQuery]);

  const { state, room, error, playerId, send } = useRoom(
    nickname ? roomId : undefined,
    nickname,
  );

  useEffect(() => {
    if (state === "connected" && nickname && roomId) {
      const key = `yalda.visit.recorded.${roomId}.${nickname}`;
      if (!sessionStorage.getItem(key)) {
        sessionStorage.setItem(key, "1");
        recordVisit(nickname, roomId);
      }
    }
  }, [state, nickname, roomId]);

  useEffect(() => {
    if (state !== "connected") return;
    const handler = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [state]);

  const isHost = room?.hostId === playerId;
  const names = useMemo(() => {
    const map: Record<string, string> = {};
    room?.players.forEach((p) => (map[p.id] = p.nickname));
    return map;
  }, [room]);

  if (!nickname) {
    return (
      <div className="max-w-lg mx-auto">
        <PageHeader title="ورود به اتاق" emoji="🚪" />
        <p className="text-yalda-ink/70 dark:text-yalda-darkInk/70">
          ابتدا از صفحه عضویت وارد شوید.
        </p>
        <button className="btn-primary mt-4" onClick={() => navigate("/join")}>
          رفتن به عضویت
        </button>
      </div>
    );
  }

  if (state === "connecting") {
    return (
      <div className="text-center py-20">
        <div className="text-5xl animate-pulse">🍉</div>
        <p className="mt-4 text-yalda-ink/70 dark:text-yalda-darkInk/70">
          در حال اتصال…
        </p>
      </div>
    );
  }

  if (state === "error" || !room) {
    return (
      <div className="max-w-lg mx-auto text-center py-16">
        <div className="text-5xl mb-3">😕</div>
        <p className="mb-1 font-bold">اتصال برقرار نشد</p>
        <p className="text-sm text-yalda-ink/70 dark:text-yalda-darkInk/70 mb-4">
          {error || "اتاق در دسترس نیست."}
        </p>
        <button className="btn-primary" onClick={() => navigate("/join")}>
          تلاش با کد دیگر
        </button>
      </div>
    );
  }

  const shareUrl = `${window.location.origin}${window.location.pathname}#/join?room=${room.id}`;
  const activeGame = room.currentGame
    ? GAMES.find((g) => g.meta.id === room.currentGame)
    : null;

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title={`اتاق ${room.id}`} emoji="🎊">
        <div className="flex flex-wrap gap-2 items-center mt-2">
          <span className="chip">کد: {room.id}</span>
          <button
            className="chip"
            onClick={() => navigator.clipboard?.writeText(shareUrl)}
          >
            📋 کپی لینک دعوت
          </button>
        </div>
      </PageHeader>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 flex flex-col gap-4">
          {room.currentGame ? (
            <div className="card p-4 sm:p-5">
              <div className="flex items-center justify-between mb-3">
                <h2 className="font-bold">
                  {activeGame?.meta.emoji} {activeGame?.meta.title}
                </h2>
                {isHost && (
                  <button
                    className="btn-ghost text-xs px-3 py-1"
                    onClick={() => send({ type: "selectGame", gameId: null })}
                  >
                    ✕ بستن بازی
                  </button>
                )}
              </div>
              <OnlineGame
                key={`${room.currentGame}-${room.gameState?.startedAt ?? 0}`}
                room={room}
                playerId={playerId}
                isHost={isHost}
                send={send}
              />
            </div>
          ) : (
            <div className="card p-5">
              <h2 className="font-bold mb-3">انتخاب بازی</h2>
              {isHost ? (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {GAMES.filter((g) => g.meta.id !== "challenge-wheel").map(
                      (g) => (
                        <button
                          key={g.meta.id}
                          onClick={() =>
                            send({ type: "selectGame", gameId: g.meta.id })
                          }
                          className="text-right rounded-2xl border border-yalda-ink/10 dark:border-white/10 bg-white dark:bg-white/10 p-3 hover:bg-yalda-pink/20 dark:hover:bg-yalda-pink/20"
                        >
                          <div className="text-2xl">{g.meta.emoji}</div>
                          <div className="font-bold">{g.meta.title}</div>
                          <div className="text-xs text-yalda-ink/60 dark:text-yalda-darkInk/60">
                            {g.meta.description}
                          </div>
                        </button>
                      ),
                    )}
                  </div>
                  <button
                    className="btn-gold mt-4 w-full"
                    onClick={() => send({ type: "randomGame" })}
                  >
                    🎲 بازی تصادفی
                  </button>
                </>
              ) : (
                <p className="text-yalda-ink/70 dark:text-yalda-darkInk/70">
                  منتظر انتخاب بازی توسط میزبان…
                </p>
              )}
            </div>
          )}
          <div className="card p-5">
            <h2 className="font-bold mb-3">جدول امتیازات</h2>
            <ScoreTable scores={room.scores} names={names} />
          </div>
          {room.history && room.history.length > 0 && (
            <div className="card p-5">
              <h2 className="font-bold mb-3">📜 تاریخچه بازی‌های این اتاق</h2>
              <div className="flex flex-wrap gap-2">
                {room.history.map((gid, i) => {
                  const g = GAMES.find((x) => x.meta.id === gid);
                  if (!g) return null;
                  return (
                    <span key={i} className="chip">
                      {g.meta.emoji} {g.meta.title}
                    </span>
                  );
                })}
              </div>
            </div>
          )}
        </div>
        <div className="flex flex-col gap-4">
          <div className="card p-5">
            <h2 className="font-bold mb-3">بازیکنان ({room.players.length})</h2>
            <PlayerList
              players={room.players}
              hostId={room.hostId}
              selfId={playerId}
              scores={room.scores}
            />
          </div>
          <ChatPanel
            messages={room.messages}
            selfId={playerId}
            onSend={(text) => send({ type: "chat", text })}
            disabled={state !== "connected"}
          />
        </div>
      </div>
    </div>
  );
}
