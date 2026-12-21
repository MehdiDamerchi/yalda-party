import { useEffect, useRef } from "react";

function playBeep() {
  try {
    const AC =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    const ctx = new AC();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.frequency.value = 880;
    osc.type = "sine";
    gain.gain.setValueAtTime(0.3, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.3);
    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + 0.3);
  } catch {}
}

export function useNotifications(
  isMyTurn: boolean,
  roomId: string | undefined,
) {
  const prevTurn = useRef(false);

  useEffect(() => {
    if (isMyTurn) document.title = "🎯 نوبت شما! | یلدا پارتی";
    else document.title = roomId ? `یلدا پارتی — اتاق ${roomId}` : "یلدا پارتی";
  }, [isMyTurn, roomId]);

  useEffect(() => {
    if (isMyTurn && !prevTurn.current) {
      playBeep();
      try {
        navigator.vibrate?.(200);
      } catch {}
    }
    prevTurn.current = isMyTurn;
  }, [isMyTurn]);
}
