export interface Player {
  id: string;
  nickname: string;
  isHost: boolean;
  connected: boolean;
  score: number;
  joinedAt: number;
}

export type GameId =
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

export interface NumberGuessAttempt {
  playerId: string;
  nickname: string;
  guess: number;
  result: "higher" | "lower" | "correct";
  ts: number;
}

export interface RiddleAnswer {
  playerId: string;
  nickname: string;
  answer: string;
  ts: number;
}

export interface HafezPick {
  playerId: string;
  nickname: string;
  ghazalId: number;
  ts: number;
}

export interface GameState {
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

export type GameAction =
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

export interface ChatMessage {
  id: string;
  playerId: string;
  nickname: string;
  text: string;
  ts: number;
  system?: boolean;
  kind?: "chat" | "game" | "answer" | "hafez" | "result";
}

export interface HafezGhazal {
  id: number;
  title: string;
  verses: string[];
  interpretation: string;
}

export interface Wish {
  id: string;
  author: string;
  text: string;
  createdAt: number;
}
export interface Prediction {
  id: string;
  author: string;
  text: string;
  createdAt: number;
}
export interface TimeCapsule {
  id: string;
  title: string;
  message: string;
  author: string;
  openAt: number;
  createdAt: number;
}
export interface LocalPlayer {
  id: string;
  nickname: string;
}

export type ClientMessage =
  | { type: "join"; roomId: string; nickname: string; playerId: string }
  | { type: "chat"; text: string }
  | { type: "selectGame"; gameId: GameId | null }
  | { type: "randomGame" }
  | { type: "gameAction"; action: GameAction }
  | { type: "ping" };

export type ServerMessage =
  | { type: "welcome"; playerId: string; room: RoomState }
  | { type: "roomUpdate"; room: RoomState }
  | { type: "chat"; message: ChatMessage }
  | { type: "error"; message: string }
  | { type: "pong" };

export interface RoomState {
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
