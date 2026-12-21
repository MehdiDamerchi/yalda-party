import { GameModule } from '../types';
import { ChallengeWheel } from './ChallengeWheel';

export const challengeWheel: GameModule = {
  meta: {
    id: 'challenge-wheel', title: 'گردونه چالش',
    description: 'چرخ را بچرخان و چالش را انجام بده.',
    emoji: '🎡', minPlayers: 2, maxPlayers: 15,
    competitive: false, supportsOnline: false,
  },
  Component: ChallengeWheel,
};
