import { GameModule } from "./types";
import { truthOrDare } from "./truth-or-dare";
import { riddles } from "./riddles";
import { quiz } from "./quiz";
import { wordGuess } from "./word-guess";
import { story } from "./story";
import { challengeWheel } from "./challenge-wheel";
import { funnyQuestions } from "./funny-questions";
import { emotionalQuestions } from "./emotional-questions";
import { numberGuess } from "./number-guess";
import { hafezPersonal } from "./hafez-personal";
import { twentyOne } from "./twenty-one";

export const GAMES: GameModule[] = [
  truthOrDare,
  riddles,
  quiz,
  wordGuess,
  story,
  challengeWheel,
  funnyQuestions,
  emotionalQuestions,
  numberGuess,
  hafezPersonal,
  twentyOne,
];

export function getGame(id: string): GameModule | undefined {
  return GAMES.find((g) => g.meta.id === id);
}
