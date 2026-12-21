import { GameModule } from '../types';
import { Riddles } from './Riddles';

export const riddles: GameModule = {
  meta: {
    id: 'riddles', title: 'چیستان',
    description: 'معماهای فارسی — پاسخ درست ۱۰ امتیاز.',
    emoji: '🧩', minPlayers: 2, maxPlayers: 15,
    competitive: true, supportsOnline: false,
  },
  Component: Riddles,
};
