import { GameModule } from "../types";
import { NumberGuess } from "./NumberGuess";

export const numberGuess: GameModule = {
  meta: {
    id: "number-guess",
    title: "حدس عدد",
    description: "عدد بین ۱ تا ۱۰۰ — حدس بزن، راهنمایی بگیر، پیدا کن!",
    emoji: "🔢",
    minPlayers: 2,
    maxPlayers: 15,
    competitive: true,
    supportsOnline: true,
  },
  Component: NumberGuess,
};
