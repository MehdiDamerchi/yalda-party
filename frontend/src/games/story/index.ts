import { GameModule } from '../types';
import { Story } from './Story';

export const story: GameModule = {
  meta: {
    id: 'story', title: 'داستان جمعی',
    description: 'هر نفر یک جمله اضافه می‌کند.',
    emoji: '📖', minPlayers: 2, maxPlayers: 15,
    competitive: false, supportsOnline: false,
  },
  Component: Story,
};
