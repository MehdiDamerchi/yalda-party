import { GameModule } from '../types';
import { TruthOrDare } from './TruthOrDare';

export const truthOrDare: GameModule = {
  meta: {
    id: 'truth-or-dare', title: 'راست یا جرأت',
    description: 'حقیقت یا جرأت — سوال یا چالش تصادفی.',
    emoji: '🔥', minPlayers: 2, maxPlayers: 15,
    competitive: false, supportsOnline: false,
  },
  Component: TruthOrDare,
};
