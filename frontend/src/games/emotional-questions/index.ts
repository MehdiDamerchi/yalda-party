import { GameModule } from '../types';
import { EmotionalQuestions } from './EmotionalQuestions';

export const emotionalQuestions: GameModule = {
  meta: {
    id: 'emotional-questions', title: 'سوالات احساسی',
    description: 'سوالات عمیق و خاطره‌انگیز.',
    emoji: '💭', minPlayers: 2, maxPlayers: 15,
    competitive: false, supportsOnline: false,
  },
  Component: EmotionalQuestions,
};
