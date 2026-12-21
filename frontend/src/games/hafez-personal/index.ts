import { GameModule } from "../types";
import { HafezPersonal } from "./HafezPersonal";

export const hafezPersonal: GameModule = {
  meta: {
    id: "hafez-personal",
    title: "فال شخصی حافظ",
    description: "هر کس برای خودش فال بگیره، همه می‌تونن ببینن.",
    emoji: "🔮",
    minPlayers: 1,
    maxPlayers: 15,
    competitive: false,
    supportsOnline: true,
  },
  Component: HafezPersonal,
};
