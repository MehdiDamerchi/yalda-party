import { GameModule } from '../types';
import { Quiz } from './Quiz';

export const quiz: GameModule = {
  meta: {
    id: 'quiz', title: 'اطلاعات عمومی',
    description: 'سوالات چهارگزینه‌ای — پاسخ درست ۱۰ امتیاز.',
    emoji: '🧠', minPlayers: 2, maxPlayers: 15,
    competitive: true, supportsOnline: false,
  },
  Component: Quiz,
};
