import { ComponentType } from "react";
import { GameId } from "../types";

export interface GameComponentProps {
  players: { id: string; nickname: string }[];
  onScore: (playerId: string, delta: number) => void;
  onFinish: () => void;
}

export interface GameModule {
  meta: {
    id: GameId;
    title: string;
    description: string;
    emoji: string;
    minPlayers: number;
    maxPlayers: number;
    competitive: boolean;
    supportsOnline: boolean;
  };
  Component: ComponentType<GameComponentProps>;
}
