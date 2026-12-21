import { GameModule } from "../types";
import { TwentyOne } from "./TwentyOne";

export const twentyOne: GameModule = {
  meta: {
    id: "twenty-one",
    title: "بازی ۲۱",
    description: "یکی‌یکی عدد بگید — هر کس به ۲۱ برسه می‌بازه!",
    emoji: "🔢",
    minPlayers: 2,
    maxPlayers: 15,
    competitive: false,
    supportsOnline: true,
  },
  Component: TwentyOne,
};
