import { GameModule } from '../types';
import { FunnyQuestions } from './FunnyQuestions';

export const funnyQuestions: GameModule = {
  meta: {
    id: 'funny-questions', title: 'سوالات خنده‌دار',
    description: 'سوالات بامزه برای خنده جمعی.',
    emoji: '😂', minPlayers: 2, maxPlayers: 15,
    competitive: false, supportsOnline: false,
  },
  Component: FunnyQuestions,
};
