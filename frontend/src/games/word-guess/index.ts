import { GameModule } from '../types';
import { WordGuess } from './WordGuess';

export const wordGuess: GameModule = {
  meta: {
    id: 'word-guess', title: 'حدس کلمه',
    description: 'حروف را حدس بزن — کلمه درست ۱۰ امتیاز.',
    emoji: '🔤', minPlayers: 2, maxPlayers: 15,
    competitive: true, supportsOnline: false,
  },
  Component: WordGuess,
};
