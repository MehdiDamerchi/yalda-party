import raw from '../../data/hafez/ghazals.json';
import { HafezGhazal } from '../../types';

interface HafezFile {
  ghazals: HafezGhazal[];
  _placeholder?: boolean;
}

const file = raw as HafezFile;
export const isPlaceholder = Boolean(file._placeholder);
export const allGhazals: HafezGhazal[] = file.ghazals;

export function randomGhazal(): HafezGhazal {
  return allGhazals[Math.floor(Math.random() * allGhazals.length)];
}

export function getGhazalById(id: number): HafezGhazal | undefined {
  return allGhazals.find((g) => g.id === id);
}
