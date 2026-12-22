import { DurableObject } from "cloudflare:workers";
import {
  TRUTHS,
  DARES,
  FUNNY_QUESTIONS,
  EMOTIONAL_QUESTIONS,
  RIDDLES,
  QUIZ,
  STORY_PROMPTS,
  WORD_GUESS_WORDS,
  NUMBER_GUESS_MIN,
  NUMBER_GUESS_MAX,
  NUMBER_GUESS_MAX_ATTEMPTS,
  HAFEZ_TOTAL_GHAZALS,
} from "../games/content";

type GameId =
  | "truth-or-dare"
  | "riddles"
  | "quiz"
  | "word-guess"
  | "story"
  | "challenge-wheel"
  | "funny-questions"
  | "emotional-questions"
  | "number-guess"
  | "hafez-personal"
  | "twenty-one";

interface Player {
  id: string;
  nickname: string;
  isHost: boolean;
  connected: boolean;
  score: number;
  joinedAt: number;
  lastSeen?: number;
}
interface ChatMessage {
  id: string;
  playerId: string;
  nickname: string;
  text: string;
  ts: number;
  system?: boolean;
  kind?: "chat" | "game" | "answer" | "hafez" | "result";
}
interface NumberGuessAttempt {
  playerId: string;
  nickname: string;
  guess: number;
  result: "higher" | "lower" | "correct";
  ts: number;
}
interface RiddleAnswer {
  playerId: string;
  nickname: string;
  answer: string;
  ts: number;
}
interface HafezPick {
  playerId: string;
  nickname: string;
  ghazalId: number;
  ts: number;
}
interface GameState {
  type: GameId;
  currentTurnPlayerId?: string;
  currentPrompt?: string;
  promptMode?: "truth" | "dare";
  questionIndex?: number;
  pickedOption?: number | null;
  word?: string;
  guessedLetters?: string[];
  secretNumber?: number;
  numberAttempts?: number;
  numberGuessResult?: "higher" | "lower" | "correct" | null;
  numberGuesses?: NumberGuessAttempt[];
  riddleAnswers?: RiddleAnswer[];
  riddleRevealed?: boolean;
  storyParts?: string[];
  storyPrompt?: string;
  storyId?: string;
  hafezPicks?: HafezPick[];
  twentyOneCount?: number;
  twentyOneLog?: string[];
  startedAt: number;
}
interface RoomState {
  id: string;
  hostId: string;
  players: Player[];
  messages: ChatMessage[];
  currentGame: GameId | null;
  gameState: GameState | null;
  scores: Record<string, number>;
  history: string[];
  createdAt: number;
  expiresAt: number;
}
type ClientMessage =
  | { type: "join"; roomId: string; nickname: string; playerId: string }
  | { type: "chat"; text: string }
  | { type: "selectGame"; gameId: GameId | null }
  | { type: "randomGame" }
  | { type: "gameAction"; action: GameAction }
  | { type: "ping" };

type GameAction =
  | { kind: "pickTruth" }
  | { kind: "pickDare" }
  | { kind: "nextTurn"; answer?: string }
  | { kind: "forceNextTurn" }
  | { kind: "submitRiddleAnswer"; answer: string }
  | { kind: "revealRiddleAnswer" }
  | { kind: "pickOption"; index: number }
  | { kind: "nextQuestion" }
  | { kind: "guessLetter"; letter: string }
  | { kind: "guessWord"; word: string }
  | { kind: "guessNumber"; number: number }
  | { kind: "newWord" }
  | { kind: "addStoryPart"; text: string }
  | { kind: "newStory" }
  | { kind: "pickHafez" }
  | { kind: "twentyOneAdd"; count: number }
  | { kind: "endGame" };

const MAX_PLAYERS = 15;
const MAX_CHAT = 200;
const MAX_MESSAGES = 20;
const ROOM_TTL = 1000 * 60 * 60 * 6;
const ACTION_COOLDOWN_MS = 300;
const DISCONNECT_GRACE_MS = 5000;

interface Env {
  ROOM: DurableObjectNamespace;
  YALDA_KV: KVNamespace;
}

export class RoomDO extends DurableObject<Env> {
  private state: RoomState | null = null;
  private connections = new Map<string, WebSocket>();
  private lastChat = new Map<string, number>();
  private lastAction = new Map<string, number>();

  async fetch(request: Request): Promise<Response> {
    const url = new URL(request.url);

    // WebSocket
    if (url.pathname === "/ws") {
      if (request.headers.get("Upgrade") !== "websocket") {
        return new Response("Expected websocket", { status: 400 });
      }
      const pair = new WebSocketPair();
      const [client, server] = Object.values(pair);
      this.handleConnection(server);
      return new Response(null, { status: 101, webSocket: client });
    }

    // HTTP Polling: action
    if (url.pathname === "/api/room/action" && request.method === "POST") {
      try {
        const body = (await request.json()) as ClientMessage & {
          playerId: string;
        };
        return await this.handleHttpAction(body);
      } catch (e) {
        return this.json({ ok: false, error: String(e) }, 500);
      }
    }

    // HTTP Polling: state
    if (url.pathname === "/api/room/state" && request.method === "GET") {
      const playerId = url.searchParams.get("playerId");
      if (!this.state) {
        return this.json({ ok: false, error: "room not found" }, 404);
      }
      if (playerId) {
        const p = this.state.players.find((x) => x.id === playerId);
        if (p) {
          p.connected = true;
          p.lastSeen = Date.now();
        }
      }
      return this.json({ ok: true, room: this.state });
    }

    return new Response("Not found", { status: 404 });
  }

  private json(data: unknown, status = 200): Response {
    return new Response(JSON.stringify(data), {
      status,
      headers: {
        "Content-Type": "application/json",
        "Access-Control-Allow-Origin": "*",
      },
    });
  }

  private async handleHttpAction(
    msg: ClientMessage & { playerId: string },
  ): Promise<Response> {
    if (msg.type === "join") {
      this.state = this.state ?? {
        id: msg.roomId,
        hostId: msg.playerId,
        players: [],
        messages: [],
        currentGame: null,
        gameState: null,
        scores: {},
        history: [],
        createdAt: Date.now(),
        expiresAt: Date.now() + ROOM_TTL,
      };
      this.httpJoin(msg);
      return this.json({ ok: true, room: this.state });
    }

    if (!this.state) {
      return this.json({ ok: false, error: "room not found" }, 404);
    }

    const sender = this.state.players.find((p) => p.id === msg.playerId);
    if (!sender) {
      return this.json({ ok: false, error: "player not found" }, 404);
    }

    sender.lastSeen = Date.now();

    if (msg.type === "chat") {
      const now = Date.now();
      if (now - (this.lastChat.get(sender.id) ?? 0) < 500) {
        return this.json({ ok: true, room: this.state });
      }
      const text = String(msg.text ?? "")
        .trim()
        .slice(0, MAX_CHAT);
      if (text) {
        this.lastChat.set(sender.id, now);
        this.pushMessage({
          id: crypto.randomUUID(),
          playerId: sender.id,
          nickname: sender.nickname,
          text,
          ts: now,
          kind: "chat",
        });
      }
      return this.json({ ok: true, room: this.state });
    }

    if (
      msg.type === "selectGame" ||
      msg.type === "randomGame" ||
      msg.type === "gameAction"
    ) {
      this.handleMessageInner(sender, msg);
      return this.json({ ok: true, room: this.state });
    }

    return this.json({ ok: true, room: this.state });
  }

  private httpJoin(msg: {
    roomId: string;
    nickname: string;
    playerId: string;
  }) {
    if (!this.state) return;
    const existing = this.state.players.find((p) => p.id === msg.playerId);
    let isNewPlayer = false;
    if (existing) {
      existing.connected = true;
      existing.nickname = msg.nickname;
      existing.lastSeen = Date.now();
    } else {
      if (this.state.players.length >= MAX_PLAYERS) return;
      isNewPlayer = true;
      const isHost = this.state.players.length === 0;
      if (isHost) this.state.hostId = msg.playerId;
      this.state.players.push({
        id: msg.playerId,
        nickname: msg.nickname.slice(0, 20) || "بازیکن",
        isHost,
        connected: true,
        score: 0,
        joinedAt: Date.now(),
        lastSeen: Date.now(),
      });
      this.state.scores[msg.playerId] = 0;
    }
    if (isNewPlayer) {
      this.pushMessage({
        id: crypto.randomUUID(),
        playerId: "system",
        nickname: "سیستم",
        text: `${msg.nickname} به اتاق پیوست.`,
        ts: Date.now(),
        system: true,
        kind: "game",
      });
    }
  }

  private handleConnection(ws: WebSocket) {
    ws.accept();
    ws.addEventListener("message", (ev) => {
      try {
        const msg = JSON.parse(String(ev.data)) as ClientMessage;
        this.handleMessage(ws, msg);
      } catch {
        this.send(ws, { type: "error", message: "پیام نامعتبر" });
      }
    });
    ws.addEventListener("close", () => this.handleClose(ws));
    ws.addEventListener("error", () => this.handleClose(ws));
  }

  private handleMessage(ws: WebSocket, msg: ClientMessage) {
    if (msg.type === "join") {
      this.handleJoin(ws, msg);
      return;
    }
    if (msg.type === "ping") {
      this.send(ws, { type: "pong" });
      return;
    }
    if (!this.state) return;
    const sender = this.findPlayer(ws);
    if (!sender) {
      this.send(ws, { type: "error", message: "ابتدا وارد شوید" });
      return;
    }

    sender.lastSeen = Date.now();

    if (msg.type === "chat") {
      const now = Date.now();
      if (now - (this.lastChat.get(sender.id) ?? 0) < 500) return;
      const text = String(msg.text ?? "")
        .trim()
        .slice(0, MAX_CHAT);
      if (!text) return;
      this.lastChat.set(sender.id, now);
      this.pushMessage({
        id: crypto.randomUUID(),
        playerId: sender.id,
        nickname: sender.nickname,
        text,
        ts: now,
        kind: "chat",
      });
      this.broadcast({ type: "roomUpdate", room: this.state });
      return;
    }

    this.handleMessageInner(sender, msg);
    this.broadcast({ type: "roomUpdate", room: this.state });
  }

  private handleMessageInner(sender: Player, msg: ClientMessage) {
    if (!this.state) return;
    switch (msg.type) {
      case "selectGame": {
        if (sender.id !== this.state.hostId) return;
        if (msg.gameId === null) {
          this.state.currentGame = null;
          this.state.gameState = null;
        } else {
          this.state.currentGame = msg.gameId;
          this.state.gameState = this.initGameState(msg.gameId);
          const last = this.state.history[this.state.history.length - 1];
          if (last !== msg.gameId) {
            this.state.history.push(msg.gameId);
            if (this.state.history.length > 20) {
              this.state.history.splice(0, this.state.history.length - 20);
            }
          }
        }
        break;
      }
      case "randomGame": {
        if (sender.id !== this.state.hostId) return;
        const games: GameId[] = [
          "truth-or-dare",
          "riddles",
          "quiz",
          "funny-questions",
          "emotional-questions",
          "story",
          "word-guess",
          "number-guess",
        ];
        const pick = games[Math.floor(Math.random() * games.length)];
        this.state.currentGame = pick;
        this.state.gameState = this.initGameState(pick);
        break;
      }
      case "gameAction": {
        this.handleGameAction(sender, msg.action);
        break;
      }
    }
  }

  private initGameState(gameId: GameId): GameState {
    const base: GameState = { type: gameId, startedAt: Date.now() };
    const hostId = this.state?.hostId ?? "";
    switch (gameId) {
      case "truth-or-dare":
        return { ...base, currentTurnPlayerId: hostId };
      case "riddles":
        return {
          ...base,
          questionIndex: 0,
          riddleAnswers: [],
          riddleRevealed: false,
        };
      case "quiz":
        return {
          ...base,
          questionIndex: 0,
          currentTurnPlayerId: hostId,
          pickedOption: null,
        };
      case "word-guess":
        return {
          ...base,
          word: this.pickWord(),
          guessedLetters: [],
          currentTurnPlayerId: hostId,
        };
      case "number-guess":
        return {
          ...base,
          secretNumber: this.pickNumber(),
          numberAttempts: NUMBER_GUESS_MAX_ATTEMPTS,
          numberGuessResult: null,
          numberGuesses: [],
          currentTurnPlayerId: hostId,
        };
      case "story":
        return {
          ...base,
          storyPrompt:
            STORY_PROMPTS[Math.floor(Math.random() * STORY_PROMPTS.length)],
          storyParts: [],
          storyId: crypto.randomUUID(),
          currentTurnPlayerId: hostId,
        };
      case "funny-questions":
        return {
          ...base,
          currentPrompt:
            FUNNY_QUESTIONS[Math.floor(Math.random() * FUNNY_QUESTIONS.length)],
          currentTurnPlayerId: hostId,
        };
      case "emotional-questions":
        return {
          ...base,
          currentPrompt:
            EMOTIONAL_QUESTIONS[
              Math.floor(Math.random() * EMOTIONAL_QUESTIONS.length)
            ],
          currentTurnPlayerId: hostId,
        };
      case "hafez-personal":
        return { ...base, hafezPicks: [] };
      case "twenty-one":
        return {
          ...base,
          twentyOneCount: 0,
          twentyOneLog: [],
          currentTurnPlayerId: hostId,
        };
      default:
        return base;
    }
  }

  private pickWord(): string {
    return WORD_GUESS_WORDS[
      Math.floor(Math.random() * WORD_GUESS_WORDS.length)
    ];
  }
  private pickNumber(): number {
    return (
      Math.floor(Math.random() * (NUMBER_GUESS_MAX - NUMBER_GUESS_MIN + 1)) +
      NUMBER_GUESS_MIN
    );
  }

  private nextPlayer(playerId: string): string {
    if (!this.state) return playerId;
    const active = this.state.players.filter((p) => p.connected);
    if (active.length === 0) return playerId;
    const idx = active.findIndex((p) => p.id === playerId);
    if (idx === -1) return active[0].id;
    return active[(idx + 1) % active.length].id;
  }

  private pushMessage(msg: ChatMessage) {
    if (!this.state) return;
    this.state.messages.push(msg);
    if (this.state.messages.length > MAX_MESSAGES) {
      this.state.messages.splice(0, this.state.messages.length - MAX_MESSAGES);
    }
  }

  private broadcastGameMessage(text: string, kind: ChatMessage["kind"]) {
    this.pushMessage({
      id: crypto.randomUUID(),
      playerId: "system",
      nickname: "سیستم",
      text,
      ts: Date.now(),
      system: true,
      kind,
    });
  }

  private handleGameAction(sender: Player, action: GameAction) {
    if (!this.state || !this.state.gameState) return;
    const gs = this.state.gameState;

    const now = Date.now();
    if (now - (this.lastAction.get(sender.id) ?? 0) < ACTION_COOLDOWN_MS)
      return;
    this.lastAction.set(sender.id, now);

    switch (action.kind) {
      case "endGame": {
        if (sender.id !== this.state.hostId) return;
        this.state.currentGame = null;
        this.state.gameState = null;
        break;
      }

      case "pickTruth": {
        if (sender.id !== gs.currentTurnPlayerId) return;
        if (gs.promptMode) return;
        gs.promptMode = "truth";
        gs.currentPrompt = TRUTHS[Math.floor(Math.random() * TRUTHS.length)];
        break;
      }
      case "pickDare": {
        if (sender.id !== gs.currentTurnPlayerId) return;
        if (gs.promptMode) return;
        gs.promptMode = "dare";
        gs.currentPrompt = DARES[Math.floor(Math.random() * DARES.length)];
        break;
      }
      case "nextTurn": {
        if (sender.id !== gs.currentTurnPlayerId) return;
        if (
          gs.type === "funny-questions" ||
          gs.type === "emotional-questions"
        ) {
          if (gs.currentPrompt) {
            this.broadcastGameMessage(
              `💬 ${sender.nickname} در پاسخ به «${gs.currentPrompt}»:\n${action.answer ?? "(بدون پاسخ)"}`,
              "answer",
            );
          }
          gs.currentTurnPlayerId = this.nextPlayer(sender.id);
          if (gs.type === "funny-questions") {
            gs.currentPrompt =
              FUNNY_QUESTIONS[
                Math.floor(Math.random() * FUNNY_QUESTIONS.length)
              ];
          } else {
            gs.currentPrompt =
              EMOTIONAL_QUESTIONS[
                Math.floor(Math.random() * EMOTIONAL_QUESTIONS.length)
              ];
          }
          break;
        }
        gs.currentTurnPlayerId = this.nextPlayer(sender.id);
        gs.promptMode = undefined;
        gs.currentPrompt = undefined;
        break;
      }
      case "forceNextTurn": {
        if (sender.id !== this.state.hostId) return;
        if (
          gs.type === "funny-questions" ||
          gs.type === "emotional-questions"
        ) {
          const cp = this.state.players.find(
            (p) => p.id === gs.currentTurnPlayerId,
          );
          if (cp && gs.currentPrompt) {
            this.broadcastGameMessage(
              `⏭️ ${cp.nickname} جواب نداد — میزبان رد کرد`,
              "game",
            );
          }
          gs.currentTurnPlayerId = this.nextPlayer(
            gs.currentTurnPlayerId ?? sender.id,
          );
          if (gs.type === "funny-questions") {
            gs.currentPrompt =
              FUNNY_QUESTIONS[
                Math.floor(Math.random() * FUNNY_QUESTIONS.length)
              ];
          } else {
            gs.currentPrompt =
              EMOTIONAL_QUESTIONS[
                Math.floor(Math.random() * EMOTIONAL_QUESTIONS.length)
              ];
          }
          break;
        }
        gs.currentTurnPlayerId = this.nextPlayer(
          gs.currentTurnPlayerId ?? sender.id,
        );
        gs.promptMode = undefined;
        gs.currentPrompt = undefined;
        break;
      }

      case "submitRiddleAnswer": {
        const ans = action.answer.trim().slice(0, 100);
        if (!ans) return;
        if (!gs.riddleAnswers) gs.riddleAnswers = [];
        if (gs.riddleAnswers.some((a) => a.playerId === sender.id)) return;
        gs.riddleAnswers.push({
          playerId: sender.id,
          nickname: sender.nickname,
          answer: ans,
          ts: Date.now(),
        });
        this.broadcastGameMessage(
          `💡 ${sender.nickname} جواب داد: «${ans}»`,
          "answer",
        );
        const active = this.state.players.filter((p) => p.connected);
        if (gs.riddleAnswers.length >= active.length) this.finalizeRiddle();
        break;
      }
      case "revealRiddleAnswer": {
        if (sender.id !== this.state.hostId) return;
        this.finalizeRiddle();
        break;
      }

      case "pickOption": {
        if (sender.id !== gs.currentTurnPlayerId) return;
        if (gs.pickedOption != null) return;
        gs.pickedOption = action.index;
        const q = QUIZ[(gs.questionIndex ?? 0) % QUIZ.length];
        const wasCorrect = action.index === q.ans;
        if (wasCorrect)
          this.state.scores[sender.id] =
            (this.state.scores[sender.id] ?? 0) + 10;
        this.broadcastGameMessage(
          `${wasCorrect ? "✅" : "❌"} ${sender.nickname} گزینه «${q.opts[action.index]}» را انتخاب کرد${wasCorrect ? " — درست!" : ""}`,
          "result",
        );
        break;
      }
      case "nextQuestion": {
        if (
          sender.id !== gs.currentTurnPlayerId &&
          sender.id !== this.state.hostId
        )
          return;
        gs.questionIndex = (gs.questionIndex ?? 0) + 1;
        gs.pickedOption = null;
        gs.currentTurnPlayerId = this.nextPlayer(
          gs.currentTurnPlayerId ?? sender.id,
        );
        break;
      }

      case "guessLetter": {
        if (sender.id !== gs.currentTurnPlayerId) return;
        const letter = action.letter;
        if (gs.guessedLetters?.includes(letter)) return;
        gs.guessedLetters = [...(gs.guessedLetters ?? []), letter];
        const hit = gs.word?.includes(letter);
        if (!hit) gs.currentTurnPlayerId = this.nextPlayer(sender.id);
        this.broadcastGameMessage(
          `${hit ? "✅" : "❌"} ${sender.nickname} حرف «${letter}»${hit ? "" : " — اشتباه!"}`,
          "answer",
        );
        const allFound = gs.word
          ?.split("")
          .every((c) => gs.guessedLetters?.includes(c));
        if (allFound) {
          this.state.scores[sender.id] =
            (this.state.scores[sender.id] ?? 0) + 10;
          this.broadcastGameMessage(
            `🎉 ${sender.nickname} کلمه «${gs.word}» را پیدا کرد! (+۱۰)`,
            "result",
          );
        }
        break;
      }
      case "guessWord": {
        if (sender.id !== gs.currentTurnPlayerId) return;
        const w = action.word.trim();
        if (w === gs.word) {
          this.state.scores[sender.id] =
            (this.state.scores[sender.id] ?? 0) + 10;
          this.broadcastGameMessage(
            `🎉 ${sender.nickname} کلمه «${gs.word}» را حدس زد! (+۱۰)`,
            "result",
          );
        } else {
          this.broadcastGameMessage(
            `❌ ${sender.nickname} کلمه «${w}» را حدس زد — اشتباه!`,
            "result",
          );
          gs.currentTurnPlayerId = this.nextPlayer(sender.id);
        }
        break;
      }
      case "newWord": {
        if (sender.id !== this.state.hostId) return;
        gs.word = this.pickWord();
        gs.guessedLetters = [];
        gs.currentTurnPlayerId = this.state.hostId;
        break;
      }

      case "guessNumber": {
        if (sender.id !== gs.currentTurnPlayerId) return;
        if (gs.numberAttempts == null || gs.numberAttempts <= 0) return;
        const guess = Math.max(
          NUMBER_GUESS_MIN,
          Math.min(NUMBER_GUESS_MAX, Math.floor(action.number)),
        );
        gs.numberAttempts = gs.numberAttempts - 1;
        let result: "higher" | "lower" | "correct";
        if (guess === gs.secretNumber) {
          result = "correct";
          gs.numberGuessResult = "correct";
          this.state.scores[sender.id] =
            (this.state.scores[sender.id] ?? 0) + 10;
        } else if (guess < (gs.secretNumber ?? 0)) {
          result = "higher";
          gs.numberGuessResult = "higher";
          gs.currentTurnPlayerId = this.nextPlayer(sender.id);
        } else {
          result = "lower";
          gs.numberGuessResult = "lower";
          gs.currentTurnPlayerId = this.nextPlayer(sender.id);
        }
        if (!gs.numberGuesses) gs.numberGuesses = [];
        gs.numberGuesses.push({
          playerId: sender.id,
          nickname: sender.nickname,
          guess,
          result,
          ts: Date.now(),
        });
        const arrow =
          result === "correct" ? "🎯" : result === "higher" ? "⬆️" : "⬇️";
        this.broadcastGameMessage(
          `${arrow} ${sender.nickname} عدد ${guess} — ${result === "correct" ? "درست!" : result === "higher" ? "بالاتر" : "پایین‌تر"}`,
          "answer",
        );
        break;
      }

      case "addStoryPart": {
        if (sender.id !== gs.currentTurnPlayerId) return;
        const text = action.text.trim().slice(0, 300);
        if (!text) return;
        gs.storyParts = [...(gs.storyParts ?? []), text];
        gs.currentTurnPlayerId = this.nextPlayer(sender.id);
        this.broadcastGameMessage(`📖 ${sender.nickname}: ${text}`, "answer");
        break;
      }
      case "newStory": {
        if (sender.id !== this.state.hostId) return;
        gs.storyPrompt =
          STORY_PROMPTS[Math.floor(Math.random() * STORY_PROMPTS.length)];
        gs.storyParts = [];
        gs.storyId = crypto.randomUUID();
        gs.currentTurnPlayerId = this.state.hostId;
        break;
      }

      case "pickHafez": {
        if (!gs.hafezPicks) gs.hafezPicks = [];
        const gid = Math.floor(Math.random() * HAFEZ_TOTAL_GHAZALS);
        gs.hafezPicks.push({
          playerId: sender.id,
          nickname: sender.nickname,
          ghazalId: gid,
          ts: Date.now(),
        });
        this.broadcastGameMessage(
          `🔮 ${sender.nickname} فال حافظ گرفت (غزل #${gid + 1})`,
          "hafez",
        );
        break;
      }

      case "twentyOneAdd": {
        if (sender.id !== gs.currentTurnPlayerId) return;
        const cur = gs.twentyOneCount ?? 0;
        const n = Math.max(1, Math.min(3, Math.floor(action.count)));
        if (cur + n > 21) return;
        if (!gs.twentyOneLog) gs.twentyOneLog = [];
        const nums = Array.from({ length: n }, (_, i) => cur + i + 1).join(
          ", ",
        );
        gs.twentyOneLog.push(`${sender.nickname}: ${nums}`);
        const newCount = cur + n;
        gs.twentyOneCount = newCount;
        if (newCount >= 21) {
          gs.twentyOneLog.push(`💥 ${sender.nickname} گفت ۲۱ — باخت!`);
          this.broadcastGameMessage(
            `💥 ${sender.nickname} به ۲۱ رسید — دور جدید!`,
            "result",
          );
          gs.twentyOneCount = 0;
          gs.twentyOneLog = [];
          gs.currentTurnPlayerId = this.nextPlayer(sender.id);
        } else {
          gs.currentTurnPlayerId = this.nextPlayer(sender.id);
        }
        break;
      }
    }
  }

  private finalizeRiddle() {
    if (!this.state || !this.state.gameState) return;
    const gs = this.state.gameState;
    const idx = (gs.questionIndex ?? 0) % RIDDLES.length;
    const q = RIDDLES[idx];
    gs.riddleRevealed = true;

    const correctPlayers: string[] = [];
    for (const a of gs.riddleAnswers ?? []) {
      const normalized = a.answer.trim().replace(/\s+/g, "");
      const target = q.a.trim().replace(/\s+/g, "");
      if (normalized === target) {
        this.state.scores[a.playerId] =
          (this.state.scores[a.playerId] ?? 0) + 10;
        correctPlayers.push(a.nickname);
      }
    }

    this.broadcastGameMessage(
      `🧩 پاسخ: «${q.a}» — ${correctPlayers.length > 0 ? `درست: ${correctPlayers.join("، ")} (+۱۰)` : "هیچ‌کس درست نگفت"}`,
      "result",
    );

    const roomId = this.state.id;
    setTimeout(() => {
      if (
        this.state?.id === roomId &&
        this.state.gameState?.type === "riddles"
      ) {
        const g = this.state.gameState;
        g.questionIndex = (g.questionIndex ?? 0) + 1;
        g.riddleAnswers = [];
        g.riddleRevealed = false;
      }
    }, 3000);
  }

  private handleJoin(
    ws: WebSocket,
    msg: { roomId: string; nickname: string; playerId: string },
  ) {
    if (!this.state) {
      this.state = {
        id: msg.roomId,
        hostId: msg.playerId,
        players: [],
        messages: [],
        currentGame: null,
        gameState: null,
        scores: {},
        history: [],
        createdAt: Date.now(),
        expiresAt: Date.now() + ROOM_TTL,
      };
    }
    const existing = this.state.players.find((p) => p.id === msg.playerId);
    let isNewPlayer = false;
    if (existing) {
      existing.connected = true;
      existing.nickname = msg.nickname;
      existing.lastSeen = Date.now();
    } else {
      if (this.state.players.length >= MAX_PLAYERS) {
        this.send(ws, { type: "error", message: "اتاق پر است" });
        return;
      }
      isNewPlayer = true;
      const isHost = this.state.players.length === 0;
      if (isHost) this.state.hostId = msg.playerId;
      this.state.players.push({
        id: msg.playerId,
        nickname: msg.nickname.slice(0, 20) || "بازیکن",
        isHost,
        connected: true,
        score: 0,
        joinedAt: Date.now(),
        lastSeen: Date.now(),
      });
      this.state.scores[msg.playerId] = 0;
    }
    this.connections.set(msg.playerId, ws);
    this.send(ws, {
      type: "welcome",
      playerId: msg.playerId,
      room: this.state,
    });
    if (isNewPlayer) {
      this.pushMessage({
        id: crypto.randomUUID(),
        playerId: "system",
        nickname: "سیستم",
        text: `${msg.nickname} به اتاق پیوست.`,
        ts: Date.now(),
        system: true,
        kind: "game",
      });
    }
    this.broadcast({ type: "roomUpdate", room: this.state });
  }

  private handleClose(ws: WebSocket) {
    const player = this.findPlayer(ws);
    if (!player || !this.state) return;
    this.connections.delete(player.id);
    const p = this.state.players.find((x) => x.id === player.id);
    if (!p) return;
    p.connected = false;

    if (this.state.hostId === player.id) {
      const next = this.state.players.find(
        (x) => x.connected && x.id !== player.id,
      );
      if (next) {
        this.state.hostId = next.id;
        this.state.players.forEach((x) => (x.isHost = x.id === next.id));
      }
    }

    const pid = player.id;
    const roomId = this.state.id;
    const nickname = player.nickname;

    setTimeout(() => {
      if (!this.state || this.state.id !== roomId) return;
      const still = this.state.players.find((x) => x.id === pid);
      if (still && !still.connected) {
        this.state.players = this.state.players.filter((x) => x.id !== pid);
        delete this.state.scores[pid];
        if (this.state.hostId === pid) {
          const next = this.state.players.find((x) => x.connected);
          if (next) {
            this.state.hostId = next.id;
            next.isHost = true;
          }
        }
        this.pushMessage({
          id: crypto.randomUUID(),
          playerId: "system",
          nickname: "سیستم",
          text: `${nickname} از اتاق خارج شد.`,
          ts: Date.now(),
          system: true,
          kind: "game",
        });
        this.broadcast({ type: "roomUpdate", room: this.state });
      }
    }, DISCONNECT_GRACE_MS);

    this.broadcast({ type: "roomUpdate", room: this.state });
  }

  private findPlayer(ws: WebSocket): Player | null {
    if (!this.state) return null;
    for (const [pid, sock] of this.connections) {
      if (sock === ws)
        return this.state.players.find((p) => p.id === pid) ?? null;
    }
    return null;
  }

  private send(ws: WebSocket, msg: unknown) {
    try {
      ws.send(JSON.stringify(msg));
    } catch {}
  }
  private sendTo(playerId: string, msg: unknown) {
    const ws = this.connections.get(playerId);
    if (ws) this.send(ws, msg);
  }
  private broadcast(msg: unknown) {
    const data = JSON.stringify(msg);
    for (const ws of this.connections.values()) {
      try {
        ws.send(data);
      } catch {}
    }
  }
}
